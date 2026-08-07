'use strict';

// Pre-decode hero images to prevent lag on first hover
const preloadHeroImages = ['hero-portrait-trans.png', 'hero-builder2-trans.png'];
preloadHeroImages.forEach(src => {
  const img = new Image();
  img.src = src;
  if (img.decode) {
    img.decode().catch(err => console.warn('Hero image pre-decode warning:', err));
  }
});

// Pre-decode interactive about stickers to make first hovers lag-free
const preloadStickers = ['under-ctrl.png', 'think-outside.png', 'brain-tabs.png', 'spidey-sense.png', 'mission-passed.png', 'social-megaphone.png', 'fast-code.png', 'pure-gold.png', 'the-office.png'];
preloadStickers.forEach(src => {
  const img = new Image();
  img.src = src;
  if (img.decode) {
    img.decode().catch(err => console.warn('Sticker pre-decode warning:', err));
  }
});

// ░░ NAVBAR SCROLL ░░
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
}, { passive: true });

// ░░ BUILDERS BOX — HERO BG TOGGLE ░░
const buildersBox = document.getElementById('builders-box');
const heroSection = document.getElementById('hero');

if (buildersBox && heroSection) {
  buildersBox.addEventListener('mouseenter', () => {
    heroSection.classList.add('hero--dark');
  });
  buildersBox.addEventListener('mouseleave', () => {
    heroSection.classList.remove('hero--dark');
  });
}


// ░░ HAMBURGER ░░
const hamburger = document.getElementById('hamburger-btn');
const navMenu = document.getElementById('nav-menu');

hamburger.addEventListener('click', () => {
  const open = navMenu.classList.toggle('open');
  hamburger.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', open);
});

// Close nav menu on click outside
document.addEventListener('click', e => {
  if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
  }
});


// ░░ CHROME DEVTOOLS PARALLAX REVEAL ON SCROLL ░░
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

// Register elements to reveal
const revealEls = [
  { sel: '.work-header', delays: false },
  { sel: '.work-item', delays: true },
  { sel: '.tilt-card', delays: true },
  { sel: '.stats-item', delays: true },
  { sel: '.services-header', delays: false },
  { sel: '.contact-inner', delays: false },
];

revealEls.forEach(({ sel, delays }) => {
  document.querySelectorAll(sel).forEach((el, i) => {
    el.classList.add('reveal');
    if (delays && i > 0 && i <= 4) el.classList.add(`reveal-d${i}`);
    revealObserver.observe(el);
  });
});

// ░░ STATS COUNTER ANIMATION ░░
const counters = document.querySelectorAll('.stat-num[data-target]');
const statsObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounters();
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

const statsStrip = document.querySelector('.stats-strip');
if (statsStrip) {
  statsObserver.observe(statsStrip);
}

function animateCounters() {
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-target'), 10);
    if (isNaN(target)) return;
    
    const duration = 1200; // ms
    const startTime = performance.now();
    
    function updateCount(timestamp) {
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing outQuad
      const easedProgress = progress * (2 - progress);
      const currentVal = Math.floor(easedProgress * target);
      counter.textContent = currentVal;
      
      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        counter.textContent = target;
      }
    }
    
    requestAnimationFrame(updateCount);
  });
}

// ░░ FORM SUBMIT ░░
const form = document.getElementById('contact-form');
const successMsg = document.getElementById('form-success');
const submitBtn = document.getElementById('cf-submit');

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();

    const name = document.getElementById('cf-name').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const service = document.getElementById('cf-service').value;
    const message = document.getElementById('cf-message').value.trim();

    // Highlight empty fields
    let valid = true;
    [
      { el: document.getElementById('cf-name'), val: name },
      { el: document.getElementById('cf-email'), val: email },
      { el: document.getElementById('cf-service'), val: service },
      { el: document.getElementById('cf-message'), val: message },
    ].forEach(({ el, val }) => {
      if (!val) {
        el.style.borderColor = '#ef4444';
        valid = false;
        setTimeout(() => el.style.borderColor = '', 1500);
      }
    });

    if (!valid) return;

    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;
      successMsg.classList.add('visible');
      form.reset();
      setTimeout(() => successMsg.classList.remove('visible'), 5000);
    }, 1500);
  });
}

