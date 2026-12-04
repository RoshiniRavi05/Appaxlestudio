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

// ░░ CONTACT FORM SUBMIT & PAPER AIRPLANE TAKEOFF ░░
(function initContactTakeoff() {
  const form = document.getElementById('contact-form');
  const contactRight = document.getElementById('contact-right');
  const submitBtn = document.getElementById('cf-submit');
  const submitLabel = document.getElementById('cf-submit-label');
  const launchStage = document.getElementById('contact-launch-stage');
  const backBtn = document.getElementById('cf-back-btn');
  const resetBtn = document.getElementById('cf-reset-btn');

  if (!form || !contactRight || !submitBtn || !launchStage) return;

  const DEFAULT_BTN_LABEL = submitLabel ? submitLabel.textContent : 'Send Message →';
  let isLaunching = false;
  let stageTimers = [];

  function clearStageTimers() {
    stageTimers.forEach(id => clearTimeout(id));
    stageTimers = [];
  }

  function validateContactForm() {
    const nameEl = document.getElementById('cf-name');
    const emailEl = document.getElementById('cf-email');
    const serviceEl = document.getElementById('cf-service');
    const messageEl = document.getElementById('cf-message');

    const name = nameEl ? nameEl.value.trim() : '';
    const email = emailEl ? emailEl.value.trim() : '';
    const service = serviceEl ? serviceEl.value : '';
    const message = messageEl ? messageEl.value.trim() : '';
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    let firstInvalid = null;
    [
      { el: nameEl, ok: Boolean(name) },
      { el: emailEl, ok: Boolean(email && emailValid) },
      { el: serviceEl, ok: Boolean(service) },
      { el: messageEl, ok: Boolean(message) }
    ].forEach(({ el, ok }) => {
      if (el && !ok) {
        if (!firstInvalid) firstInvalid = el;
        el.style.borderColor = '#ef4444';
        setTimeout(() => { el.style.borderColor = ''; }, 1500);
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return false;
    }
    return true;
  }

  function resetLaunchStage(clearFields) {
    clearStageTimers();
    isLaunching = false;
    submitBtn.disabled = false;
    submitBtn.classList.remove('is-launching');
    if (submitLabel) submitLabel.textContent = DEFAULT_BTN_LABEL;

    contactRight.classList.remove('is-stage-active');
    launchStage.classList.remove('is-folding', 'is-flying', 'is-confirmed');
    launchStage.setAttribute('aria-hidden', 'true');

    if (clearFields) {
      form.reset();
    }
  }

  function runTakeoffAnimation() {
    clearStageTimers();
    isLaunching = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-launching');
    if (submitLabel) submitLabel.textContent = 'Preparing Takeoff...';

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      stageTimers.push(setTimeout(() => {
        contactRight.classList.add('is-stage-active');
        launchStage.setAttribute('aria-hidden', 'false');
        launchStage.classList.add('is-confirmed');
        isLaunching = false;
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-launching');
        if (submitLabel) submitLabel.textContent = DEFAULT_BTN_LABEL;
      }, 320));
      return;
    }

    // Stage 2 & 3: Paper note emerges & folds into 3D airplane
    stageTimers.push(setTimeout(() => {
      contactRight.classList.add('is-stage-active');
      launchStage.setAttribute('aria-hidden', 'false');
      launchStage.classList.remove('is-flying', 'is-confirmed');
      void launchStage.offsetWidth; // allow clean replay
      launchStage.classList.add('is-folding');
    }, 380));

    // Stage 4: Airplane takes off diagonally with yellow/violet motion trail
    stageTimers.push(setTimeout(() => {
      launchStage.classList.add('is-flying');
    }, 1820));

    // Stage 5: Final neo-brutalist confirmation card
    stageTimers.push(setTimeout(() => {
      launchStage.classList.remove('is-folding', 'is-flying');
      launchStage.classList.add('is-confirmed');
      isLaunching = false;
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-launching');
      if (submitLabel) submitLabel.textContent = DEFAULT_BTN_LABEL;
    }, 3320));
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (isLaunching) return;
    if (!validateContactForm()) return;

    // Frontend-only demo: future API/email integration can run here before/alongside takeoff
    runTakeoffAnimation();
  });

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      resetLaunchStage(false);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetLaunchStage(true);
      const nameEl = document.getElementById('cf-name');
      if (nameEl) nameEl.focus();
    });
  }
})();

