/**
 * Vercel Liquid Simulation Effect (inspired by skiper12)
 * Recreated using Three.js and custom GLSL Shaders.
 */

class LiquidSimulation {
  constructor(container, options = {}) {
    this.container = container;
    this.text = options.text || "STUFF WE DO BEST.";
    this.imagePath = options.imagePath || null;
    
    this.frame = 0;
    this.time = 0;
    this.mouse = new THREE.Vector2(-1, -1);
    this.targetMouse = new THREE.Vector2(-1, -1);
    this.isPointerInside = false;
    this.isScrolling = false;
    this.scrollClearTimer = null;
    this.lastMoveTime = 0;
    this.lastClientX = null;
    this.lastClientY = null;
    
    this.init();
  }
  
  init() {
    // 1. Create scenes
    this.simScene = new THREE.Scene();
    this.displayScene = new THREE.Scene();
    
    // 2. Setup orthographic camera for 2D planes
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    
    // 3. Setup WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    });
    
    const dpr = Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.domElement.style.display = "block";
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.container.appendChild(this.renderer.domElement);
    
    this.width = this.container.clientWidth * dpr;
    this.height = this.container.clientHeight * dpr;
    
    // 4. Setup Double-Buffering Render Targets (Ping-Pong buffers)
    // We try THREE.FloatType for high precision wave calculation.
    const textureSettings = {
      format: THREE.RGBAFormat,
      type: THREE.FloatType,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      stencilBuffer: false,
      depthBuffer: false
    };
    
    this.rtA = new THREE.WebGLRenderTarget(this.width, this.height, textureSettings);
    this.rtB = new THREE.WebGLRenderTarget(this.width, this.height, textureSettings);
    
    // 5. Wave Simulation Material (computes pressure & velocity)
    this.simMaterial = new THREE.ShaderMaterial({
      uniforms: {
        textureA: { value: null },
        mouse: { value: this.mouse },
        uPointerActive: { value: 0.0 },
        resolution: { value: new THREE.Vector2(this.width, this.height) },
        time: { value: 0 },
        frame: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D textureA;
        uniform vec2 mouse;
        uniform float uPointerActive;
        uniform vec2 resolution;
        uniform float time;
        uniform int frame;
        varying vec2 vUv;
        
        const float delta = 1.4;
        
        void main() {
            vec2 uv = vUv;
            if (frame == 0) {
                gl_FragColor = vec4(0.0);
                return;
            }
            
            vec4 data = texture2D(textureA, uv);
            float pressure = data.x;
            float pVel = data.y;
            
            vec2 texelSize = 1.0 / resolution;
            float p_right = texture2D(textureA, uv + vec2(texelSize.x, 0.0)).x;
            float p_left = texture2D(textureA, uv + vec2(-texelSize.x, 0.0)).x;
            float p_up = texture2D(textureA, uv + vec2(0.0, texelSize.y)).x;
            float p_down = texture2D(textureA, uv + vec2(0.0, -texelSize.y)).x;
            
            if (uv.x <= texelSize.x) p_left = p_right;
            if (uv.x >= 1.0 - texelSize.x) p_right = p_left;
            if (uv.y <= texelSize.y) p_down = p_up;
            if (uv.y >= 1.0 - texelSize.y) p_up = p_down;
            
            // Wave equation computation
            pVel += delta * (-2.0 * pressure + p_right + p_left) / 4.0;
            pVel += delta * (-2.0 * pressure + p_up + p_down) / 4.0;
            
            pressure += delta * pVel;
            
            // Damping coefficients
            pVel -= 0.005 * delta * pressure;
            pVel *= 1.0 - 0.002 * delta;
            pressure *= 0.999;
            
            // Mouse interaction (explicitly gated by active pointer — never defaults to 0,0)
            if (uPointerActive > 0.5) {
                vec2 mouseUV = mouse / resolution;
                float dist = distance(uv, mouseUV);
                if (dist <= 0.02) {
                    pressure += 2.0 * (1.0 - dist / 0.02);
                }
            }
            
            // Store results: x=pressure, y=velocity, zw=gradients
            gl_FragColor = vec4(
                pressure,
                pVel,
                (p_right - p_left) / 2.0,
                (p_up - p_down) / 2.0
            );
        }
      `
    });
    
    // 6. Display Material (applies refraction & highlights)
    this.displayMaterial = new THREE.ShaderMaterial({
      uniforms: {
        textureA: { value: null },
        textureB: { value: null }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D textureA;
        uniform sampler2D textureB;
        varying vec2 vUv;
        
        void main() {
            vec4 data = texture2D(textureA, vUv);
            
            // 0.3 factor controls the amount of distortion/refraction
            vec2 distortion = 0.3 * data.zw;
            vec4 color = texture2D(textureB, vUv + distortion);
            
            // Standard lighting computation
            vec3 normal = normalize(vec3(-data.z * 2.0, 0.5, -data.w * 2.0));
            vec3 lightDir = normalize(vec3(-3.0, 10.0, 3.0));
            float specular = pow(max(0.0, dot(normal, lightDir)), 60.0) * 1.5;
            
            gl_FragColor = color + vec4(specular);
        }
      `,
      transparent: true
    });
    
    // Setup full-screen quad meshes
    const geometry = new THREE.PlaneGeometry(2, 2);
    this.simMesh = new THREE.Mesh(geometry, this.simMaterial);
    this.displayMesh = new THREE.Mesh(geometry, this.displayMaterial);
    
    this.simScene.add(this.simMesh);
    this.displayScene.add(this.displayMesh);
    
    // 7. Setup Offscreen Canvas for static text/image rendering
    this.offscreenCanvas = document.createElement("canvas");
    this.offscreenCanvas.width = this.width;
    this.offscreenCanvas.height = this.height;
    this.offscreenCtx = this.offscreenCanvas.getContext("2d", { alpha: true });
    
    this.canvasTexture = new THREE.CanvasTexture(this.offscreenCanvas);
    this.canvasTexture.minFilter = THREE.NearestFilter;
    this.canvasTexture.magFilter = THREE.NearestFilter;
    this.canvasTexture.format = THREE.RGBAFormat;
    
    this.setupEvents();
    this.drawOffscreenContent();
    this.animate();
  }
  
  drawOffscreenContent() {
    const ctx = this.offscreenCtx;
    if (!ctx) return;
    
    const w = this.width;
    const h = this.height;
    
    // Fill background with black (gives depth to the refraction effect)
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);
    
    if (this.imagePath) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const aspectCanvas = w / h;
        const aspectImg = img.width / img.height;
        let drawW, drawH, drawX, drawY;
        
        if (aspectImg > aspectCanvas) {
          drawW = w * 0.5;
          drawH = drawW / aspectImg;
          drawX = (w - drawW) / 2;
        } else {
          drawH = h * 0.5;
          drawW = drawH * aspectImg;
          drawX = (w - drawW) / 2;
        }
        drawY = (h - drawH) / 2;
        
        ctx.drawImage(img, drawX, drawY, drawW, drawH);
        this.canvasTexture.needsUpdate = true;
      };
      img.src = this.imagePath;
    } else if (this.text) {
      const dpr = Math.min(window.devicePixelRatio, 2);
      const isMobile = window.innerWidth < 768;
      
      // Compute responsive text size
      const fontSize = Math.round((isMobile ? 48 : 88) * dpr);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      
      // Draw line 1: "STUFF WE" in bold white Montserrat
      ctx.font = `900 ${fontSize}px Montserrat, sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText("STUFF WE", w / 2, h / 2 - fontSize * 0.65);
      
      // Draw line 2: "DO BEST." in bold yellow Montserrat
      ctx.fillStyle = "#F5C518"; // yellow color theme
      ctx.fillText("DO BEST.", w / 2, h / 2 + fontSize * 0.65);
      
      this.canvasTexture.needsUpdate = true;
    }
  }
  
  setupEvents() {
    const canvasEl = this.renderer.domElement;

    const getCanvasCoords = (clientX, clientY) => {
      const rect = canvasEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const y = Math.max(0, Math.min(rect.height, clientY - rect.top));
      return {
        x: x * dpr,
        y: (rect.height - y) * dpr
      };
    };

    const snapPointer = (clientX, clientY) => {
      const pt = getCanvasCoords(clientX, clientY);
      if (!pt) return;
      this.mouse.set(pt.x, pt.y);
      this.targetMouse.set(pt.x, pt.y);
      this.lastClientX = clientX;
      this.lastClientY = clientY;
    };

    const deactivatePointer = () => {
      // Stop injecting immediately while retaining the last valid pointer position
      this.isPointerInside = false;
      this.targetMouse.copy(this.mouse);
      this.simMaterial.uniforms.uPointerActive.value = 0.0;
    };

    const handlePointerEnter = (e) => {
      if (this.isScrolling) return;
      snapPointer(e.clientX, e.clientY);
      this.isPointerInside = true;
      this.lastMoveTime = 0;
      this.simMaterial.uniforms.uPointerActive.value = 0.0;
    };

    const handlePointerMove = (e) => {
      if (this.isScrolling) {
        snapPointer(e.clientX, e.clientY);
        return;
      }

      // Ignore synthetic moves when client coordinates did not actually change
      if (this.lastClientX === e.clientX && this.lastClientY === e.clientY) return;

      const pt = getCanvasCoords(e.clientX, e.clientY);
      if (!pt) return;

      if (!this.isPointerInside) {
        // First movement after entry or scroll-back: initialize both positions with zero stale trail
        this.mouse.set(pt.x, pt.y);
        this.targetMouse.set(pt.x, pt.y);
        this.isPointerInside = true;
      } else {
        this.targetMouse.set(pt.x, pt.y);
      }

      this.lastClientX = e.clientX;
      this.lastClientY = e.clientY;
      this.lastMoveTime = performance.now();
    };

    const handleTouchStart = (e) => {
      if (e.touches.length > 0) {
        snapPointer(e.touches[0].clientX, e.touches[0].clientY);
        this.isPointerInside = true;
        this.lastMoveTime = performance.now();
      }
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        const pt = getCanvasCoords(e.touches[0].clientX, e.touches[0].clientY);
        if (!pt) return;
        if (!this.isPointerInside) {
          this.mouse.set(pt.x, pt.y);
          this.targetMouse.set(pt.x, pt.y);
          this.isPointerInside = true;
        } else {
          this.targetMouse.set(pt.x, pt.y);
        }
        this.lastMoveTime = performance.now();
      }
    };

    canvasEl.addEventListener("pointerenter", handlePointerEnter);
    canvasEl.addEventListener("pointermove", handlePointerMove);
    canvasEl.addEventListener("pointerleave", deactivatePointer);
    canvasEl.addEventListener("pointercancel", deactivatePointer);
    canvasEl.addEventListener("touchstart", handleTouchStart, { passive: true });
    canvasEl.addEventListener("touchmove", handleTouchMove, { passive: true });
    canvasEl.addEventListener("touchend", deactivatePointer);
    canvasEl.addEventListener("touchcancel", deactivatePointer);

    // Prevent scrolling from injecting artificial pointer trails or corner disturbances
    this.scrollHandler = () => {
      this.isScrolling = true;
      deactivatePointer();
      clearTimeout(this.scrollClearTimer);
      this.scrollClearTimer = setTimeout(() => {
        this.isScrolling = false;
      }, 140);
    };
    window.addEventListener("scroll", this.scrollHandler, { passive: true });

    this.blurHandler = deactivatePointer;
    window.addEventListener("blur", this.blurHandler);

    // Resize simulation surfaces & redraw offscreen canvas contents
    this.resizeHandler = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = this.container.clientWidth;
      const height = this.container.clientHeight;
      if (!width || !height) return;

      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(width, height);

      this.width = Math.max(1, Math.round(width * dpr));
      this.height = Math.max(1, Math.round(height * dpr));

      this.rtA.setSize(this.width, this.height);
      this.rtB.setSize(this.width, this.height);

      this.simMaterial.uniforms.resolution.value.set(this.width, this.height);

      this.offscreenCanvas.width = this.width;
      this.offscreenCanvas.height = this.height;

      deactivatePointer();
      this.drawOffscreenContent();
    };

    window.addEventListener("resize", this.resizeHandler);
  }
  
  animate() {
    this.animationFrameId = requestAnimationFrame(() => this.animate());
    
    const now = performance.now();
    const isActivelyMoving = this.isPointerInside && !this.isScrolling && (now - this.lastMoveTime) < 120;

    if (this.isPointerInside && !this.isScrolling) {
      this.mouse.lerp(this.targetMouse, 0.22);
    }

    this.simMaterial.uniforms.uPointerActive.value = isActivelyMoving ? 1.0 : 0.0;
    this.simMaterial.uniforms.frame.value = this.frame++;
    this.simMaterial.uniforms.time.value = now / 1000;
    this.simMaterial.uniforms.textureA.value = this.rtA.texture;
    
    // 1. Calculate wave equation into target B
    this.renderer.setRenderTarget(this.rtB);
    this.renderer.render(this.simScene, this.camera);
    
    // 2. Render final distorted text to display
    this.displayMaterial.uniforms.textureA.value = this.rtB.texture;
    this.displayMaterial.uniforms.textureB.value = this.canvasTexture;
    
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.displayScene, this.camera);
    
    // 3. Swap buffers (ping-pong feedback loop)
    const temp = this.rtA;
    this.rtA = this.rtB;
    this.rtB = temp;
  }
  
  destroy() {
    cancelAnimationFrame(this.animationFrameId);
    clearTimeout(this.scrollClearTimer);
    window.removeEventListener("resize", this.resizeHandler);
    window.removeEventListener("scroll", this.scrollHandler);
    window.removeEventListener("blur", this.blurHandler);
    
    this.renderer.domElement.remove();
    this.renderer.dispose();
    
    this.rtA.dispose();
    this.rtB.dispose();
    this.canvasTexture.dispose();
  }
}

// Auto-initialize when target elements are present
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("liquid-canvas-container");
  if (container) {
    window.liquidSim = new LiquidSimulation(container, {
      text: "STUFF WE DO BEST."
    });
  }
});