// ░░ HERO STICKERS & DOTS PARALLAX ░░
const stickerRight = document.getElementById('sticker-wrap-right');
const stickerLeft = document.getElementById('sticker-wrap-left');
const imgRight = stickerRight ? stickerRight.querySelector('.hero-sticker') : null;
const imgLeft = stickerLeft ? stickerLeft.querySelector('.hero-sticker') : null;
const heroDotsLight = document.getElementById('hero-dots-light');
const heroDotsDark = document.getElementById('hero-dots-dark');

let lastX = 0;
let lastY = 0;
const trailContainer = document.getElementById('cursor-trail-container');

window.addEventListener('mousemove', e => {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;
  const dy = (e.clientY - cy) / cy;

  if (imgRight) imgRight.style.transform = `translate(${dx * 16}px, ${dy * 12}px)`;
  if (imgLeft) imgLeft.style.transform = `translate(${dx * 16}px, ${dy * 12}px)`;
  
  const dotsPosition = `${dx * -24}px ${dy * -24}px`;
  if (heroDotsLight) heroDotsLight.style.backgroundPosition = dotsPosition;
  if (heroDotsDark) heroDotsDark.style.backgroundPosition = dotsPosition;

  // Trail effect: Spawn a pixelated dot if mouse has moved more than 6px
  const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
  if (dist > 6 && trailContainer) {
    createTrailDot(e.clientX, e.clientY);
    lastX = e.clientX;
    lastY = e.clientY;
  }
}, { passive: true });

function createTrailDot(x, y) {
  const dot = document.createElement('div');
  dot.className = 'cursor-trail-dot';
  dot.style.left = `${x}px`;
  dot.style.top = `${y}px`;
  trailContainer.appendChild(dot);
  
  // Trigger transition fade & scale down
  requestAnimationFrame(() => {
    dot.style.opacity = '0';
    dot.style.transform = 'translate(-50%, -50%) scale(0.1)';
  });

  // Clean up element from DOM
  setTimeout(() => {
    dot.remove();
  }, 300);
}



// ░░ NAVBAR ITEMS TEXTROLL INITS ░░
const navMenuLinks = document.querySelectorAll('#nav-menu .nav-item:not(.nav-item--cta)');
navMenuLinks.forEach(link => {
  const originalText = link.textContent.trim();
  link.textContent = ''; // clear original text node

  const textRoll = document.createElement('span');
  textRoll.className = 'text-roll';

  const primaryLayer = document.createElement('span');
  primaryLayer.className = 'roll-layer roll-layer--primary';

  const secondaryLayer = document.createElement('span');
  secondaryLayer.className = 'roll-layer roll-layer--secondary';

  const STAGGER = 0.035;
  const letters = originalText.split('');

  letters.forEach((char, i) => {
    const isSpace = char === ' ';
    const displayChar = isSpace ? '\u00A0' : char;
    const delay = STAGGER * Math.abs(i - (letters.length - 1) / 2);

    const span1 = document.createElement('span');
    span1.textContent = displayChar;
    span1.style.transitionDelay = `${delay}s`;
    primaryLayer.appendChild(span1);

    const span2 = document.createElement('span');
    span2.textContent = displayChar;
    span2.style.transitionDelay = `${delay}s`;
    secondaryLayer.appendChild(span2);
  });

  textRoll.appendChild(primaryLayer);
  textRoll.appendChild(secondaryLayer);
  link.appendChild(textRoll);
});

console.log('[Theappaxlestudio.] Ready ✦');