// ░░ CONTACT POINTER HIGHLIGHT (Aceternity-inspired) ░░
(function initContactPointerHighlight() {
  const contactSection = document.getElementById('contact');
  const highlightEl = document.getElementById('contact-pointer-highlight');
  if (!contactSection || !highlightEl) return;

  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    highlightEl.classList.add('is-highlighted');
    return;
  }

  const pointerObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        highlightEl.classList.add('is-highlighted');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  pointerObserver.observe(contactSection);
})();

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

// ░░ CODE OF CONDUCT CARDS: SUBTLE 3D TILT & SPOTLIGHT ░░
(function initConductCards() {
  const cards = document.querySelectorAll('.values-section .value-card');
  if (!cards.length) return;

  const isPointerFine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isPointerFine || prefersReducedMotion) return;

  const MAX_TILT = 2; // degrees

  cards.forEach(card => {
    const isEditorial = card.classList.contains('value-card--editorial');
    let rafId = null;
    let latestEvent = null;

    function applyTiltAndSpotlight() {
      rafId = null;
      if (!latestEvent) return;

      const rect = card.getBoundingClientRect();
      const x = latestEvent.clientX - rect.left;
      const y = latestEvent.clientY - rect.top;

      // Update cursor-following spotlight within card bounds
      card.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
      card.style.setProperty('--spot-y', `${y.toFixed(1)}px`);

      // Subtle <= 2deg 3D perspective tilt
      const nx = ((x / rect.width) - 0.5) * 2;  // -1 to 1
      const ny = ((y / rect.height) - 0.5) * 2; // -1 to 1
      const rotateX = (-ny * MAX_TILT).toFixed(2);
      const rotateY = (nx * MAX_TILT).toFixed(2);
      const extraTilt = isEditorial ? ' rotate(-1.2deg)' : '';

      card.style.transition = 'border-color 0.25s ease, box-shadow 0.25s ease';
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)${extraTilt}`;
    }

    card.addEventListener('mousemove', e => {
      latestEvent = e;
      if (!rafId) {
        rafId = requestAnimationFrame(applyTiltAndSpotlight);
      }
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      latestEvent = null;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      card.style.transition = '';
      card.style.transform = '';
      card.style.removeProperty('--spot-x');
      card.style.removeProperty('--spot-y');
    });
  });
})();

// ░░ OUR SUPERPOWERS SECTION ANIMATION ░░
(function initSuperpowersSection() {
  const spSection = document.getElementById('superpowers-section') || document.querySelector('.services-section');
  if (!spSection) return;

  if ('IntersectionObserver' in window) {
    const spObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          spSection.classList.add('sp-animated');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.12
    });
    spObserver.observe(spSection);
  } else {
    spSection.classList.add('sp-animated');
  }
})();

// ░░ PORTFOLIO (SHIPPED) SECTION ANIMATIONS ░░
(function initPortfolioAnimations() {
  const portfolioHero = document.getElementById('portfolio-hero');
  const portfolioWorkSection = document.getElementById('portfolio-work-section');

  if (portfolioHero) {
    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            portfolioHero.classList.add('portfolio-animated');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.1
      });
      heroObserver.observe(portfolioHero);
    } else {
      portfolioHero.classList.add('portfolio-animated');
    }

    // Background response when "Smashed." is hovered or focused
    const smashedTrigger = document.getElementById('smashed-trigger');
    if (smashedTrigger) {
      smashedTrigger.addEventListener('mouseenter', () => {
        portfolioHero.classList.add('hero-smashed-active');
      });
      smashedTrigger.addEventListener('mouseleave', () => {
        portfolioHero.classList.remove('hero-smashed-active');
      });
      smashedTrigger.addEventListener('focus', () => {
        portfolioHero.classList.add('hero-smashed-active');
      });
      smashedTrigger.addEventListener('blur', () => {
        portfolioHero.classList.remove('hero-smashed-active');
      });
    }

    // Subtle pointer movement reaction on the halftone burst
    let ticking = false;
    portfolioHero.addEventListener('mousemove', e => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const rect = portfolioHero.getBoundingClientRect();
          const offsetX = (e.clientX - (rect.left + rect.width / 2)) * 0.035;
          const offsetY = (e.clientY - (rect.top + rect.height / 2)) * 0.035;
          portfolioHero.style.setProperty('--hero-px', `${offsetX.toFixed(1)}px`);
          portfolioHero.style.setProperty('--hero-py', `${offsetY.toFixed(1)}px`);
          ticking = false;
        });
        ticking = true;
      }
    });

    portfolioHero.addEventListener('mouseleave', () => {
      portfolioHero.style.setProperty('--hero-px', '0px');
      portfolioHero.style.setProperty('--hero-py', '0px');
    });
  }

  if (portfolioWorkSection) {
    if ('IntersectionObserver' in window) {
      const cardsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            portfolioWorkSection.classList.add('portfolio-cards-animated');
            observer.unobserve(entry.target);
          }
        });
      }, {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.12
      });
      cardsObserver.observe(portfolioWorkSection);
    } else {
      portfolioWorkSection.classList.add('portfolio-cards-animated');
    }
  }
})();

/*
 * From Uiverse.io by eslam-hany - https://uiverse.io/eslam-hany/nasty-zebra-54
 * MIT License, Copyright (c) eslam-hany (Eslam Hany)
 */
// ░░ CLIENTS HERO: "PARTNER" MATRIX TRANSFORMATION + UIVERSE CORNER EXPANSION ░░
(function initPartnerZebraMatrix() {
  const hero = document.getElementById('clients-hero');
  const canvas = document.getElementById('clients-partner-canvas');
  const partnerEl = document.getElementById('partner-zebra');
  if (!hero || !canvas || !partnerEl) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/*+=-:#';
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchLike =
    window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let cols = 0;
  let rows = 0;
  let cellW = 19;
  let cellH = 23;
  let cells = [];
  let rafId = null;
  let isInView = true;

  let isActive = false;
  let matrixMix = 0;
  let partnerBox = { cx: 0, cy: 0 };

  function randomChar() {
    return CHARSET[(Math.random() * CHARSET.length) | 0];
  }

  function updatePartnerMetrics() {
    const hRect = hero.getBoundingClientRect();
    const pRect = partnerEl.getBoundingClientRect();
    partnerBox = {
      cx: pRect.left - hRect.left + pRect.width / 2,
      cy: pRect.top - hRect.top + pRect.height / 2
    };
  }

  function buildGrid() {
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isSmall = width < 640;
    cellW = isSmall ? 26 : 19;
    cellH = isSmall ? 28 : 23;
    cols = Math.ceil(width / cellW) + 1;
    rows = Math.ceil(height / cellH) + 1;

    const total = cols * rows;
    cells = new Array(total);
    for (let i = 0; i < total; i++) {
      const col = i % cols;
      cells[i] = {
        ch: randomChar(),
        phase: Math.random() * Math.PI * 2,
        nextFlicker: Math.random() * 1600,
        fallSpeed: (col % 4 === 0 ? 11 : col % 2 === 0 ? 6 : 2.5) * (0.7 + Math.random() * 0.6),
        driftSpeed: (Math.random() - 0.5) * 3.2,
        depth: 0.4 + Math.random() * 0.6,
        ox: 0,
        oy: 0
      };
    }

    updatePartnerMetrics();
  }

  function drawFrame(now, isStatic) {
    ctx.clearRect(0, 0, width, height);

    const goalMix = isActive ? 1 : 0;
    matrixMix = isStatic ? goalMix : matrixMix + (goalMix - matrixMix) * 0.1;

    if (matrixMix <= 0.005 && !isActive) {
      matrixMix = 0;
      return false;
    }

    const fontSize = width < 640 ? 10 : 11;
    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const t = now * 0.001;
    const gatherRadius = width < 640 ? 160 : 230;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const cell = cells[idx];

        const rawY = isStatic ? r * cellH + cellH * 0.5 : (r * cellH + t * cell.fallSpeed) % (rows * cellH);
        const rawX = isStatic
          ? c * cellW + cellW * 0.5
          : ((c * cellW + t * cell.driftSpeed) % (cols * cellW) + cols * cellW) % (cols * cellW);

        // Shifting abstract wave clusters
        const wave =
          Math.sin(c * 0.2 + t * 0.75 + cell.phase * 0.2) * Math.cos(r * 0.22 - t * 0.6) +
          Math.sin((c + r) * 0.16 - t * 0.9) * 0.4;
        const cluster = Math.max(0, (wave + 0.5) * 0.52);

        // Stage 5: Subtle matrix character gathering near the "Partner" area
        const dx = partnerBox.cx - rawX;
        const dy = partnerBox.cy - rawY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        let gather = 0;
        let goalOx = 0;
        let goalOy = 0;

        if (dist < gatherRadius && dist > 10) {
          gather = Math.pow(1 - dist / gatherRadius, 1.4) * matrixMix;
          const pull = gather * 8;
          goalOx = (dx / dist) * pull;
          goalOy = (dy / dist) * pull;
        }

        cell.ox += (goalOx - cell.ox) * 0.12;
        cell.oy += (goalOy - cell.oy) * 0.12;

        if (!isStatic && now > cell.nextFlicker) {
          cell.nextFlicker = now + (gather > 0.2 ? 140 + Math.random() * 240 : 650 + Math.random() * 1900);
          if (cluster > 0.3 || gather > 0.15 || Math.random() < 0.2) {
            cell.ch = randomChar();
          }
        }

        const rawAlpha = (0.06 + cluster * 0.28 + gather * 0.34) * cell.depth * matrixMix;
        const alpha = Math.min(0.82, rawAlpha);
        if (alpha < 0.025) continue;

        ctx.fillStyle = `rgba(245, 197, 24, ${alpha.toFixed(3)})`;
        ctx.fillText(cell.ch, rawX + cell.ox, rawY + cell.oy);
      }
    }

    return true;
  }

  function loop(now) {
    if (!isInView) {
      rafId = null;
      return;
    }
    const keepRunning = drawFrame(now, false);
    if (keepRunning) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  }

  function startLoop() {
    if (prefersReducedMotion) {
      drawFrame(0, true);
      return;
    }
    if (!rafId && isInView) {
      rafId = requestAnimationFrame(loop);
    }
  }

  function setMatrixActive(next) {
    if (isActive === next) return;
    isActive = next;
    hero.classList.toggle('is-matrix-active', next);
    partnerEl.classList.toggle('is-revealed', next);
    updatePartnerMetrics();
    startLoop();
  }

  partnerEl.addEventListener('mouseenter', () => {
    if (!isTouchLike) setMatrixActive(true);
  });

  partnerEl.addEventListener('mouseleave', () => {
    if (!isTouchLike) setMatrixActive(false);
  });

  partnerEl.addEventListener('focus', () => {
    setMatrixActive(true);
  });

  partnerEl.addEventListener('blur', () => {
    setMatrixActive(false);
  });

  partnerEl.addEventListener('click', e => {
    if (!isTouchLike) return;
    e.stopPropagation();
    setMatrixActive(!isActive);
  });

  document.addEventListener('click', e => {
    if (isTouchLike && isActive && !partnerEl.contains(e.target)) {
      setMatrixActive(false);
    }
  });

  if ('IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        isInView = entry.isIntersecting;
        if (isInView && (isActive || matrixMix > 0.005)) {
          startLoop();
        } else if (!isInView && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
    }, { threshold: 0.05 });
    heroObserver.observe(hero);
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildGrid();
      if (isActive && prefersReducedMotion) drawFrame(0, true);
    }, 120);
  }, { passive: true });

  buildGrid();
})();




