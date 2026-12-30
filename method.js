// ═══════════════════════════════════════════════════════════════
// THE METHOD — HERO: THE REJECTED IDEA (Photorealistic 3D Paper)
// ═══════════════════════════════════════════════════════════════
(function initRejectedIdeaHero() {
  const hero = document.getElementById('m-hero');
  const stageZone = document.getElementById('m-stage-zone');
  const canvas = document.getElementById('m-three-canvas');
  if (!hero || !stageZone || !canvas || typeof THREE === 'undefined') return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const defaultStateEl = hero.querySelector('.m-headline-state--default');
  const discoveredStateEl = hero.querySelector('.m-headline-state--discovered');

  // ── 1. RENDERER, SCENE & STRAIGHT-ON STUDIO CAMERA ──
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1.68, 0.1, 40);
  camera.position.set(0, 0.15, 6.25);
  camera.lookAt(0, 0.0, 0);

  function resize() {
    const w = stageZone.clientWidth || 460;
    const h = stageZone.clientHeight || 274;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // ── 2. NEUTRAL STUDIO SPOTLIGHTING (Realistic Crease Relief & Self-Shadowing) ──
  const ambLight = new THREE.AmbientLight(0xfaf8f2, 0.34);
  scene.add(ambLight);

  // Raking side-top studio key light to sculpt every paper crease and fold
  const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.08);
  keyLight.position.set(2.8, 3.6, 3.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0015;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 14;
  keyLight.shadow.camera.left = -3.2;
  keyLight.shadow.camera.right = 3.2;
  keyLight.shadow.camera.top = 3.2;
  keyLight.shadow.camera.bottom = -3.2;
  scene.add(keyLight);

  // Soft cool-neutral fill light from opposite side for realistic paper depth
  const fillLight = new THREE.DirectionalLight(0xeef2f7, 0.36);
  fillLight.position.set(-3.4, -0.8, 2.6);
  scene.add(fillLight);

  // Overhead neutral studio spotlight that brightens gently on proximity & discovery
  const spotLight = new THREE.SpotLight(0xfffcf5, 0.55, 14, Math.PI / 5, 0.78, 1.3);
  spotLight.position.set(0, 4.2, 3.2);
  spotLight.target.position.set(0, 0, 0);
  scene.add(spotLight);
  scene.add(spotLight.target);

  // Subtle floor shadow catcher for the settled crumpled ball
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.ShadowMaterial({ opacity: 0.45 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.02;
  floor.receiveShadow = true;
  scene.add(floor);

  // ── 3. HIGH-RES PORTRAIT PAPER TEXTURE + TACTILE CREASE BUMP MAP ──
  const TEX_W = 900;
  const TEX_H = 1150;

  const basePaper = document.createElement('canvas');
  basePaper.width = TEX_W;
  basePaper.height = TEX_H;
  const bg = basePaper.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 654;
  const bmp = bumpCanvas.getContext('2d');

  // Matte off-white cotton paper base
  bg.fillStyle = '#F3EFE4';
  bg.fillRect(0, 0, TEX_W, TEX_H);
  bmp.fillStyle = '#808080';
  bmp.fillRect(0, 0, 512, 654);

  // Fine matte paper fibers
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * TEX_W;
    const y = Math.random() * TEX_H;
    const v = 224 + Math.floor(Math.random() * 24);
    bg.fillStyle = `rgba(${v},${v - 5},${v - 13},0.34)`;
    bg.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 654;
    const v = 112 + Math.floor(Math.random() * 34);
    bmp.fillStyle = `rgb(${v},${v},${v})`;
    bmp.fillRect(x, y, 2, 2);
  }

  // Organic crushed crease network baked softly into both diffuse & bump map
  const CREASES = [
    [90, 0, 410, 1150],
    [680, 0, 310, 1150],
    [0, 290, 900, 480],
    [0, 720, 900, 540],
    [180, 0, 820, 860],
    [0, 930, 760, 240],
    [470, 0, 590, 1150]
  ];
  CREASES.forEach(([x1, y1, x2, y2]) => {
    bg.strokeStyle = 'rgba(28, 24, 18, 0.085)';
    bg.lineWidth = 3;
    bg.beginPath();
    bg.moveTo(x1, y1);
    bg.lineTo(x2, y2);
    bg.stroke();

    bg.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    bg.lineWidth = 2;
    bg.beginPath();
    bg.moveTo(x1 + 3, y1 + 2);
    bg.lineTo(x2 + 3, y2 + 2);
    bg.stroke();

    bmp.strokeStyle = 'rgba(40, 40, 40, 0.5)';
    bmp.lineWidth = 4;
    bmp.beginPath();
    bmp.moveTo((x1 / TEX_W) * 512, (y1 / TEX_H) * 654);
    bmp.lineTo((x2 / TEX_W) * 512, (y2 / TEX_H) * 654);
    bmp.stroke();
  });

  // Subtle paper vignette around wrinkled edges
  const edgeGrad = bg.createRadialGradient(TEX_W * 0.5, TEX_H * 0.5, 220, TEX_W * 0.5, TEX_H * 0.5, 680);
  edgeGrad.addColorStop(0, 'rgba(0,0,0,0)');
  edgeGrad.addColorStop(1, 'rgba(40, 32, 20, 0.12)');
  bg.fillStyle = edgeGrad;
  bg.fillRect(0, 0, TEX_W, TEX_H);

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);

  const texCanvas = document.createElement('canvas');
  texCanvas.width = TEX_W;
  texCanvas.height = TEX_H;
  const g = texCanvas.getContext('2d');
  const paperTex = new THREE.CanvasTexture(texCanvas);
  paperTex.encoding = THREE.sRGBEncoding;
  paperTex.anisotropy = 4;

  let lastStateKey = '';

  function drawPaperContent(strikeP, markerP, responseP, stampP) {
    const k = `${Math.round(strikeP * 30)}|${Math.round(markerP * 30)}|${Math.round(responseP * 30)}|${Math.round(stampP * 30)}`;
    if (k === lastStateKey) return;
    lastStateKey = k;

    g.drawImage(basePaper, 0, 0);

    // 1. Top typewriter-style label: IDEA NO. 001
    g.fillStyle = 'rgba(22, 22, 22, 0.72)';
    g.font = '700 30px ui-monospace, SFMono-Regular, Menlo, monospace';
    g.textAlign = 'left';
    g.fillText('IDEA NO. 001', 96, 152);

    g.strokeStyle = 'rgba(22, 22, 22, 0.22)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(96, 176);
    g.lineTo(340, 176);
    g.stroke();

    // 2. Rejected sentence: "This won't work."
    g.save();
    g.translate(96, 332);
    g.rotate(-0.018);
    g.fillStyle = '#1A1A1A';
    g.font = '700 76px Caveat, cursive';
    g.fillText('“This won\'t work.”', 0, 0);

    // Animated natural dark-ink handwritten strike-through
    if (strikeP > 0.01) {
      const s = Math.min(1, strikeP);
      const endX = 530 * s;
      g.strokeStyle = '#141414';
      g.lineWidth = 8.5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-6, -22);
      g.quadraticCurveTo(endX * 0.45, -34, endX, -18);
      g.stroke();

      if (s > 0.45) {
        const s2 = (s - 0.45) / 0.55;
        g.lineWidth = 4.5;
        g.beginPath();
        g.moveTo(14, -10);
        g.quadraticCurveTo(260 * s2, -20, 495 * s2, -8);
        g.stroke();
      }
    }
    g.restore();

    // 3. Imperfect Appaxle-yellow marker stroke behind NOT YET. / BUT WHAT IF?
    if (markerP > 0.01) {
      const m1 = Math.min(1, markerP / 0.55);
      const m2 = Math.max(0, Math.min(1, (markerP - 0.4) / 0.6));

      g.save();
      g.fillStyle = 'rgba(245, 197, 24, 0.92)';
      // Brush stroke 1 (behind NOT YET.)
      g.save();
      g.translate(94, 514);
      g.rotate(-0.022);
      g.beginPath();
      g.roundRect(0, -68, 410 * m1, 86, 12);
      g.fill();
      g.restore();

      // Brush stroke 2 (behind BUT WHAT IF?)
      if (m2 > 0.01) {
        g.save();
        g.translate(98, 636);
        g.rotate(0.012);
        g.beginPath();
        g.roundRect(0, -68, 610 * m2, 90, 12);
        g.fill();
        g.restore();
      }
      g.restore();
    }

    // 4. Bold handwritten response: NOT YET. / BUT WHAT IF? + Worth another look.
    if (responseP > 0.01) {
      g.save();
      g.globalAlpha = Math.min(1, responseP);
      g.fillStyle = '#0D0D0D';

      g.save();
      g.translate(110, 520);
      g.rotate(-0.02);
      g.font = '700 94px Caveat, cursive';
      g.fillText('NOT YET.', 0, 0);
      g.restore();

      g.save();
      g.translate(114, 646);
      g.rotate(0.01);
      g.font = '700 98px Caveat, cursive';
      g.fillText('BUT WHAT IF?', 0, 0);
      g.restore();

      // Smaller handwritten annotation underneath
      g.save();
      g.globalAlpha = Math.max(0, Math.min(1, (responseP - 0.35) / 0.65));
      g.translate(118, 764);
      g.rotate(-0.015);
      g.fillStyle = 'rgba(20, 20, 20, 0.8)';
      g.font = '600 54px Caveat, cursive';
      g.fillText('Worth another look.', 0, 0);
      g.restore();

      g.restore();
    }

    // 5. Bottom-right slightly rotated black ink stamp: RECOVERED.
    if (stampP > 0.01) {
      const e = 1 - Math.pow(1 - Math.min(1, stampP), 3);
      const sc = 1.42 - 0.42 * e;
      g.save();
      g.globalAlpha = Math.min(1, stampP * 1.4);
      g.translate(658, 978);
      g.rotate(-0.14);
      g.scale(sc, sc);

      g.strokeStyle = '#111111';
      g.lineWidth = 7;
      g.strokeRect(-162, -46, 324, 92);
      g.lineWidth = 2.5;
      g.strokeRect(-152, -36, 304, 72);

      g.fillStyle = '#111111';
      g.font = '900 40px Montserrat, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('RECOVERED.', 0, 2);
      g.restore();
    }

    paperTex.needsUpdate = true;
  }
  drawPaperContent(0, 0, 0, 0);

  // ── 4. HIGH-DETAIL SUBDIVIDED PORTRAIT PAPER MESH (56×64 = 3,705 vertices) ──
  const SEG_X = 56;
  const SEG_Y = 64;
  const SHEET_W = 2.45;
  const SHEET_H = 3.12;
  const paperGeo = new THREE.PlaneGeometry(SHEET_W, SHEET_H, SEG_X, SEG_Y);
  const posAttr = paperGeo.attributes.position;
  const vertCount = posAttr.count;

  const flatPos = new Float32Array(vertCount * 3);
  const ballPos = new Float32Array(vertCount * 3);
  const vertDelay = new Float32Array(vertCount);

  function ridge(x, y, f1, f2, phase) {
    return 1.0 - Math.abs(Math.sin(x * f1 + y * f2 + phase));
  }

  for (let i = 0; i < vertCount; i++) {
    const ox = posAttr.getX(i);
    const oy = posAttr.getY(i);
    const nx = ox / (SHEET_W * 0.5); // -1..1
    const ny = oy / (SHEET_H * 0.5); // -1..1
    const edgeFactor = Math.max(Math.abs(nx), Math.abs(ny));

    // Irregular organically creased paper border (never a flat sterile digital rectangle)
    const edgeJitterX = edgeFactor > 0.85 ? Math.sin(oy * 5.2 + 0.6) * 0.032 * (edgeFactor - 0.85) / 0.15 : 0;
    const edgeJitterY = edgeFactor > 0.85 ? Math.cos(ox * 5.7 + 1.2) * 0.032 * (edgeFactor - 0.85) / 0.15 : 0;

    // Retained multi-frequency wrinkles & curled thin edges even when unfolded
    const w1 = ridge(ox, oy, 2.7, 2.1, 0.5) * 0.082;
    const w2 = ridge(ox, oy, -3.4, 2.8, 2.0) * 0.052;
    const w3 = ridge(ox, oy, 5.1, -4.3, 1.1) * 0.024;
    const curl = Math.pow(edgeFactor, 3) * 0.09 * Math.sin(ox * 2.2 + oy * 1.7);
    const fz = w1 + w2 + w3 - 0.075 + curl;

    flatPos[i * 3] = ox + edgeJitterX;
    flatPos[i * 3 + 1] = oy + edgeJitterY;
    flatPos[i * 3 + 2] = fz;

    // Tightly crushed organic paper ball with sharp overlapping folds & protruding thin paper ears
    const rad = Math.hypot(nx, ny);
    const ang = Math.atan2(ny, nx);
    const theta = (nx * 0.5 + 0.5) * Math.PI * 1.92 + Math.sin(ny * 3.8) * 0.44;
    const phi = (ny * 0.5 + 0.5) * Math.PI * 0.92 + 0.04;

    const foldSharp =
      ridge(ox, oy, 3.6, 3.1, 0.3) * 0.28 +
      ridge(ox, oy, -4.8, 2.4, 1.7) * 0.20 +
      ridge(ox, oy, 6.2, -5.1, 2.9) * 0.11;

    const flap = Math.max(0, Math.sin(ang * 5 + rad * 3.2)) * 0.15;
    const r = 0.52 + foldSharp + flap;

    ballPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    ballPos[i * 3 + 1] = r * Math.cos(phi) * 0.94;
    ballPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    vertDelay[i] = Math.min(0.28, rad * 0.2);
  }

  const paperMat = new THREE.MeshStandardMaterial({
    map: paperTex,
    bumpMap: bumpTex,
    bumpScale: 0.04,
    roughness: 0.92,
    metalness: 0.0,
    side: THREE.DoubleSide
  });

  const paperMesh = new THREE.Mesh(paperGeo, paperMat);
  paperMesh.castShadow = true;
  paperMesh.receiveShadow = true;

  const paperGroup = new THREE.Group();
  paperGroup.add(paperMesh);
  scene.add(paperGroup);

  let lastUnfold = -1;
  function updatePaperGeometry(unfoldP) {
    if (Math.abs(unfoldP - lastUnfold) < 0.0008) return;
    lastUnfold = unfoldP;
    for (let i = 0; i < vertCount; i++) {
      const d = vertDelay[i];
      const localT = Math.max(0, Math.min(1, (unfoldP - d) / (1 - d)));
      const e = localT * localT * (3 - 2 * localT);
      const i3 = i * 3;
      posAttr.setXYZ(
        i,
        ballPos[i3] + (flatPos[i3] - ballPos[i3]) * e,
        ballPos[i3 + 1] + (flatPos[i3 + 1] - ballPos[i3 + 1]) * e,
        ballPos[i3 + 2] + (flatPos[i3 + 2] - ballPos[i3 + 2]) * e
      );
    }
    posAttr.needsUpdate = true;
    paperGeo.computeVertexNormals();
  }

  // ── 5. STATE & STABLE INTERACTION ──
  const ENTRANCE_MS = 1750;
  let entranceDone = prefersReducedMotion;
  const startTime = performance.now();

  let isNear = false;
  let isDiscovered = false;
  let inViewport = true;
  let discoverProgress = 0;
  let discStartTime = 0;
  let discStartVal = 0;
  let spotCurrent = 0.55;
  let cursorX = 0;
  let cursorY = 0;
  let smoothCx = 0;
  let smoothCy = 0;
  let rafId = null;
  let lastFrameNow = performance.now();

  function setDiscovered(active) {
    if (isDiscovered === active) return;
    isDiscovered = active;
    discStartTime = performance.now();
    discStartVal = discoverProgress;
    hero.classList.toggle('is-discovered', active);
    stageZone.setAttribute('aria-pressed', active ? 'true' : 'false');
    if (defaultStateEl) defaultStateEl.setAttribute('aria-hidden', active ? 'true' : 'false');
    if (discoveredStateEl) discoveredStateEl.setAttribute('aria-hidden', active ? 'false' : 'true');
    ensureLoop();
  }

  function setNear(near) {
    if (isNear === near) return;
    isNear = near;
    hero.classList.toggle('is-near', near);
    ensureLoop();
  }

  if (isFinePointer) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !entranceDone) return;
      const r = stageZone.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      cursorX = Math.max(-1, Math.min(1, (e.clientX - cx) / (r.width * 0.6)));
      cursorY = Math.max(-1, Math.min(1, (e.clientY - cy) / (r.height * 0.7)));
      setNear(dist < Math.max(r.width * 0.85, 270));
      ensureLoop();
    });

    hero.addEventListener('pointerleave', () => {
      setNear(false);
      cursorX = 0;
      cursorY = 0;
      ensureLoop();
    });

    stageZone.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      if (!entranceDone) entranceDone = true;
      setNear(true);
      setDiscovered(true);
    });

    stageZone.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') return;
      setDiscovered(false);
    });
  }

  stageZone.addEventListener('click', () => {
    if (!entranceDone) entranceDone = true;
    const next = !isDiscovered;
    setNear(next);
    setDiscovered(next);
  });

  stageZone.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!entranceDone) entranceDone = true;
      const next = !isDiscovered;
      setNear(next);
      setDiscovered(next);
    } else if (e.key === 'Escape' && isDiscovered) {
      setDiscovered(false);
    }
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        inViewport = entry.isIntersecting;
        if (inViewport) ensureLoop();
      });
    }, { threshold: 0.05 });
    io.observe(hero);
  }

  // ── 6. ANIMATION LOOP (Lightweight Throw + Straight-On Unfold Sequence) ──
  function renderFrame(now) {
    rafId = null;
    if (!inViewport) return;

    const dt = Math.min(0.1, Math.max(0.008, (now - lastFrameNow) / 1000));
    lastFrameNow = now;
    let needsMore = false;

    if (!entranceDone) {
      const t = Math.min(1, (now - startTime) / ENTRANCE_MS);

      if (t < 0.24) {
        // Sheet enters from upper-right and crushes inward
        const p1 = t / 0.24;
        const ease = p1 * p1 * (3 - 2 * p1);
        updatePaperGeometry(1 - ease);
        paperGroup.position.set(3.4 - ease * 0.7, 1.35 - ease * 0.2, 0);
        paperGroup.rotation.set(-0.12 + ease * 0.9, -0.25 + ease * 1.1, ease * 0.5);
      } else if (t < 0.78) {
        // Lightweight throw trajectory with natural damped bounces
        updatePaperGeometry(0);
        const p2 = (t - 0.24) / 0.54;
        const x = 2.7 * (1 - p2) - 0.14 * p2;
        let y;
        if (p2 < 0.54) {
          const u = p2 / 0.54;
          y = 1.15 * (1 - u * u) + 0.42 * Math.sin(u * Math.PI) - 0.28;
        } else if (p2 < 0.80) {
          const u = (p2 - 0.54) / 0.26;
          y = -0.28 + 0.36 * Math.sin(u * Math.PI);
        } else {
          const u = (p2 - 0.80) / 0.20;
          y = -0.28 + 0.11 * Math.sin(u * Math.PI);
        }
        paperGroup.position.set(x, y, 0);
        paperGroup.rotation.set(0.78 + p2 * 5.2, 0.85 + p2 * 4.4, 0.5 + p2 * 6.4);
      } else {
        // Short roll & settle at centre
        updatePaperGeometry(0);
        const p3 = (t - 0.78) / 0.22;
        const easeOut = 1 - Math.pow(1 - p3, 3);
        paperGroup.position.set(-0.14 + 0.14 * easeOut, -0.28, 0);
        paperGroup.rotation.set(5.98 + 0.3 * easeOut, 5.25 + 0.18 * easeOut, 6.9 - 0.65 * easeOut);
      }

      if (t >= 1) {
        entranceDone = true;
        paperGroup.position.set(0, -0.28, 0);
      } else {
        needsMore = true;
      }
    } else {
      const targetDisc = isDiscovered ? 1 : 0;
      if (prefersReducedMotion) {
        discoverProgress = targetDisc;
      } else if (discoverProgress !== targetDisc) {
        const dur = isDiscovered ? 1150 : 780;
        const frac = Math.min(1, Math.max(0, (now - discStartTime) / dur));
        discoverProgress = discStartVal + (targetDisc - discStartVal) * frac;
        if (frac < 1) needsMore = true;
        else discoverProgress = targetDisc;
      }

      const lerpC = 1 - Math.exp(-8 * dt);
      smoothCx += (cursorX - smoothCx) * lerpC;
      smoothCy += (cursorY - smoothCy) * lerpC;
      if (Math.abs(cursorX - smoothCx) > 0.004 || Math.abs(cursorY - smoothCy) > 0.004) {
        needsMore = true;
      }

      // Sequential reveal:
      // 0.00–0.44: Paper lifts, unfolds & rotates straight toward camera
      // 0.42–0.62: Strike-through animates across "This won't work."
      // 0.58–0.76: Imperfect yellow marker strokes sweep across
      // 0.68–0.88: "NOT YET. BUT WHAT IF?" + "Worth another look." reveal
      // 0.82–1.00: "RECOVERED." black ink stamp lands
      const unfoldP = Math.max(0, Math.min(1, discoverProgress / 0.44));
      const strikeP = Math.max(0, Math.min(1, (discoverProgress - 0.42) / 0.20));
      const markerP = Math.max(0, Math.min(1, (discoverProgress - 0.58) / 0.18));
      const responseP = Math.max(0, Math.min(1, (discoverProgress - 0.68) / 0.20));
      const stampP = Math.max(0, Math.min(1, (discoverProgress - 0.82) / 0.18));

      updatePaperGeometry(unfoldP);
      drawPaperContent(strikeP, markerP, responseP, stampP);

      const easeU = unfoldP * unfoldP * (3 - 2 * unfoldP);

      // Lift slightly and hold portrait note almost straight-on (max ~3–4° resting tilt, gentle ±3° cursor follow)
      paperGroup.position.set(0, -0.28 + easeU * 0.30, easeU * 0.32);
      const tiltX = (1 - easeU) * 0.14 + easeU * (-0.045) + smoothCy * (easeU ? 0.055 : 0.22);
      const tiltY = smoothCx * (easeU ? 0.065 : 0.28);
      const tiltZ = easeU * (-0.035);
      paperGroup.rotation.set(tiltX, tiltY, tiltZ);

      // Neutral studio spotlight intensity
      const targetSpot = isDiscovered ? 1.15 : isNear ? 0.85 : 0.55;
      spotCurrent += (targetSpot - spotCurrent) * 0.12;
      spotLight.intensity = spotCurrent;
      if (Math.abs(targetSpot - spotCurrent) > 0.01) needsMore = true;
    }

    renderer.render(scene, camera);

    if (needsMore && inViewport) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function ensureLoop() {
    if (!rafId && inViewport) {
      lastFrameNow = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  if (prefersReducedMotion) {
    updatePaperGeometry(0);
    paperGroup.position.set(0, -0.28, 0);
  }
  ensureLoop();
})();

// ═══════════════════════════════════════════════════════════════
// THE METHOD — MINIMAL SCROLL-DRIVEN WORKFLOW (method.js v2)
// Scroll is the primary interaction; one dominant visual at a time
// ═══════════════════════════════════════════════════════════════
(function initMethodJourney() {
  if (!document.body.classList.contains('method-page')) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const STAGE_NAMES = [
    'CLIENT BRIEF',
    'RESEARCH FINDINGS',
    'STRATEGY ROADMAP',
    'DESIGN & BUILD',
    'APPROVED',
    'SHIPPED'
  ];

  const journeyEl = document.getElementById('m-journey');
  const steps = Array.from(document.querySelectorAll('.m-step'));
  const scenes = Array.from(document.querySelectorAll('.m-scene'));
  const lineFill = document.getElementById('m-line-fill');
  const counterEl = document.getElementById('m-stage-counter');
  const nameEl = document.getElementById('m-stage-name');
  const stageFrame = document.getElementById('m-stage-frame');

  let activeStep = -1;
  let scrollTicking = false;
  let inViewport = true;
  let runToken = 0;
  const activeTimers = [];

  function clearStageTimers() {
    runToken++;
    while (activeTimers.length) {
      clearTimeout(activeTimers.pop());
    }
  }

  function schedule(token, delay, fn) {
    const id = setTimeout(() => {
      if (token !== runToken || !inViewport || document.hidden) return;
      fn();
    }, delay);
    activeTimers.push(id);
  }

  function typeText(token, el, text, startDelay, charDelay) {
    if (!el) return;
    schedule(token, startDelay, () => {
      el.textContent = '';
      for (let i = 0; i < text.length; i++) {
        schedule(token, i * charDelay, () => {
          el.textContent = text.slice(0, i + 1);
        });
      }
    });
  }

  // ── Reset & Completed-State Helpers for All 6 Miniature Workspaces ──
  function resetScene(idx) {
    const sc = scenes[idx];
    if (!sc) return;
    const stage = sc.querySelector('.mw-stage');
    if (stage) stage.classList.remove('is-resetting');
    const cap = sc.querySelector('.mw-caption');
    if (cap) cap.classList.remove('is-visible');

    if (idx === 0) {
      stage.classList.remove('s1-in', 's1-stamped');
      const t = sc.querySelector('[data-s1-title]');
      if (t) t.textContent = '';
      sc.querySelectorAll('[data-s1-row]').forEach(r => r.classList.remove('is-shown', 'is-checked'));
      sc.querySelector('[data-s1-stamp]')?.classList.remove('is-stamped');
    } else if (idx === 1) {
      const q = sc.querySelector('[data-s2-query]');
      if (q) q.textContent = '';
      sc.querySelectorAll('[data-s2-card]').forEach(c => c.classList.remove('is-shown'));
      sc.querySelectorAll('[data-s2-hl]').forEach(h => h.classList.remove('is-lit'));
      sc.querySelector('[data-s2-chart]')?.classList.remove('is-shown', 'is-bars-up');
      sc.querySelector('[data-s2-opp]')?.classList.remove('is-shown');
      sc.querySelector('[data-s2-loupe]')?.classList.remove('pos-1', 'pos-2', 'pos-3', 'pos-4');
    } else if (idx === 2) {
      stage.classList.remove('s3-aligned');
      sc.querySelectorAll('[data-s3-path]').forEach(p => p.classList.remove('is-drawn'));
      sc.querySelectorAll('[data-s3-note]').forEach(n => n.classList.remove('is-prio'));
      sc.querySelector('[data-s3-rail]')?.classList.remove('is-filled');
      sc.querySelector('[data-s3-lock]')?.classList.remove('is-shown');
    } else if (idx === 3) {
      stage.classList.remove('s4-polished', 's4-mobile', 's4-campaign');
      const code = sc.querySelector('[data-s4-code]');
      if (code) code.textContent = '';
      const mode = sc.querySelector('[data-s4-mode]');
      if (mode) mode.textContent = 'WIREFRAME';
    } else if (idx === 4) {
      sc.querySelector('[data-s5-beam]')?.classList.remove('is-scanning');
      sc.querySelectorAll('[data-s5-issue]').forEach(t => {
        t.classList.remove('is-warn', 'is-fixed');
        const b = t.querySelector('.mw-qa-badge');
        if (b) b.textContent = '!';
      });
      sc.querySelectorAll('[data-s5-check]').forEach(c => c.classList.remove('is-shown', 'is-ok'));
      sc.querySelector('[data-s5-passed]')?.classList.remove('is-shown');
    } else if (idx === 5) {
      const st = sc.querySelector('[data-s6-status]');
      if (st) { st.textContent = 'DEPLOYING…'; st.classList.remove('is-live'); }
      sc.querySelector('[data-s6-bar]')?.classList.remove('is-full');
      sc.querySelector('[data-s6-product]')?.classList.remove('is-shown');
      sc.querySelector('[data-s6-analytics]')?.classList.remove('is-shown', 'is-drawn');
      sc.querySelector('[data-s6-shipped]')?.classList.remove('is-shown');
    }
  }

  function applyCompletedState(idx) {
    const sc = scenes[idx];
    if (!sc) return;
    const stage = sc.querySelector('.mw-stage');
    sc.querySelector('.mw-caption')?.classList.add('is-visible');

    if (idx === 0) {
      stage.classList.add('s1-in', 's1-stamped');
      const t = sc.querySelector('[data-s1-title]');
      if (t) t.textContent = 'Brand & Digital Overhaul';
      sc.querySelectorAll('[data-s1-row]').forEach(r => r.classList.add('is-shown', 'is-checked'));
      sc.querySelector('[data-s1-stamp]')?.classList.add('is-stamped');
    } else if (idx === 1) {
      const q = sc.querySelector('[data-s2-query]');
      if (q) q.textContent = 'category gaps & audience intent';
      sc.querySelectorAll('[data-s2-card]').forEach(c => c.classList.add('is-shown'));
      sc.querySelectorAll('[data-s2-hl]').forEach(h => h.classList.add('is-lit'));
      sc.querySelector('[data-s2-chart]')?.classList.add('is-shown', 'is-bars-up');
      sc.querySelector('[data-s2-opp]')?.classList.add('is-shown');
      sc.querySelector('[data-s2-loupe]')?.classList.add('pos-4');
    } else if (idx === 2) {
      stage.classList.add('s3-aligned');
      sc.querySelectorAll('[data-s3-path]').forEach(p => p.classList.add('is-drawn'));
      sc.querySelectorAll('[data-s3-note]').forEach(n => n.classList.add('is-prio'));
      sc.querySelector('[data-s3-rail]')?.classList.add('is-filled');
      sc.querySelector('[data-s3-lock]')?.classList.add('is-shown');
    } else if (idx === 3) {
      stage.classList.add('s4-polished', 's4-mobile', 's4-campaign');
      const mode = sc.querySelector('[data-s4-mode]');
      if (mode) mode.textContent = 'MOBILE UI';
    } else if (idx === 4) {
      sc.querySelectorAll('[data-s5-issue]').forEach(t => {
        t.classList.add('is-fixed');
        const b = t.querySelector('.mw-qa-badge');
        if (b) b.textContent = '✓';
      });
      sc.querySelectorAll('[data-s5-check]').forEach(c => c.classList.add('is-shown', 'is-ok'));
      sc.querySelector('[data-s5-passed]')?.classList.add('is-shown');
    } else if (idx === 5) {
      const st = sc.querySelector('[data-s6-status]');
      if (st) { st.textContent = 'LIVE ●'; st.classList.add('is-live'); }
      sc.querySelector('[data-s6-bar]')?.classList.add('is-full');
      sc.querySelector('[data-s6-product]')?.classList.add('is-shown');
      sc.querySelector('[data-s6-analytics]')?.classList.add('is-shown', 'is-drawn');
      sc.querySelector('[data-s6-shipped]')?.classList.add('is-shown');
    }
  }

  function runStageAnimation(idx) {
    clearStageTimers();
    scenes.forEach((_, i) => resetScene(i));

    if (prefersReducedMotion) {
      applyCompletedState(idx);
      return;
    }
    if (!inViewport || document.hidden) return;

    const sc = scenes[idx];
    if (!sc) return;
    const stage = sc.querySelector('.mw-stage');
    const token = runToken;

    const scheduleReplay = (finishAtMs) => {
      // Hold completed state for ~1.8s, fade cleanly, then replay while active
      schedule(token, finishAtMs + 1850, () => {
        stage?.classList.add('is-resetting');
      });
      schedule(token, finishAtMs + 2280, () => {
        if (activeStep === idx) runStageAnimation(idx);
      });
    };

    if (idx === 0) {
      // STAGE 01: Animated Project Brief (~5.3s)
      schedule(token, 180, () => stage.classList.add('s1-in'));
      typeText(token, sc.querySelector('[data-s1-title]'), 'Brand & Digital Overhaul', 650, 34);
      const rows = sc.querySelectorAll('[data-s1-row]');
      rows.forEach((row, i) => {
        schedule(token, 1650 + i * 480, () => row.classList.add('is-shown'));
        schedule(token, 1920 + i * 480, () => row.classList.add('is-checked'));
      });
      schedule(token, 3950, () => {
        sc.querySelector('[data-s1-stamp]')?.classList.add('is-stamped');
        stage.classList.add('s1-stamped');
      });
      schedule(token, 4650, () => sc.querySelector('[data-s1-caption]')?.classList.add('is-visible'));
      scheduleReplay(5200);
    } else if (idx === 1) {
      // STAGE 02: Miniature Research Workspace (~5.6s)
      typeText(token, sc.querySelector('[data-s2-query]'), 'category gaps & audience intent', 200, 32);
      const cards = sc.querySelectorAll('[data-s2-card]');
      cards.forEach((c, i) => schedule(token, 1250 + i * 320, () => c.classList.add('is-shown')));
      const chart = sc.querySelector('[data-s2-chart]');
      schedule(token, 2100, () => chart?.classList.add('is-shown'));

      const loupe = sc.querySelector('[data-s2-loupe]');
      const hls = sc.querySelectorAll('[data-s2-hl]');
      schedule(token, 2450, () => { loupe?.classList.add('pos-1'); hls[0]?.classList.add('is-lit'); });
      schedule(token, 3100, () => { loupe?.classList.remove('pos-1'); loupe?.classList.add('pos-2'); hls[1]?.classList.add('is-lit'); });
      schedule(token, 3750, () => { loupe?.classList.remove('pos-2'); loupe?.classList.add('pos-3'); hls[2]?.classList.add('is-lit'); chart?.classList.add('is-bars-up'); });
      schedule(token, 4450, () => {
        loupe?.classList.remove('pos-3');
        loupe?.classList.add('pos-4');
        sc.querySelector('[data-s2-opp]')?.classList.add('is-shown');
      });
      schedule(token, 5050, () => sc.querySelector('[data-s2-caption]')?.classList.add('is-visible'));
      scheduleReplay(5600);
    } else if (idx === 2) {
      // STAGE 03: Chaos-to-Clarity Strategy Board (~5.2s)
      schedule(token, 720, () => stage.classList.add('s3-aligned'));
      const paths = sc.querySelectorAll('[data-s3-path]');
      paths.forEach((p, i) => schedule(token, 1550 + i * 420, () => p.classList.add('is-drawn')));
      const notes = sc.querySelectorAll('[data-s3-note]');
      notes.forEach((n, i) => schedule(token, 2750 + i * 260, () => n.classList.add('is-prio')));
      schedule(token, 3650, () => sc.querySelector('[data-s3-rail]')?.classList.add('is-filled'));
      schedule(token, 4200, () => sc.querySelector('[data-s3-lock]')?.classList.add('is-shown'));
      schedule(token, 4700, () => sc.querySelector('[data-s3-caption]')?.classList.add('is-visible'));
      scheduleReplay(5250);
    } else if (idx === 3) {
      // STAGE 04: Product-Building Workspace (~6.1s)
      const snippet = '<Hero theme="appaxle" />\nlayout: grid-editorial;\naccent: #F5C518;\nbuild() => ready ✓';
      typeText(token, sc.querySelector('[data-s4-code]'), snippet, 220, 24);
      const modeEl = sc.querySelector('[data-s4-mode]');
      schedule(token, 2250, () => {
        stage.classList.add('s4-polished');
        if (modeEl) modeEl.textContent = 'DESKTOP UI';
      });
      schedule(token, 3650, () => {
        stage.classList.add('s4-mobile');
        if (modeEl) modeEl.textContent = 'MOBILE UI';
      });
      schedule(token, 4350, () => stage.classList.add('s4-campaign'));
      schedule(token, 5250, () => sc.querySelector('[data-s4-caption]')?.classList.add('is-visible'));
      scheduleReplay(5950);
    } else if (idx === 4) {
      // STAGE 05: QA & Refinement Workspace (~5.6s)
      const beam = sc.querySelector('[data-s5-beam]');
      const issues = sc.querySelectorAll('[data-s5-issue]');
      schedule(token, 220, () => beam?.classList.add('is-scanning'));
      schedule(token, 720, () => issues[0]?.classList.add('is-warn'));
      schedule(token, 1100, () => issues[1]?.classList.add('is-warn'));
      schedule(token, 1850, () => {
        issues.forEach((tile, i) => {
          schedule(token, i * 380, () => {
            tile.classList.remove('is-warn');
            tile.classList.add('is-fixed');
            const b = tile.querySelector('.mw-qa-badge');
            if (b) b.textContent = '✓';
          });
        });
      });
      const checks = sc.querySelectorAll('[data-s5-check]');
      checks.forEach((c, i) => {
        schedule(token, 2550 + i * 420, () => c.classList.add('is-shown'));
        schedule(token, 2760 + i * 420, () => c.classList.add('is-ok'));
      });
      schedule(token, 4550, () => sc.querySelector('[data-s5-passed]')?.classList.add('is-shown'));
      schedule(token, 5050, () => sc.querySelector('[data-s5-caption]')?.classList.add('is-visible'));
      scheduleReplay(5600);
    } else if (idx === 5) {
      // STAGE 06: Deployment & Growth Workspace (~5.6s)
      schedule(token, 220, () => sc.querySelector('[data-s6-bar]')?.classList.add('is-full'));
      schedule(token, 1550, () => {
        const st = sc.querySelector('[data-s6-status]');
        if (st) { st.textContent = 'LIVE ●'; st.classList.add('is-live'); }
        sc.querySelector('[data-s6-product]')?.classList.add('is-shown');
      });
      schedule(token, 2450, () => sc.querySelector('[data-s6-analytics]')?.classList.add('is-shown'));
      schedule(token, 2850, () => sc.querySelector('[data-s6-analytics]')?.classList.add('is-drawn'));
      schedule(token, 4350, () => sc.querySelector('[data-s6-shipped]')?.classList.add('is-shown'));
      schedule(token, 4950, () => sc.querySelector('[data-s6-caption]')?.classList.add('is-visible'));
      scheduleReplay(5600);
    }
  }

  function setActiveStage(idx) {
    if (idx === activeStep || idx < 0 || idx >= steps.length) return;
    activeStep = idx;

    steps.forEach((step, i) => step.classList.toggle('is-active', i === idx));
    scenes.forEach((scene, i) => scene.classList.toggle('is-active', i === idx));

    if (counterEl) counterEl.textContent = `0${idx + 1} / 0${steps.length}`;
    if (nameEl) nameEl.textContent = STAGE_NAMES[idx] || '';
    if (lineFill) {
      const pct = ((idx + 1) / steps.length) * 100;
      lineFill.style.height = `${pct.toFixed(1)}%`;
    }

    runStageAnimation(idx);
  }

  // Pause when workflow section leaves viewport; resume cleanly when visible
  if ('IntersectionObserver' in window && journeyEl) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const visible = entry.isIntersecting;
        if (visible !== inViewport) {
          inViewport = visible;
          if (!inViewport) {
            clearStageTimers();
          } else if (activeStep >= 0) {
            runStageAnimation(activeStep);
          }
        }
      });
    }, { threshold: 0.05 });
    io.observe(journeyEl);
  }

  // Pause when browser tab is inactive; resume cleanly when active again
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearStageTimers();
    } else if (inViewport && activeStep >= 0) {
      runStageAnimation(activeStep);
    }
  });

  function updateOnScroll() {
    scrollTicking = false;
    const vh = window.innerHeight || 800;

    // Determine which stage is closest to viewport focus line
    const focusY = window.innerWidth <= 900 ? vh * 0.68 : vh * 0.48;
    let bestIdx = 0;
    let bestDist = Infinity;

    steps.forEach((step, i) => {
      const r = step.getBoundingClientRect();
      const mid = r.top + r.height * 0.5;
      const dist = Math.abs(mid - focusY);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    });

    setActiveStage(bestIdx);
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateOnScroll);
    }
  }, { passive: true });

  // Gentle cursor-responsive tilt on the dominant visual frame (fine pointer only)
  if (stageFrame && isFinePointer && !prefersReducedMotion) {
    let tiltRaf = null;
    stageFrame.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || tiltRaf) return;
      const cx = e.clientX;
      const cy = e.clientY;
      tiltRaf = requestAnimationFrame(() => {
        tiltRaf = null;
        const r = stageFrame.getBoundingClientRect();
        const nx = ((cx - r.left) / r.width) * 2 - 1;
        const ny = ((cy - r.top) / r.height) * 2 - 1;
        stageFrame.style.transform = `perspective(900px) rotateY(${(nx * 3.5).toFixed(2)}deg) rotateX(${(-ny * 3.5).toFixed(2)}deg)`;
      });
    });

    stageFrame.addEventListener('pointerleave', () => {
      stageFrame.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
    });
  }

  setActiveStage(0);
  updateOnScroll();
})();