// ░░ 3D TILT CARDS ░░
document.querySelectorAll('.tilt-card').forEach(card => {
  const glow = card.querySelector('.tilt-card-glow');
  const MAX_TILT = 12; // degrees

  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);   // -1 to 1
    const dy = (e.clientY - cy) / (rect.height / 2);  // -1 to 1

    const rotateX = (-dy * MAX_TILT).toFixed(2);
    const rotateY = ( dx * MAX_TILT).toFixed(2);

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03,1.03,1.03)`;

    // Move glow to follow the cursor
    if (glow) {
      const glowX = e.clientX - rect.left;
      const glowY = e.clientY - rect.top;
      glow.style.left = `${glowX}px`;
      glow.style.top  = `${glowY}px`;
    }
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
  });
});

// ░░ HERO MATRIX LED CANVAS BACKGROUND ░░
const matrixCanvas = document.getElementById('hero-matrix-canvas');
if (matrixCanvas) {
  initMatrixEffect(matrixCanvas);
}

function initMatrixEffect(canvas) {
  const ctx = canvas.getContext('2d');
  const heroSection = document.getElementById('hero');
  if (!heroSection) return;

  let width = 0;
  let height = 0;

  // LED Config
  const dotSize = 8; // Bold LED dots
  const dotGap = 3;  // Gaps between dots
  const cellSize = dotSize + dotGap; // 11px cells
  let cols = 0;
  let rows = 0;

  // Transition States
  let transitionProgress = 0; // 0 = Light (Yellow), 1 = Dark (Black)
  let intensities = null; // Cached Float32Array to avoid garbage collection overhead

  // Pixel font for "theappaxlestudio." (5x7 base glyphs)
  const font = {
    't': [
      [1, 1, 1, 1, 1],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0]
    ],
    'h': [
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1]
    ],
    'e': [
      [1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [1, 1, 1, 1, 0],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [1, 1, 1, 1, 1]
    ],
    'a': [
      [0, 1, 1, 1, 0],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 1, 1, 1, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1]
    ],
    'p': [
      [1, 1, 1, 1, 0],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 1, 1, 1, 0],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0]
    ],
    'x': [
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [0, 1, 0, 1, 0],
      [0, 0, 1, 0, 0],
      [0, 1, 0, 1, 0],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1]
    ],
    'l': [
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [1, 1, 1, 1, 1]
    ],
    's': [
      [0, 1, 1, 1, 1],
      [1, 0, 0, 0, 0],
      [1, 0, 0, 0, 0],
      [0, 1, 1, 1, 0],
      [0, 0, 0, 0, 1],
      [0, 0, 0, 0, 1],
      [1, 1, 1, 1, 0]
    ],
    'u': [
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [0, 1, 1, 1, 0]
    ],
    'd': [
      [1, 1, 1, 1, 0],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 1, 1, 1, 0]
    ],
    'i': [
      [1, 1, 1, 1, 1],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [0, 0, 1, 0, 0],
      [1, 1, 1, 1, 1]
    ],
    'o': [
      [0, 1, 1, 1, 0],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [1, 0, 0, 0, 1],
      [0, 1, 1, 1, 0]
    ],
    '.': [
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 1, 1, 0, 0],
      [0, 1, 1, 0, 0]
    ],
    ' ': [
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0]
    ]
  };

  const phrase = "theappaxlestudio.";
  const scale = 2; // Scale text size and boldness (each pixel becomes a 2x2 grid of LED cells)
  const baseCharWidth = 6;
  const charWidth = baseCharWidth * scale; // 12 LED cells per character
  const textWidth = phrase.length * charWidth - scale; // 202 LED cells total width
  const textHeight = 7 * scale; // 14 LED cells total height

  // Build the scaled text bitmap matrix (thick font strokes, large glyphs)
  const textMatrix = Array.from({ length: textHeight }, () => Array(textWidth).fill(0));
  for (let i = 0; i < phrase.length; i++) {
    const char = phrase[i].toLowerCase();
    const glyph = font[char] || font[' '];
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 5; c++) {
        const val = glyph[r][c];
        // Populate 2x2 blocks for bold strokes and larger text
        for (let sy = 0; sy < scale; sy++) {
          for (let sx = 0; sx < scale; sx++) {
            textMatrix[r * scale + sy][i * charWidth + c * scale + sx] = val;
          }
        }
      }
    }
  }

  // Handle Resize for High-DPI screens
  function resize() {
    const parent = canvas.parentElement;
    const dpr = window.devicePixelRatio || 1;
    width = parent.clientWidth;
    height = parent.clientHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.scale(dpr, dpr);
    cols = Math.ceil(width / cellSize);
    rows = Math.ceil(height / cellSize);
    intensities = new Float32Array(cols * rows); // Pre-allocate intensity buffer
  }

  window.addEventListener('resize', resize);
  resize();

  let lastTime = 0;
  let time = 0;
  let active = false;

  // Pause rendering when out of viewport to save CPU/GPU cycles
  const observer = new IntersectionObserver((entries) => {
    active = entries[0].isIntersecting;
    if (active) {
      lastTime = 0;
      requestAnimationFrame(draw);
    }
  }, { threshold: 0.01 });
  observer.observe(heroSection);

  function draw(timestamp) {
    if (!active) return;
    if (!lastTime) lastTime = timestamp;
    const rawDt = timestamp - lastTime;
    const dt = Math.min(33, rawDt); // Clamp delta time to maximum of 33ms (30fps step) to prevent skips or jumps
    lastTime = timestamp;
    time += dt;

    // Smooth theme transition (interpolate between light and dark modes)
    const targetProgress = heroSection.classList.contains('hero--dark') ? 1 : 0;
    transitionProgress += (targetProgress - transitionProgress) * 0.12;

    ctx.clearRect(0, 0, width, height);

    // Compute theme colors
    const offR = Math.round(0 + transitionProgress * 255);
    const offG = Math.round(0 + transitionProgress * 255);
    const offB = Math.round(0 + transitionProgress * 255);
    const offA = 0.06 - transitionProgress * 0.02; // faint dots in background
    const offColor = `rgba(${offR}, ${offG}, ${offB}, ${offA})`;

    const onR = Math.round(0 + transitionProgress * 255);
    const onG = Math.round(0 + transitionProgress * 211);
    const onB = Math.round(0 + transitionProgress * 37);

    // Sine wave parameters (for default trail sweeping wave)
    const sweepSpeed = 0.002;
    const sweepWidth = 0.07;

    // Center rows vertically, adjusted down (+3) to center within visual content area (excluding top navbar)
    const startRow = Math.floor((rows - textHeight) / 2) + 3;
    
    // Marquee loop moving from left to right like a sign (slightly faster speed: 0.028)
    const marqueeRange = textWidth + cols;
    const scrollPos = Math.floor(time * 0.028) % marqueeRange;
    const colOffset = scrollPos - textWidth;

    const offRadius = dotSize / 2 * 0.8;
    const activeRadius = dotSize / 2 * 1.05;

    // 1. Calculate and store intensities (one single loop to prevent duplicate math computations)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;

        // Calculate default sweeping wave intensity
        const waveVal = Math.sin(c * sweepWidth + r * 0.03 - time * sweepSpeed);
        const defaultIntensity = Math.max(0, waveVal - 0.75) * 4.0;

        // Calculate text active state
        let isTextActive = false;
        const textRow = r - startRow;
        const textCol = c - colOffset;

        if (textRow >= 0 && textRow < textHeight && textCol >= 0 && textCol < textWidth) {
          isTextActive = textMatrix[textRow][textCol] === 1;
        }

        const textIntensity = isTextActive ? 1.0 : 0.0;
        intensities[idx] = (1 - transitionProgress) * defaultIntensity + transitionProgress * textIntensity;
      }
    }

    // 2. Draw off pixels in a single batch (90% of canvas drawn with exactly 1 call)
    ctx.beginPath();
    ctx.fillStyle = offColor;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (intensities[idx] <= 0.05) {
          const cx = c * cellSize + cellSize / 2;
          const cy = r * cellSize + cellSize / 2;
          ctx.moveTo(cx + offRadius, cy);
          ctx.arc(cx, cy, offRadius, 0, Math.PI * 2);
        }
      }
    }
    ctx.fill();

    // 3. Draw standard sweeping wave dots (fades out as transitionProgress goes to 1)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const intensity = intensities[idx];
        if (intensity > 0.05) {
          let isTextActive = false;
          const textRow = r - startRow;
          const textCol = c - colOffset;

          if (textRow >= 0 && textRow < textHeight && textCol >= 0 && textCol < textWidth) {
            isTextActive = textMatrix[textRow][textCol] === 1;
          }

          if (transitionProgress <= 0.05 || !isTextActive) {
            const alpha = intensity * (1 - transitionProgress);
            if (alpha > 0.05) {
              const cx = c * cellSize + cellSize / 2;
              const cy = r * cellSize + cellSize / 2;
              ctx.beginPath();
              ctx.arc(cx, cy, activeRadius, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(0, 0, 0, ${alpha * 0.8})`;
              ctx.fill();
            }
          }
        }
      }
    }

    // 4. Draw active "the" dots (fades in, transitions from black to white)
    if (transitionProgress > 0.05) {
      const rgbVal = Math.round(transitionProgress * 255);
      const colorStr = `rgba(${rgbVal}, ${rgbVal}, ${rgbVal}, `;
      
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const intensity = intensities[idx];
          if (intensity > 0.05) {
            const textRow = r - startRow;
            const textCol = c - colOffset;

            if (textRow >= 0 && textRow < textHeight && textCol >= 0 && textCol < textWidth) {
              const isTextActive = textMatrix[textRow][textCol] === 1;
              if (isTextActive) {
                const isThe = Math.floor(textCol / charWidth) < 3;
                if (isThe) {
                  const cx = c * cellSize + cellSize / 2;
                  const cy = r * cellSize + cellSize / 2;
                  ctx.beginPath();
                  ctx.arc(cx, cy, activeRadius, 0, Math.PI * 2);
                  ctx.fillStyle = `${colorStr}${intensity * 0.95})`;
                  ctx.fill();
                }
              }
            }
          }
        }
      }
    }

    // 5. Draw active "appaxlestudio." dots (fades in, transitions from black to yellow)
    if (transitionProgress > 0.05) {
      const colorStr = `rgba(${onR}, ${onG}, ${onB}, `;
      
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const intensity = intensities[idx];
          if (intensity > 0.05) {
            const textRow = r - startRow;
            const textCol = c - colOffset;

            if (textRow >= 0 && textRow < textHeight && textCol >= 0 && textCol < textWidth) {
              const isTextActive = textMatrix[textRow][textCol] === 1;
              if (isTextActive) {
                const isThe = Math.floor(textCol / charWidth) < 3;
                if (!isThe) {
                  const cx = c * cellSize + cellSize / 2;
                  const cy = r * cellSize + cellSize / 2;
                  ctx.beginPath();
                  ctx.arc(cx, cy, activeRadius, 0, Math.PI * 2);
                  ctx.fillStyle = `${colorStr}${intensity * 0.95})`;
                  ctx.fill();
                }
              }
            }
          }
        }
      }
    }

    requestAnimationFrame(draw);
  }
}

// ░░ PROCESS SECTION HOVER EXPAND (skiper53) ░░
const processSteps = document.querySelectorAll('.process-step');
if (processSteps.length > 0) {
  // Set first step as active by default
  processSteps[0].classList.add('active');
  
  processSteps.forEach(step => {
    // Hover listener for desktop
    step.addEventListener('mouseenter', () => {
      processSteps.forEach(s => s.classList.remove('active'));
      step.classList.add('active');
    });
    
    // Click listener for mobile/tablet touch devices
    step.addEventListener('click', () => {
      processSteps.forEach(s => s.classList.remove('active'));
      step.classList.add('active');
    });
  });
}

// ░░ VALUE CARDS TILT & SHINE EFFECT (ui.unlumen.com/components/tilt-card) ░░
const valueCards = document.querySelectorAll('.value-card');
valueCards.forEach(card => {
  // Dynamically inject the active layer containing identical card content for the yellow hover circular reveal
  if (!card.querySelector('.value-card-active-layer')) {
    const activeLayer = document.createElement('div');
    activeLayer.className = 'value-card-active-layer';
    activeLayer.innerHTML = card.innerHTML;
    card.appendChild(activeLayer);
  }

  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Set mouse coordinates for radial gradient background spotlight
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
    
    // Compute normalized coordinates (range: -0.5 to 0.5)
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    
    // Compute 3D rotation angles (rotationFactor = 11)
    const rotationFactor = 11;
    const rotateX = -py * rotationFactor;
    const rotateY = px * rotationFactor;
    
    // Instantly apply translation/rotation without transition lag on mousemove
    card.style.transition = 'border-color 0.3s ease, box-shadow 0.3s ease';
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
  });
  
  card.addEventListener('mouseleave', () => {
    // Restore smooth transition for card spring-back animation
    card.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1), border-color 0.3s ease, box-shadow 0.3s ease';
    card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  });
});


