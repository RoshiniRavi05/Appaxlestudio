'use strict';

// Pre-decode hero images ONLY on pages that actually render the hero stickers (index.html)
if (document.getElementById('sticker-wrap-right')) {
  const preloadHeroImages = ['hero-portrait-trans.png', 'hero-builder2-trans.png'];
  preloadHeroImages.forEach(src => {
    const img = new Image();
    img.src = src;
    if (img.decode) {
      img.decode().catch(err => console.warn('Hero image pre-decode warning:', err));
    }
  });
}

// Pre-decode interactive about stickers ONLY on pages that actually use them
if (document.querySelector('[data-sticker]')) {
  const preloadStickers = ['under-ctrl.png', 'think-outside.png', 'brain-tabs.png', 'spidey-sense.png', 'mission-passed.png', 'social-megaphone.png', 'fast-code.png', 'pure-gold.png', 'the-office.png'];
  preloadStickers.forEach(src => {
    const img = new Image();
    img.src = src;
    if (img.decode) {
      img.decode().catch(err => console.warn('Sticker pre-decode warning:', err));
    }
  });
}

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

// ░░ CONTACT FORM SUBMIT, BUNNY MASCOT & PAPER AIRPLANE TAKEOFF ░░
(function initContactTakeoff() {
  const contactSection = document.getElementById('contact');
  const form = document.getElementById('contact-form');
  const contactRight = document.getElementById('contact-right');
  const tiltRig = document.getElementById('contact-card-tilt-rig');
  const bunnyEl = document.getElementById('contact-bunny');
  const emailCard = document.getElementById('cd-email');
  const phoneCard = document.getElementById('cd-phone');
  const copyEmailBtn = document.getElementById('cf-copy-email');
  const submitBtn = document.getElementById('cf-submit');
  const submitLabel = document.getElementById('cf-submit-label');
  const errorBanner = document.getElementById('cf-error-banner');
  const errorMsgEl = document.getElementById('cf-error-msg');
  const retryBtn = document.getElementById('cf-retry-btn');
  const launchStage = document.getElementById('contact-launch-stage');
  const backBtn = document.getElementById('cf-back-btn');
  const resetBtn = document.getElementById('cf-reset-btn');

  if (!form || !contactRight || !submitBtn || !launchStage) return;

  const speechTextEl = document.getElementById('batman-speech-text');
  const DEFAULT_BTN_LABEL = submitLabel ? submitLabel.textContent : 'Send Message →';
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const BATMAN_LINES = {
    serious: 'Finally. Someone with good taste.',
    happy: 'Finally. Someone with good taste.',
    hover: 'I fight crime. They fight boring brands.',
    curious: 'A little chaos never hurt a good brand.',
    service: 'Good choice. Alfred would approve.',
    excited: 'Hit send. Even Gotham can wait.',
    proud: 'The signal is out. Expect reinforcements.',
    sad: 'Not even a Single GoodBye?'
  };

  let isLaunching = false;
  let hasSubmitted = false;
  let stageTimers = [];
  let stateTimer = null;
  let typingTimer = null;
  let blinkTimer = null;
  let clickSeqTimers = [];
  let isClickReacting = false;
  let lastTypeReactAt = 0;
  let hasEnteredOnce = false;
  let isBunnySad = false;
  let speechTypeTimer = null;
  let activeDialogueText = speechTextEl ? speechTextEl.textContent : '';
  let lastDialogueAt = 0;
  const DIALOGUE_COOLDOWN_MS = 1100;

  function clearStageTimers() {
    stageTimers.forEach(id => clearTimeout(id));
    stageTimers = [];
  }

  function setBatmanSpeech(text, { priority = false } = {}) {
    if (!speechTextEl || !text) return;
    if (activeDialogueText === text) return;

    const now = performance.now();
    if (!priority && now - lastDialogueAt < DIALOGUE_COOLDOWN_MS) return;

    activeDialogueText = text;
    lastDialogueAt = now;

    if (speechTypeTimer) {
      clearInterval(speechTypeTimer);
      speechTypeTimer = null;
    }

    if (prefersReducedMotion) {
      speechTextEl.textContent = text;
      return;
    }

    let idx = 0;
    speechTextEl.textContent = '';
    speechTypeTimer = setInterval(() => {
      idx++;
      speechTextEl.textContent = text.slice(0, idx);
      if (idx >= text.length) {
        clearInterval(speechTypeTimer);
        speechTypeTimer = null;
      }
    }, 24);
  }

  function setMascotState(state, customLine, { priority = true } = {}) {
    if (!bunnyEl) return;
    bunnyEl.setAttribute('data-state', state);
    if (customLine) {
      setBatmanSpeech(customLine, { priority });
    } else if (BATMAN_LINES[state]) {
      setBatmanSpeech(BATMAN_LINES[state], { priority });
    }
  }

  function scheduleBatmanBlink() {
    clearTimeout(blinkTimer);
    if (!bunnyEl || prefersReducedMotion) return;
    blinkTimer = setTimeout(() => {
      if (bunnyEl.classList.contains('is-entered') && !isClickReacting && !bunnyEl.classList.contains('is-winking')) {
        bunnyEl.classList.add('is-blinking');
        setTimeout(() => bunnyEl.classList.remove('is-blinking'), 155);
      }
      scheduleBatmanBlink();
    }, 3200 + Math.random() * 2600);
  }

  function triggerBatmanNod() {
    if (!bunnyEl || prefersReducedMotion) return;
    bunnyEl.classList.remove('is-nodding');
    void bunnyEl.offsetWidth;
    bunnyEl.classList.add('is-nodding');
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => bunnyEl.classList.remove('is-nodding'), 540);
  }

  function setBunnyGaze(x, y, tiltDeg = 0) {
    if (!bunnyEl) return;
    const cx = Math.max(-2.6, Math.min(2.6, x));
    const cy = Math.max(-2.2, Math.min(2.6, y));
    bunnyEl.style.setProperty('--look-x', `${cx.toFixed(2)}px`);
    bunnyEl.style.setProperty('--look-y', `${cy.toFixed(2)}px`);
    bunnyEl.style.setProperty('--head-tilt', `${tiltDeg.toFixed(2)}deg`);
  }

  function setBunnyIdle() {
    if (!bunnyEl || isClickReacting) return;
    bunnyEl.classList.remove('is-concerned', 'is-nodding', 'is-winking');
    bunnyEl.setAttribute('data-state', 'serious');
  }

  function triggerMascotWelcome() {
    if (!bunnyEl) return;
    clearTimeout(stateTimer);
    isBunnySad = false;
    bunnyEl.classList.add('is-entered');
    bunnyEl.classList.remove('is-concerned', 'is-nodding', 'is-winking');
    setBunnyGaze(0, 0, 0);
    setMascotState('happy');
    scheduleBatmanBlink();

    if (prefersReducedMotion) return;
    stateTimer = setTimeout(() => {
      if (!isBunnySad && !isLaunching && !isFormFocused && !isClickReacting) {
        setBunnyIdle();
      }
    }, 3400);
  }

  function triggerBunnyExcited() {
    if (!bunnyEl || isClickReacting) return;
    clearTimeout(stateTimer);
    isBunnySad = false;
    bunnyEl.classList.add('is-entered');
    bunnyEl.classList.remove('is-concerned', 'is-nodding');
    setMascotState('happy');

    if (prefersReducedMotion) return;
    stateTimer = setTimeout(() => {
      if (!isBunnySad && !isLaunching && !isFormFocused && !isClickReacting) {
        setBunnyIdle();
      }
    }, 2400);
  }

  function setBunnySad(sad) {
    if (!bunnyEl || isBunnySad === sad) return;
    isBunnySad = sad;
    clearTimeout(stateTimer);

    if (sad) {
      bunnyEl.classList.remove('is-concerned', 'is-nodding', 'is-winking');
      setBunnyGaze(0, 2.2, -4);
      setMascotState('sad');
    } else {
      setBunnyGaze(0, 0, 0);
      setMascotState('happy');
      if (!prefersReducedMotion) {
        stateTimer = setTimeout(() => {
          if (!isBunnySad && !isLaunching && !isFormFocused && !isClickReacting) {
            setBunnyIdle();
          }
        }, 2800);
      }
    }
  }

  function setBunnyConcerned(concerned) {
    if (!bunnyEl) return;
    clearTimeout(stateTimer);
    if (concerned) {
      setMascotState('serious', 'Check the fields. Even Batman needs details.');
    } else if (!isBunnySad && !isLaunching) {
      setBunnyIdle();
    }
  }

  function triggerBunnyCelebrate() {
    if (!bunnyEl) return;
    hasSubmitted = true;
    clearTimeout(stateTimer);
    isBunnySad = false;
    setBunnyGaze(0, -1, 0);
    bunnyEl.classList.remove('is-concerned', 'is-blinking');
    setMascotState('proud');
    triggerBatmanNod();
    if (!prefersReducedMotion) {
      setTimeout(() => {
        bunnyEl.classList.add('is-winking');
        setTimeout(() => bunnyEl.classList.remove('is-winking'), 360);
      }, 260);
    }
  }

  // Direct Click / Tap Reaction on Batman (Surprised -> Restrained Smile -> Playful Wink -> Resting)
  function triggerBatmanClickReaction() {
    if (!bunnyEl || isLaunching || isClickReacting) return;
    clickSeqTimers.forEach(clearTimeout);
    clickSeqTimers = [];

    if (prefersReducedMotion) {
      setMascotState('happy');
      return;
    }

    isClickReacting = true;
    clearTimeout(stateTimer);
    bunnyEl.classList.remove('is-blinking', 'is-winking');
    setMascotState('surprised');

    clickSeqTimers.push(setTimeout(() => {
      setMascotState('happy');
    }, 300));

    clickSeqTimers.push(setTimeout(() => {
      bunnyEl.classList.add('is-winking');
    }, 640));

    clickSeqTimers.push(setTimeout(() => {
      bunnyEl.classList.remove('is-winking');
    }, 1020));

    clickSeqTimers.push(setTimeout(() => {
      isClickReacting = false;
      if (!isBunnySad && !isLaunching && !isFormFocused) {
        setBunnyIdle();
      }
    }, 1450));
  }

  if (bunnyEl) {
    bunnyEl.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || isLaunching || isClickReacting) return;
      clearTimeout(stateTimer);
      isBunnySad = false;
      setMascotState('happy', BATMAN_LINES.hover, { priority: true });
    });
    bunnyEl.addEventListener('click', e => {
      e.stopPropagation();
      triggerBatmanClickReaction();
    });
    bunnyEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerBatmanClickReaction();
      }
    });
  }

  function hideErrorBanner() {
    if (errorBanner) errorBanner.hidden = true;
  }

  function showErrorBanner(msg) {
    if (!errorBanner || !errorMsgEl) return;
    errorMsgEl.textContent = msg;
    errorBanner.hidden = false;
  }

  // Viewport detection & scroll-up disappointment (or goodbye after submit) / scroll-back joy
  if (bunnyEl && contactSection) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      hasEnteredOnce = true;
      bunnyEl.classList.add('is-entered');
      setMascotState('happy');
    } else {
      const bunnyObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.18) {
            if (!hasEnteredOnce) {
              hasEnteredOnce = true;
              triggerMascotWelcome();
            } else if (isBunnySad) {
              setBunnySad(false);
            } else if (hasSubmitted && bunnyEl.getAttribute('data-state') === 'goodbye') {
              setBunnyIdle();
            }
          }
        });
      }, { threshold: [0, 0.18, 0.45] });
      bunnyObserver.observe(contactSection);

      let lastScrollY = window.scrollY;
      let scrollTicking = false;

      window.addEventListener('scroll', () => {
        if (scrollTicking) return;
        scrollTicking = true;
        requestAnimationFrame(() => {
          const currentY = window.scrollY;
          const scrollingUp = currentY < lastScrollY - 2;
          const scrollingDown = currentY > lastScrollY + 2;
          lastScrollY = currentY;
          scrollTicking = false;

          if (!hasEnteredOnce || isLaunching) return;

          const rect = contactSection.getBoundingClientRect();
          const vh = window.innerHeight || 800;

          // Scrolling away from contact section -> gradual sad expression (or wave goodbye if submitted)
          if (scrollingUp && rect.top > vh * 0.36 && rect.top < vh * 1.15) {
            setBunnySad(true);
          } else if (scrollingDown && isBunnySad && rect.top <= vh * 0.34 && rect.bottom > 120) {
            // Returning visitor -> instant happy bounce!
            setBunnySad(false);
          }
        });
      }, { passive: true });
    }
  }

  // Desktop Cursor-Following Eyes Inside Contact Section (Disabled on Touch)
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (bunnyEl && contactSection && isFinePointer && !prefersReducedMotion) {
    let eyeRaf = null;
    contactSection.addEventListener('mousemove', e => {
      if (isBunnySad || isLaunching || isFormFocused || eyeRaf) return;
      const mx = e.clientX;
      const my = e.clientY;
      eyeRaf = requestAnimationFrame(() => {
        eyeRaf = null;
        if (isBunnySad || isLaunching || isFormFocused) return;
        const rect = bunnyEl.getBoundingClientRect();
        if (!rect.width) return;
        const dx = mx - (rect.left + rect.width / 2);
        const dy = my - (rect.top + rect.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const gx = (dx / dist) * Math.min(2.4, dist / 95);
        const gy = (dy / dist) * Math.min(2.2, dist / 95);
        const tilt = Math.max(-5, Math.min(5, dx / 90));
        setBunnyGaze(gx, gy, tilt);
      });
    });
    contactSection.addEventListener('mouseleave', e => {
      if (isLaunching || !hasEnteredOnce || hasSubmitted) return;
      const rect = bunnyEl.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy) || 1;
      setBunnyGaze((dx / dist) * 2.4, (dy / dist) * 2.0, Math.max(-5, Math.min(5, dx / 90)));
      setBunnySad(true);
    });

    contactSection.addEventListener('mouseenter', () => {
      if (isBunnySad && !isLaunching) {
        setBunnySad(false);
      }
    });
  }

  // Hovering Submit Button -> Excited Anticipation ("Do it. Gotham can wait.")
  if (submitBtn && bunnyEl && isFinePointer) {
    submitBtn.addEventListener('mouseenter', () => {
      if (isLaunching || isBunnySad || isClickReacting) return;
      setBunnyGaze(0.5, 2.2, 2);
      setMascotState('excited');
    });
    submitBtn.addEventListener('mouseleave', () => {
      if (isLaunching || isBunnySad || isClickReacting) return;
      if (isFormFocused) {
        setMascotState('curious');
      } else {
        setBunnyIdle();
      }
    });
  }

  // Subtle curiosity on field focus + approving nod on typing
  const fieldLookMap = [
    { id: 'cf-name', x: -1.6, y: 2.2, tilt: -4.5 },
    { id: 'cf-email', x: 2.2, y: 2.0, tilt: 4 },
    { id: 'cf-service', x: 0.4, y: 2.4, tilt: 2 },
    { id: 'cf-message', x: 0, y: 2.6, tilt: -3.5 }
  ];

  fieldLookMap.forEach(({ id, x, y, tilt }) => {
    const field = document.getElementById(id);
    if (!field) return;

    field.addEventListener('focus', () => {
      if (isLaunching) return;
      if (isBunnySad) setBunnySad(false);
      if (id === 'cf-service') {
        setMascotState('curious', field.value ? BATMAN_LINES.service : BATMAN_LINES.curious, { priority: true });
      } else {
        setMascotState('curious', BATMAN_LINES.curious, { priority: true });
      }
      setBunnyGaze(x, y, tilt);
    });

    field.addEventListener('blur', () => {
      setTimeout(() => {
        if (!form.contains(document.activeElement) && !isBunnySad && !isLaunching && !isClickReacting) {
          setBunnyGaze(0, 0, 0);
          setBunnyIdle();
        }
      }, 40);
    });

    const onEngage = () => {
      hideErrorBanner();
      if (!bunnyEl || isLaunching || isBunnySad) return;
      if (id === 'cf-service' && field.value) {
        setMascotState('happy', BATMAN_LINES.service, { priority: true });
        triggerBatmanNod();
        return;
      }
      if (bunnyEl.getAttribute('data-state') !== 'curious') {
        setMascotState('curious', BATMAN_LINES.curious, { priority: false });
      }

      const now = performance.now();
      if (now - lastTypeReactAt > 1600) {
        lastTypeReactAt = now;
        triggerBatmanNod();
      }
    };

    field.addEventListener('input', onEngage);
    field.addEventListener('change', onEngage);
  });

  // --- Interactive Neo-Brutalist Form Card Tilt & Auto-Straighten on Focus ---
  const isCoarsePointer =
    window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches;
  let isFormFocused = false;
  let tiltRaf = null;
  let copyResetTimer = null;

  function resetCardTiltValues() {
    if (!tiltRig) return;
    tiltRig.classList.remove('is-tracking');
    tiltRig.style.setProperty('--tilt-rx', '0deg');
    tiltRig.style.setProperty('--tilt-ry', '0deg');
    tiltRig.style.setProperty('--tilt-rz', '-2.4deg');
    tiltRig.style.setProperty('--shadow-x', '12px');
    tiltRig.style.setProperty('--shadow-y', '12px');
  }

  if (tiltRig) {
    form.addEventListener('focusin', e => {
      if (e.target && e.target.matches('input, select, textarea')) {
        isFormFocused = true;
        tiltRig.classList.remove('is-tracking');
        tiltRig.classList.add('is-form-focused');
      }
    });

    form.addEventListener('focusout', () => {
      setTimeout(() => {
        const active = document.activeElement;
        const stillInField = Boolean(
          active && form.contains(active) && active.matches('input, select, textarea')
        );
        if (!stillInField) {
          isFormFocused = false;
          tiltRig.classList.remove('is-form-focused');
          if (!isLaunching) {
            resetCardTiltValues();
          }
        }
      }, 40);
    });

    if (!isCoarsePointer && !prefersReducedMotion) {
      tiltRig.addEventListener('mousemove', e => {
        if (
          isFormFocused ||
          isLaunching ||
          contactRight.classList.contains('is-stage-active') ||
          window.innerWidth <= 820
        ) {
          return;
        }
        const clientX = e.clientX;
        const clientY = e.clientY;
        if (tiltRaf) return;

        tiltRaf = requestAnimationFrame(() => {
          tiltRaf = null;
          if (isFormFocused || isLaunching || window.innerWidth <= 820) return;
          const rect = tiltRig.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          const nx = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
          const ny = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));

          const rx = (-ny * 3.0).toFixed(2);
          const ry = (nx * 3.2).toFixed(2);
          const rz = (-2.4 + nx * 0.6).toFixed(2);
          const sx = (12 - nx * 4).toFixed(1);
          const sy = (12 - ny * 4).toFixed(1);

          tiltRig.classList.add('is-tracking');
          tiltRig.style.setProperty('--tilt-rx', `${rx}deg`);
          tiltRig.style.setProperty('--tilt-ry', `${ry}deg`);
          tiltRig.style.setProperty('--tilt-rz', `${rz}deg`);
          tiltRig.style.setProperty('--shadow-x', `${sx}px`);
          tiltRig.style.setProperty('--shadow-y', `${sy}px`);
        });
      });

      tiltRig.addEventListener('mouseenter', () => {
        if (!isFormFocused && !isBunnySad && !isLaunching) {
          setBunnyGaze(0, 0, 0);
        }
      });

      tiltRig.addEventListener('mouseleave', () => {
        if (!isFormFocused && !isLaunching) {
          resetCardTiltValues();
        }
      });
    }
  }

  // --- Connect Stacked Contact Cards with Bunny Gaze + Copy Email ---
  [emailCard, phoneCard].forEach(card => {
    if (!card) return;
    const lookLeft = () => {
      if (isLaunching || isBunnySad || isFormFocused) return;
      setBunnyGaze(-4.6, 1.2, -7);
    };
    const returnGaze = () => {
      if (isLaunching || isBunnySad || isFormFocused) return;
      setBunnyGaze(0, 0, 0);
    };
    card.addEventListener('mouseenter', lookLeft);
    card.addEventListener('mouseleave', returnGaze);
    card.addEventListener('focusin', lookLeft);
    card.addEventListener('focusout', () => {
      setTimeout(() => {
        if (!card.contains(document.activeElement)) returnGaze();
      }, 40);
    });
  });

  if (copyEmailBtn) {
    const defaultCopyLabel = copyEmailBtn.textContent.trim();
    const emailAddress = copyEmailBtn.getAttribute('data-copy') || 'marketing@theappaxlestudio.online';

    const showCopiedFeedback = () => {
      clearTimeout(copyResetTimer);
      copyEmailBtn.textContent = 'STOLEN SUCCESSFULLY.';
      copyEmailBtn.classList.add('is-copied');
      if (!isLaunching && !isBunnySad) {
        triggerBunnyExcited();
      }
      copyResetTimer = setTimeout(() => {
        copyEmailBtn.textContent = defaultCopyLabel;
        copyEmailBtn.classList.remove('is-copied');
      }, 2200);
    };

    copyEmailBtn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(emailAddress).then(showCopiedFeedback).catch(() => {
          const temp = document.createElement('textarea');
          temp.value = emailAddress;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          try {
            document.execCommand('copy');
            showCopiedFeedback();
          } finally {
            document.body.removeChild(temp);
          }
        });
      } else {
        const temp = document.createElement('textarea');
        temp.value = emailAddress;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand('copy');
          showCopiedFeedback();
        } finally {
          document.body.removeChild(temp);
        }
      }
    });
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
    let errorMessage = 'Please complete all required fields to send your message.';

    if (!name) {
      errorMessage = 'Please enter your name before launching.';
    } else if (!email || !emailValid) {
      errorMessage = 'Please enter a valid work email address.';
    } else if (!service) {
      errorMessage = 'Please select what we are building.';
    } else if (!message) {
      errorMessage = 'Tell us your crazy idea before sending.';
    }

    [
      { el: nameEl, ok: Boolean(name) },
      { el: emailEl, ok: Boolean(email && emailValid) },
      { el: serviceEl, ok: Boolean(service) },
      { el: messageEl, ok: Boolean(message) }
    ].forEach(({ el, ok }) => {
      if (el && !ok) {
        if (!firstInvalid) firstInvalid = el;
        el.style.borderColor = '#ef4444';
        setTimeout(() => { el.style.borderColor = ''; }, 1800);
      }
    });

    if (firstInvalid) {
      showErrorBanner(errorMessage);
      setBunnyConcerned(true);
      firstInvalid.focus();
      return false;
    }

    hideErrorBanner();
    setBunnyConcerned(false);
    return true;
  }

  function resetLaunchStage(clearFields) {
    clearStageTimers();
    isLaunching = false;
    submitBtn.disabled = false;
    submitBtn.classList.remove('is-launching');
    if (submitLabel) submitLabel.textContent = DEFAULT_BTN_LABEL;

    contactRight.classList.remove('is-stage-active');
    if (tiltRig) {
      tiltRig.classList.remove('is-straightened', 'is-form-focused');
      isFormFocused = false;
      resetCardTiltValues();
    }
    launchStage.classList.remove('is-folding', 'is-flying', 'is-confirmed');
    launchStage.setAttribute('aria-hidden', 'true');
    hideErrorBanner();

    if (clearFields) {
      form.reset();
    }

    setBunnyGaze(0, 0, 0);
    triggerBunnyExcited();
  }

  function runTakeoffAnimation() {
    clearStageTimers();
    isLaunching = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-launching');
    if (submitLabel) submitLabel.textContent = 'Preparing Takeoff...';

    // Smoothly straighten tilted card before aeroplane launch
    if (tiltRig) {
      tiltRig.classList.remove('is-tracking');
      tiltRig.classList.add('is-straightened');
    }

    // Brief bunny celebration supporting the aeroplane finale
    triggerBunnyCelebrate();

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

    // Stage 2 & 3: Paper note emerges & folds into 3D airplane (after brief bunny hop)
    stageTimers.push(setTimeout(() => {
      contactRight.classList.add('is-stage-active');
      launchStage.setAttribute('aria-hidden', 'false');
      launchStage.classList.remove('is-flying', 'is-confirmed');
      void launchStage.offsetWidth; // allow clean replay
      launchStage.classList.add('is-folding');
    }, 780));

    // Stage 4: Airplane takes off diagonally with yellow/violet motion trail
    stageTimers.push(setTimeout(() => {
      launchStage.classList.add('is-flying');
    }, 1900));

    // Stage 5: Final neo-brutalist confirmation card
    stageTimers.push(setTimeout(() => {
      launchStage.classList.remove('is-folding', 'is-flying');
      launchStage.classList.add('is-confirmed');
      isLaunching = false;
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-launching');
      if (submitLabel) submitLabel.textContent = DEFAULT_BTN_LABEL;
    }, 3400));
  }

  function handleFormSubmit() {
    if (isLaunching) return;
    if (!validateContactForm()) return;

    // Frontend-only demo: future API/email integration can run here before/alongside takeoff
    runTakeoffAnimation();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    handleFormSubmit();
  });

  if (retryBtn) {
    retryBtn.addEventListener('click', handleFormSubmit);
  }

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

// ── INTERACTIVE EDITORIAL STUDIO DESK PORTFOLIO (#work on index.html) ──
(function initWorkStudioDesk() {
  const workSection = document.getElementById('work');
  const board = document.getElementById('work-desk-board');
  if (!workSection || !board) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const shells = [
    {
      shell: document.getElementById('desk-shell-arcopus'),
      card: document.getElementById('work-2'),
      dx: 0, dy: 0, rot: 0, vx: 0, vy: 0, vrot: 0, tx: 0, ty: 0, trot: 0
    },
    {
      shell: document.getElementById('desk-shell-hunnybee'),
      card: document.getElementById('work-3'),
      dx: 0, dy: 0, rot: 0, vx: 0, vy: 0, vrot: 0, tx: 0, ty: 0, trot: 0
    }
  ].filter(item => item.shell && item.card);

  const polaroidWrap = document.getElementById('desk-polaroid-wrap');
  const polaroidBtn = document.getElementById('desk-dog-polaroid');
  const dogCaptionEl = document.getElementById('desk-dog-caption-text');
  const eyesBtn = document.getElementById('desk-eyes-btn');
  const pupilLeft = document.getElementById('desk-pupil-left');
  const pupilRight = document.getElementById('desk-pupil-right');

  const DOG_DEFAULT_CAPTION = 'More projects cooking...';
  const DOG_BOOP_CAPTION = "Yes, you're interested! Here's a flower for your patience. (More projects uploading soon, we promise!)";

  let springRaf = null;
  let eyeRaf = null;
  let dogResetTimer = null;
  let blinkTimer = null;

  // Eye tracking state (~120ms smooth interpolation)
  let eyeTX = 0, eyeTY = 0, eyeX = 0, eyeY = 0;
  let isEyeTargetLocked = false;

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  // 1. Damped Spring Physics for Card Drag Release & Neighbor Reaction
  function stepCardSprings() {
    let active = false;
    const k = 0.14;
    const damp = 0.76;

    for (let i = 0; i < shells.length; i++) {
      const s = shells[i];
      s.vx = (s.vx + (s.tx - s.dx) * k) * damp;
      s.vy = (s.vy + (s.ty - s.dy) * k) * damp;
      s.vrot = (s.vrot + (s.trot - s.rot) * k) * damp;
      s.dx += s.vx;
      s.dy += s.vy;
      s.rot += s.vrot;

      if (Math.abs(s.tx - s.dx) < 0.05 && Math.abs(s.vx) < 0.05) { s.dx = s.tx; s.vx = 0; }
      if (Math.abs(s.ty - s.dy) < 0.05 && Math.abs(s.vy) < 0.05) { s.dy = s.ty; s.vy = 0; }
      if (Math.abs(s.trot - s.rot) < 0.02 && Math.abs(s.vrot) < 0.02) { s.rot = s.trot; s.vrot = 0; }

      s.shell.style.setProperty('--drag-x', `${s.dx.toFixed(2)}px`);
      s.shell.style.setProperty('--drag-y', `${s.dy.toFixed(2)}px`);
      s.shell.style.setProperty('--drag-rot', `${s.rot.toFixed(2)}deg`);

      if (s.vx !== 0 || s.vy !== 0 || s.vrot !== 0 || s.dx !== s.tx || s.dy !== s.ty) {
        active = true;
      }
    }

    if (active) {
      springRaf = requestAnimationFrame(stepCardSprings);
    } else {
      springRaf = null;
    }
  }

  function ensureSpringRaf() {
    if (!springRaf && !prefersReducedMotion) {
      springRaf = requestAnimationFrame(stepCardSprings);
    }
  }

  // 2. Eye Tracking Interpolation (~120ms) + Blinking + Wink
  function stepEyes() {
    eyeX += (eyeTX - eyeX) * 0.15;
    eyeY += (eyeTY - eyeY) * 0.15;
    if (Math.abs(eyeTX - eyeX) < 0.03) eyeX = eyeTX;
    if (Math.abs(eyeTY - eyeY) < 0.03) eyeY = eyeTY;

    const t = `translate(${eyeX.toFixed(2)} ${eyeY.toFixed(2)})`;
    if (pupilLeft) pupilLeft.setAttribute('transform', t);
    if (pupilRight) pupilRight.setAttribute('transform', t);

    if (eyeX !== eyeTX || eyeY !== eyeTY) {
      eyeRaf = requestAnimationFrame(stepEyes);
    } else {
      eyeRaf = null;
    }
  }

  function lookEyesAtClient(clientX, clientY) {
    if (!eyesBtn || prefersReducedMotion) return;
    const r = eyesBtn.getBoundingClientRect();
    if (!r.width) return;
    const dx = clientX - (r.left + r.width / 2);
    const dy = clientY - (r.top + r.height / 2);
    const angle = Math.atan2(dy, dx);
    const dist = Math.min(1, Math.hypot(dx, dy) / 220);
    eyeTX = Math.cos(angle) * 9.5 * dist;
    eyeTY = Math.sin(angle) * 11 * dist;
    if (!eyeRaf) eyeRaf = requestAnimationFrame(stepEyes);
  }

  function lookEyesAtElement(el) {
    if (!el || prefersReducedMotion) return;
    const r = el.getBoundingClientRect();
    lookEyesAtClient(r.left + r.width / 2, r.top + r.height / 2);
  }

  function resetEyes() {
    eyeTX = 0;
    eyeTY = 0;
    if (!eyeRaf && !prefersReducedMotion) eyeRaf = requestAnimationFrame(stepEyes);
  }

  function scheduleEyeBlink() {
    clearTimeout(blinkTimer);
    if (!eyesBtn || prefersReducedMotion) return;
    blinkTimer = setTimeout(() => {
      if (!eyesBtn.classList.contains('is-winking') && !eyesBtn.classList.contains('is-surprised')) {
        eyesBtn.classList.add('is-blinking');
        setTimeout(() => eyesBtn.classList.remove('is-blinking'), 165);
      }
      scheduleEyeBlink();
    }, 3200 + Math.random() * 2400);
  }
  scheduleEyeBlink();

  if (eyesBtn) {
    eyesBtn.addEventListener('click', () => {
      eyesBtn.classList.remove('is-blinking');
      eyesBtn.classList.add('is-winking');
      setTimeout(() => eyesBtn.classList.remove('is-winking'), 380);
    });
  }

  if (isFinePointer && !prefersReducedMotion) {
    workSection.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || isEyeTargetLocked) return;
      lookEyesAtClient(e.clientX, e.clientY);
    });
    workSection.addEventListener('pointerleave', () => {
      isEyeTargetLocked = false;
      resetEyes();
    });
  }

  // 3. Project Cards: Perspective Tilt, Controlled Drag (±36px), Neighbor Reaction & Clean Navigation
  shells.forEach((item, idx) => {
    const other = shells[idx === 0 ? 1 : 0];
    let dragging = false;
    let startX = 0, startY = 0;
    let movedDist = 0;
    let tiltRaf = null;

    function resetTilt() {
      item.card.classList.remove('is-tilting');
      item.card.style.setProperty('--tilt-rx', '0deg');
      item.card.style.setProperty('--tilt-ry', '0deg');
      item.card.style.setProperty('--sx', '10px');
      item.card.style.setProperty('--sy', '10px');
    }

    if (isFinePointer && !prefersReducedMotion) {
      item.card.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch') return;
        isEyeTargetLocked = true;
        lookEyesAtElement(item.card);
      });

      item.card.addEventListener('pointerleave', () => {
        isEyeTargetLocked = false;
        if (!dragging) resetTilt();
      });

      item.card.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch' || dragging || tiltRaf) return;
        const cx = e.clientX, cy = e.clientY;
        tiltRaf = requestAnimationFrame(() => {
          tiltRaf = null;
          if (dragging) return;
          const r = item.card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          const nx = clamp(((cx - r.left) / r.width) * 2 - 1, -1, 1);
          const ny = clamp(((cy - r.top) / r.height) * 2 - 1, -1, 1);
          item.card.classList.add('is-tilting');
          item.card.style.setProperty('--tilt-rx', `${(-ny * 4.2).toFixed(2)}deg`);
          item.card.style.setProperty('--tilt-ry', `${(nx * 4.5).toFixed(2)}deg`);
          item.card.style.setProperty('--sx', `${(14 - nx * 5).toFixed(1)}px`);
          item.card.style.setProperty('--sy', `${(16 - ny * 5).toFixed(1)}px`);
        });
      });
    }

    // Controlled Drag on Desktop (Touch preserves normal scrolling + reveals color on tap)
    item.card.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      if (e.pointerType === 'touch') {
        item.card.classList.add('is-color-revealed');
        return;
      }
      if (prefersReducedMotion) return;

      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      movedDist = 0;
      item.shell.classList.add('is-elevated');
      try { item.card.setPointerCapture(e.pointerId); } catch { }
    });

    item.card.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      movedDist = Math.max(movedDist, Math.hypot(dx, dy));

      if (movedDist > 7) {
        item.card.classList.add('is-dragging');
        const clampedX = clamp(dx * 0.62, -36, 36);
        const clampedY = clamp(dy * 0.62, -32, 32);
        item.tx = clampedX;
        item.ty = clampedY;
        item.trot = clamp(clampedX * 0.14, -5, 5);

        // Subtle physical reaction on neighboring card
        if (other) {
          other.tx = clamp(clampedX * 0.18, -7, 7);
          other.ty = clamp(clampedY * 0.14, -5, 5);
          other.trot = clamp(-clampedX * 0.04, -1.5, 1.5);
        }
        ensureSpringRaf();
      }
    });

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      item.card.classList.remove('is-dragging');
      item.shell.classList.remove('is-elevated');
      try { item.card.releasePointerCapture(e.pointerId); } catch { }

      item.tx = 0; item.ty = 0; item.trot = 0;
      if (other) { other.tx = 0; other.ty = 0; other.trot = 0; }
      resetTilt();
      ensureSpringRaf();

      // Distinguish normal click (< 8px) from drag gesture
      if (movedDist < 8) {
        const href = item.card.getAttribute('data-href');
        if (href) window.location.href = href;
      }
    }

    item.card.addEventListener('pointerup', endDrag);
    item.card.addEventListener('pointercancel', endDrag);

    item.card.addEventListener('click', e => {
      // Touch tap or reduced-motion click navigation
      if (e.pointerType === 'touch' || prefersReducedMotion) {
        const href = item.card.getAttribute('data-href');
        if (href) window.location.href = href;
      }
    });

    item.card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const href = item.card.getAttribute('data-href');
        if (href) window.location.href = href;
      }
    });
  });

  // 4. Dog Polaroid Interaction (Nose Boop Recoil + Flower Petals + Fixed-Height Caption Swap)
  function swapDogCaption(text) {
    if (!dogCaptionEl || dogCaptionEl.textContent === text) return;
    dogCaptionEl.classList.add('is-swapping');
    setTimeout(() => {
      dogCaptionEl.textContent = text;
      dogCaptionEl.classList.remove('is-swapping');
    }, 220);
  }

  if (polaroidBtn && polaroidWrap) {
    if (isFinePointer && !prefersReducedMotion) {
      polaroidBtn.addEventListener('pointerenter', () => {
        isEyeTargetLocked = true;
        lookEyesAtElement(polaroidBtn);
      });
      polaroidBtn.addEventListener('pointerleave', () => {
        isEyeTargetLocked = false;
      });
    }

    polaroidBtn.addEventListener('click', () => {
      polaroidBtn.classList.add('is-revealed');
      if (!prefersReducedMotion) {
        polaroidBtn.classList.remove('is-booped');
        void polaroidBtn.offsetWidth;
        polaroidBtn.classList.add('is-booped');
        setTimeout(() => polaroidBtn.classList.remove('is-booped'), 540);

        polaroidWrap.classList.remove('is-petals-active');
        void polaroidWrap.offsetWidth;
        polaroidWrap.classList.add('is-petals-active');
        setTimeout(() => polaroidWrap.classList.remove('is-petals-active'), 1150);

        if (eyesBtn) {
          lookEyesAtElement(polaroidBtn);
          eyesBtn.classList.add('is-surprised');
          setTimeout(() => eyesBtn.classList.remove('is-surprised'), 480);
        }
      }

      swapDogCaption(DOG_BOOP_CAPTION);
      clearTimeout(dogResetTimer);
      dogResetTimer = setTimeout(() => {
        swapDogCaption(DOG_DEFAULT_CAPTION);
        polaroidBtn.classList.remove('is-revealed');
      }, 4200);
    });
  }
})();

// ── CONTACT POINTER HIGHLIGHT (Aceternity-inspired) ──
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
    const rotateY = (dx * MAX_TILT).toFixed(2);

    card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03,1.03,1.03)`;

    // Move glow to follow the cursor
    if (glow) {
      const glowX = e.clientX - rect.left;
      const glowY = e.clientY - rect.top;
      glow.style.left = `${glowX}px`;
      glow.style.top = `${glowY}px`;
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

// ░░ OUR SUPERPOWERS SECTION — INTERACTIVE NEO-BRUTALIST SHOWCASE ░░
(function initSuperpowersSection() {
  const spSection = document.getElementById('superpowers-section') || document.querySelector('.services-section');
  if (!spSection) return;

  const scrambleTag = document.getElementById('sp-scramble-tag');
  const accordions = Array.from(spSection.querySelectorAll('.sp-accordion'));
  const cards = Array.from(spSection.querySelectorAll('.sp-card'));
  const bugsZone = document.getElementById('sp-bugs-zone');
  const bugButtons = bugsZone ? Array.from(bugsZone.querySelectorAll('.sp-bug')) : [];
  const bugToast = document.getElementById('sp-bug-toast');
  const cursorBadge = document.getElementById('sp-cursor-badge');
  const cursorLabel = document.getElementById('sp-cursor-label');
  const magneticCta = document.getElementById('svc-cta-btn');

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // 1. Text-scramble helper for "OUR SUPERPOWERS"
  function runTextScramble(el) {
    if (!el || prefersReducedMotion) return;
    const finalText = el.getAttribute('data-text') || el.textContent.trim();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/+';
    const totalFrames = 22;
    let frame = 0;

    function tick() {
      frame += 1;
      const revealCount = Math.floor((frame / totalFrames) * finalText.length);
      let out = '';
      for (let i = 0; i < finalText.length; i++) {
        if (finalText[i] === ' ') {
          out += ' ';
        } else if (i < revealCount) {
          out += finalText[i];
        } else {
          out += chars[(Math.random() * chars.length) | 0];
        }
      }
      el.textContent = out;
      if (frame < totalFrames) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = finalText;
      }
    }
    requestAnimationFrame(tick);
  }

  function triggerEntrance() {
    if (spSection.classList.contains('sp-animated')) return;
    spSection.classList.add('sp-animated');
    runTextScramble(scrambleTag);
    setTimeout(() => {
      spSection.classList.add('sp-settled');
    }, 780);
  }

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    triggerEntrance();
  } else {
    const spObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          triggerEntrance();
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0.14 });
    spObserver.observe(spSection);
  }

  // 2. Interactive Cartoon Bugs ("while crying over bugs")
  const bugMessages = [
    'Bug fixed. 99 more to go.',
    'It worked on localhost.',
    'Definitely not a feature.',
    'Developer happiness +1.'
  ];
  let bugMsgIdx = 0;
  let toastTimer = null;

  if (bugsZone) {
    bugsZone.addEventListener('click', e => {
      if (e.target.closest('.sp-bug')) return;
      bugsZone.classList.toggle('is-crawling');
    });

    bugButtons.forEach(bug => {
      bug.addEventListener('click', e => {
        e.stopPropagation();
        if (bug.classList.contains('is-squashed')) return;

        bug.classList.add('is-squashed');
        const msg = bugMessages[bugMsgIdx % bugMessages.length];
        bugMsgIdx += 1;

        if (bugToast) {
          clearTimeout(toastTimer);
          bugToast.textContent = msg;
          bugToast.classList.add('is-visible');
          toastTimer = setTimeout(() => {
            bugToast.classList.remove('is-visible');
          }, 2400);
        }

        setTimeout(() => {
          bug.classList.remove('is-squashed');
        }, 2600);
      });
    });
  }

  // 3. Stable Row-Level Hover Detection (With Boundary Hysteresis, 90ms Intent & 110ms Exit Tolerance)
  function resetCardTransforms(card) {
    card.classList.remove('is-tilting');
    card.style.setProperty('--sp-rx', '0deg');
    card.style.setProperty('--sp-ry', '0deg');
    card.style.setProperty('--sp-sx', '7px');
    card.style.setProperty('--sp-sy', '7px');
    card.style.setProperty('--demo-px', '0px');
    card.style.setProperty('--demo-py', '0px');
  }

  let currentActiveCard = null;
  let intentTimer = null;
  let exitTimer = null;
  let pendingCard = null;

  function setDesktopActiveCard(activeCard) {
    if (currentActiveCard === activeCard) return;
    currentActiveCard = activeCard || null;

    const activeRow = currentActiveCard ? currentActiveCard.closest('.sp-accordion') : null;
    accordions.forEach(row => {
      row.classList.toggle('has-active', row === activeRow);
    });
    cards.forEach(card => {
      const isCurrent = card === currentActiveCard;
      card.classList.toggle('is-active', isCurrent);
      if (!isCurrent) resetCardTransforms(card);
    });
    if (typeof onCardActivated === 'function') {
      onCardActivated(currentActiveCard);
    }
  }

  function scheduleActiveCard(nextCard, delayMs) {
    clearTimeout(exitTimer);
    if (nextCard === currentActiveCard) {
      clearTimeout(intentTimer);
      pendingCard = null;
      return;
    }
    if (nextCard === pendingCard) return;

    clearTimeout(intentTimer);
    pendingCard = nextCard;
    intentTimer = setTimeout(() => {
      pendingCard = null;
      setDesktopActiveCard(nextCard);
    }, delayMs);
  }

  function scheduleRowExit() {
    clearTimeout(intentTimer);
    pendingCard = null;
    clearTimeout(exitTimer);
    exitTimer = setTimeout(() => {
      setDesktopActiveCard(null);
    }, 110);
  }

  // Compute target card index from static row-level horizontal ratio with hysteresis buffer
  // Prevents expanding/contracting card borders from ever oscillating under a stationary cursor
  function resolveCardFromRowX(row, rowCards, clientX) {
    const rect = row.getBoundingClientRect();
    if (!rect.width || rowCards.length !== 3) return null;
    const u = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const activeIdx = rowCards.indexOf(currentActiveCard);

    if (activeIdx === 0) {
      // Card 0 spans ~0..54%; require crossing 56% to switch to Card 1, 79% to Card 2
      if (u < 0.56) return rowCards[0];
      return u < 0.79 ? rowCards[1] : rowCards[2];
    }
    if (activeIdx === 1) {
      // Card 1 spans ~23..77%; require crossing <21% for Card 0 or >79% for Card 2
      if (u < 0.21) return rowCards[0];
      if (u > 0.79) return rowCards[2];
      return rowCards[1];
    }
    if (activeIdx === 2) {
      // Card 2 spans ~46..100%; require crossing <44% to switch to Card 1, <21% to Card 0
      if (u > 0.44) return rowCards[2];
      return u < 0.21 ? rowCards[0] : rowCards[1];
    }

    // No active card in this row: equal static thirds
    if (u < 1 / 3) return rowCards[0];
    if (u < 2 / 3) return rowCards[1];
    return rowCards[2];
  }

  accordions.forEach(row => {
    const rowCards = Array.from(row.querySelectorAll('.sp-card'));
    if (!isFinePointer) return;

    row.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch' || window.innerWidth <= 980) return;
      clearTimeout(exitTimer);
      const target = resolveCardFromRowX(row, rowCards, e.clientX);
      if (target) scheduleActiveCard(target, 85);
    });

    row.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || window.innerWidth <= 980) return;
      clearTimeout(exitTimer);
      const target = resolveCardFromRowX(row, rowCards, e.clientX);
      if (target) {
        // First activation in a resting row or intentional switch between cards
        scheduleActiveCard(target, currentActiveCard ? 95 : 80);
      }
    });

    row.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch' || window.innerWidth <= 980) return;
      scheduleRowExit();
    });

    row.addEventListener('focusout', () => {
      setTimeout(() => {
        if (!row.contains(document.activeElement) && window.innerWidth > 980) {
          scheduleRowExit();
        }
      }, 40);
    });
  });

  cards.forEach(card => {
    let cardTiltRaf = null;

    if (isFinePointer) {
      card.addEventListener('focusin', () => {
        if (window.innerWidth > 980) {
          clearTimeout(intentTimer);
          clearTimeout(exitTimer);
          setDesktopActiveCard(card);
        }
      });

      if (!prefersReducedMotion) {
        card.addEventListener('pointermove', e => {
          if (e.pointerType === 'touch' || window.innerWidth <= 980) return;
          if (card !== currentActiveCard) return; // Only tilt the active expanded card
          const cx = e.clientX;
          const cy = e.clientY;
          if (cardTiltRaf) return;

          cardTiltRaf = requestAnimationFrame(() => {
            cardTiltRaf = null;
            if (window.innerWidth <= 980 || card !== currentActiveCard) return;
            const rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const nx = Math.max(-1, Math.min(1, ((cx - rect.left) / rect.width) * 2 - 1));
            const ny = Math.max(-1, Math.min(1, ((cy - rect.top) / rect.height) * 2 - 1));

            const rx = (-ny * 2.6).toFixed(2);
            const ry = (nx * 2.8).toFixed(2);
            const sx = (7 - nx * 4).toFixed(1);
            const sy = (7 - ny * 4).toFixed(1);
            const dpx = (nx * 6).toFixed(1);
            const dpy = (ny * 5).toFixed(1);

            card.classList.add('is-tilting');
            card.style.setProperty('--sp-rx', `${rx}deg`);
            card.style.setProperty('--sp-ry', `${ry}deg`);
            card.style.setProperty('--sp-sx', `${sx}px`);
            card.style.setProperty('--sp-sy', `${sy}px`);
            card.style.setProperty('--demo-px', `${dpx}px`);
            card.style.setProperty('--demo-py', `${dpy}px`);
          });
        });
      }

      card.addEventListener('pointerleave', () => {
        resetCardTransforms(card);
      });
    }

    // Mobile & Tablet Tap-to-Expand (does not hijack CTA link or internal demo control clicks)
    card.addEventListener('click', e => {
      if (e.target.closest('a, button, .sp-demo-stage--interactive')) return;
      if (window.innerWidth > 980 && isFinePointer) return;

      const nextExpanded = !card.classList.contains('is-expanded');
      cards.forEach(c => c.classList.remove('is-expanded'));
      if (nextExpanded) {
        card.classList.add('is-expanded');
        onCardActivated(card);
      } else {
        onCardActivated(null);
      }
    });
  });

  // ── 3B. INTERACTIVE ROW-2 MINIATURE PRODUCT DEMOS (Isolated From Card Hover State) ──
  const phoneDevice = document.getElementById('sp-phone-device');
  const phoneAppView = document.getElementById('sp-phone-appview');
  const phoneAppTitle = document.getElementById('sp-appview-title');
  const phoneAppBody = document.getElementById('sp-appview-body');
  const phoneBackBtn = document.getElementById('sp-phone-back');
  const phoneBuildBtn = document.getElementById('sp-phone-build-btn');
  const phoneCompileStep = document.getElementById('sp-compile-step');
  const phoneCompileBar = document.getElementById('sp-compile-bar');
  const phoneBatFill = document.getElementById('sp-phone-battery-fill');
  const phoneBatPct = document.getElementById('sp-phone-battery-pct');

  const MINI_APPS = {
    camera: {
      title: 'Camera',
      html: '<div class="sp-mini-cam"><span class="sp-mini-cam-dot"></span></div>'
    },
    messages: {
      title: 'Messages',
      html: '<span class="sp-mini-bubble sp-mini-bubble--in">Ship it today?</span><span class="sp-mini-bubble sp-mini-bubble--out">Already live.</span>'
    },
    gallery: {
      title: 'Gallery',
      html: '<div class="sp-mini-gallery"><span></span><span></span><span></span><span></span></div>'
    },
    music: {
      title: 'Music',
      html: '<div class="sp-mini-eq"><i></i><i></i><i></i><i></i></div>'
    },
    settings: {
      title: 'Settings',
      html: '<div class="sp-mini-row"><span>Dark Mode</span><span class="sp-mini-toggle"></span></div><div class="sp-mini-row"><span>Zero Lag</span><span class="sp-mini-toggle"></span></div>'
    },
    notes: {
      title: 'Notes',
      html: '<div class="sp-mini-row"><span>✓ Smooth 60fps</span></div><div class="sp-mini-row"><span>✓ Battery happy</span></div>'
    }
  };

  let phoneCompileTimers = [];
  let isPhoneCompiling = false;

  function clearPhoneCompile() {
    phoneCompileTimers.forEach(clearTimeout);
    phoneCompileTimers = [];
    isPhoneCompiling = false;
  }

  function closePhoneApp() {
    if (!phoneDevice) return;
    phoneDevice.classList.remove('has-open-app');
    if (phoneAppView) phoneAppView.setAttribute('aria-hidden', 'true');
  }

  function openPhoneApp(appKey) {
    if (!phoneDevice || !MINI_APPS[appKey]) return;
    clearPhoneCompile();
    phoneDevice.classList.remove('is-compiling');
    if (phoneAppTitle) phoneAppTitle.textContent = MINI_APPS[appKey].title;
    if (phoneAppBody) phoneAppBody.innerHTML = MINI_APPS[appKey].html;
    phoneDevice.classList.add('has-open-app');
    if (phoneAppView) phoneAppView.setAttribute('aria-hidden', 'false');
  }

  function runPhoneBuild() {
    if (!phoneDevice || isPhoneCompiling) return;
    closePhoneApp();
    isPhoneCompiling = true;
    phoneDevice.classList.add('is-compiling');
    if (phoneBatFill) phoneBatFill.style.width = '28%';
    if (phoneBatPct) phoneBatPct.textContent = '28%';
    if (phoneBuildBtn) phoneBuildBtn.textContent = 'COMPILING...';
    if (phoneCompileStep) phoneCompileStep.textContent = 'COMPILING...';
    if (phoneCompileBar) phoneCompileBar.style.width = '34%';

    phoneCompileTimers.push(setTimeout(() => {
      if (phoneBuildBtn) phoneBuildBtn.textContent = 'OPTIMIZING...';
      if (phoneCompileStep) phoneCompileStep.textContent = 'OPTIMIZING...';
      if (phoneCompileBar) phoneCompileBar.style.width = '78%';
      if (phoneBatFill) phoneBatFill.style.width = '76%';
      if (phoneBatPct) phoneBatPct.textContent = '76%';
    }, 280));

    phoneCompileTimers.push(setTimeout(() => {
      if (phoneCompileStep) phoneCompileStep.textContent = 'BUILD SUCCESSFUL';
      if (phoneCompileBar) phoneCompileBar.style.width = '100%';
      if (phoneBatFill) phoneBatFill.style.width = '100%';
      if (phoneBatPct) phoneBatPct.textContent = '100%';
    }, 580));

    phoneCompileTimers.push(setTimeout(() => {
      phoneDevice.classList.remove('is-compiling');
      if (phoneBuildBtn) phoneBuildBtn.textContent = 'BATTERY APPROVED';
      isPhoneCompiling = false;
    }, 920));
  }

  if (phoneDevice) {
    phoneDevice.querySelectorAll('.sp-app-tile').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        pauseAutoplayTemporarily('svc-mobile');
        openPhoneApp(btn.getAttribute('data-app'));
      });
    });
    if (phoneBackBtn) {
      phoneBackBtn.addEventListener('click', e => {
        e.stopPropagation();
        pauseAutoplayTemporarily('svc-mobile');
        closePhoneApp();
      });
    }
    if (phoneBuildBtn) {
      phoneBuildBtn.addEventListener('click', e => {
        e.stopPropagation();
        pauseAutoplayTemporarily('svc-mobile');
        runPhoneBuild();
      });
    }
  }

  // Card 05: Responsive Browser Demo
  const browserDemo = document.getElementById('sp-browser-demo');
  const browserStatus = document.getElementById('sp-browser-status');
  const browserLoader = document.getElementById('sp-browser-loader-bar');
  const deviceBtns = browserDemo ? Array.from(browserDemo.querySelectorAll('.sp-dev-btn')) : [];

  function setBrowserDevice(dev) {
    if (!browserDemo) return;
    browserDemo.setAttribute('data-device', dev);
    deviceBtns.forEach(b => b.classList.toggle('is-selected', b.getAttribute('data-device') === dev));
    if (browserStatus) {
      browserStatus.textContent = dev === 'mobile' ? 'Mobile ready.' : (dev === 'tablet' ? 'Tablet smooth.' : 'Desktop live.');
    }
    if (browserLoader) {
      browserLoader.style.transition = 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)';
      browserLoader.style.transform = dev === 'desktop' ? 'scaleX(1)' : (dev === 'tablet' ? 'scaleX(0.74)' : 'scaleX(0.48)');
    }
  }

  deviceBtns.forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      pauseAutoplayTemporarily('svc-web');
      setBrowserDevice(btn.getAttribute('data-device'));
    });
  });

  // Card 06: Interactive 3-Stage UI/UX Design Workspace
  const uxWorkspace = document.getElementById('sp-ux-workspace');
  const uxCursor = document.getElementById('sp-ux-cursor');
  const uxTabs = uxWorkspace ? Array.from(uxWorkspace.querySelectorAll('.sp-ux-tab')) : [];

  function moveUxCursor(x, y, visible) {
    if (!uxCursor || prefersReducedMotion) return;
    uxCursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    uxCursor.classList.toggle('is-visible', Boolean(visible));
  }

  function setUxStage(stage, animateCursor) {
    if (!uxWorkspace) return;
    uxWorkspace.setAttribute('data-stage', stage);
    uxTabs.forEach(t => t.classList.toggle('is-selected', t.getAttribute('data-stage') === stage));
    if (animateCursor && !prefersReducedMotion) {
      const coords = stage === 'prototype' ? [132, 68] : (stage === 'final' ? [48, 86] : [96, 46]);
      moveUxCursor(coords[0], coords[1], true);
      setTimeout(() => moveUxCursor(coords[0], coords[1], false), 620);
    }
  }

  uxTabs.forEach(tab => {
    tab.addEventListener('click', e => {
      e.stopPropagation();
      pauseAutoplayTemporarily('svc-cta');
      setUxStage(tab.getAttribute('data-stage'), true);
    });
  });

  // ── Self-Running Autoplay Sequencer for Row-2 Cards (04, 05, 06) ──
  const ROW2_IDS = ['svc-mobile', 'svc-web', 'svc-cta'];
  const autoplayState = {
    'svc-mobile': { timer: null, resumeTimer: null, step: 0, running: false },
    'svc-web': { timer: null, resumeTimer: null, step: 0, running: false },
    'svc-cta': { timer: null, resumeTimer: null, step: 0, running: false }
  };
  let activeRow2Id = null;
  let sectionInViewport = true;

  function stopAutoplay(cardId) {
    const st = autoplayState[cardId];
    if (!st) return;
    clearTimeout(st.timer);
    clearTimeout(st.resumeTimer);
    st.timer = null;
    st.resumeTimer = null;
    st.running = false;
    if (cardId === 'svc-mobile') clearPhoneCompile();
  }

  function stopAllRow2Autoplay() {
    ROW2_IDS.forEach(stopAutoplay);
  }

  function scheduleNextStep(cardId, delayMs, fn) {
    const st = autoplayState[cardId];
    if (!st) return;
    clearTimeout(st.timer);
    st.timer = setTimeout(() => {
      if (!st.running || activeRow2Id !== cardId || !sectionInViewport || prefersReducedMotion) return;
      fn();
    }, delayMs);
  }

  function tickMobileDemo() {
    const st = autoplayState['svc-mobile'];
    if (!st.running || !phoneDevice) return;
    const step = st.step % 4;
    st.step++;

    if (step === 0) {
      openPhoneApp('messages');
      scheduleNextStep('svc-mobile', 1150, tickMobileDemo);
    } else if (step === 1) {
      openPhoneApp('music');
      scheduleNextStep('svc-mobile', 1150, tickMobileDemo);
    } else if (step === 2) {
      runPhoneBuild();
      scheduleNextStep('svc-mobile', 1550, tickMobileDemo);
    } else {
      closePhoneApp();
      if (phoneBuildBtn) phoneBuildBtn.textContent = 'BUILD APP';
      scheduleNextStep('svc-mobile', 950, tickMobileDemo);
    }
  }

  function tickWebDemo() {
    const st = autoplayState['svc-web'];
    if (!st.running || !browserDemo) return;
    const devices = ['desktop', 'tablet', 'mobile'];
    const dev = devices[st.step % devices.length];
    const isFirstFrame = st.step === 0;
    st.step++;
    setBrowserDevice(dev);
    scheduleNextStep('svc-web', isFirstFrame ? 750 : 1150, tickWebDemo);
  }

  function tickUxDemo() {
    const st = autoplayState['svc-cta'];
    if (!st.running || !uxWorkspace) return;
    const stages = ['wireframe', 'prototype', 'final'];
    const stage = stages[st.step % stages.length];
    st.step++;
    setUxStage(stage, st.step > 1);
    const delay = stage === 'wireframe' ? 950 : (stage === 'prototype' ? 1150 : 1500);
    scheduleNextStep('svc-cta', delay, tickUxDemo);
  }

  function startAutoplay(cardId, resetStep = true) {
    if (prefersReducedMotion || !sectionInViewport || !autoplayState[cardId]) return;
    stopAllRow2Autoplay();
    const st = autoplayState[cardId];
    if (resetStep) st.step = 0;
    st.running = true;

    if (cardId === 'svc-mobile') tickMobileDemo();
    else if (cardId === 'svc-web') tickWebDemo();
    else if (cardId === 'svc-cta') tickUxDemo();
  }

  function pauseAutoplayTemporarily(cardId) {
    const st = autoplayState[cardId];
    if (!st) return;
    clearTimeout(st.timer);
    clearTimeout(st.resumeTimer);
    st.timer = null;
    st.running = false;
    if (prefersReducedMotion) return;
    st.resumeTimer = setTimeout(() => {
      if (activeRow2Id === cardId && sectionInViewport) {
        startAutoplay(cardId, false);
      }
    }, 3200);
  }

  function onCardActivated(card) {
    const nextId = card && ROW2_IDS.includes(card.id) ? card.id : null;
    if (nextId === activeRow2Id && nextId && autoplayState[nextId].running) return;
    stopAllRow2Autoplay();
    activeRow2Id = nextId;
    if (activeRow2Id) {
      startAutoplay(activeRow2Id, true);
    }
  }

  // Pause autoplay when Superpowers section scrolls outside the viewport
  if ('IntersectionObserver' in window && spSection) {
    const spViewportIO = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        sectionInViewport = entry.isIntersecting;
        if (!sectionInViewport) {
          stopAllRow2Autoplay();
        } else if (activeRow2Id) {
          startAutoplay(activeRow2Id, false);
        }
      });
    }, { threshold: 0.05 });
    spViewportIO.observe(spSection);
  }

  // ── 3C. THE APPAXLE DM TYPEWRITER (Card 06 Button Only — Isolated From Card Hover) ──
  const dmBackdrop = document.getElementById('dm-modal-backdrop');
  const dmModal = document.getElementById('dm-modal');
  const dmCloseBtn = document.getElementById('dm-close-btn');
  const twCarriage = document.getElementById('tw-carriage');
  const twRollerBar = document.getElementById('tw-roller-bar');
  const twPaper = document.getElementById('tw-paper');
  const twKeyboard = document.getElementById('tw-keyboard');
  const twSoundBtn = document.getElementById('tw-sound-btn');
  const twSoundLabel = document.getElementById('tw-sound-label');
  const twSignature = document.getElementById('tw-signature');
  const twStampHead = document.getElementById('tw-stamp-head');
  const twProcIndicator = document.getElementById('tw-proc-indicator');
  const twEnvelopeStage = document.getElementById('tw-envelope-stage');

  const dmForm = document.getElementById('dm-form');
  const dmName = document.getElementById('dm-name');
  const dmEmail = document.getElementById('dm-email');
  const dmServiceInput = document.getElementById('dm-service-input');
  const dmMessage = document.getElementById('dm-message');
  const dmHoneypot = document.getElementById('dm-website');
  const dmChips = dmForm ? Array.from(dmForm.querySelectorAll('.tw-service-label')) : [];
  const dmErrorBanner = document.getElementById('dm-error-banner');
  const dmErrorText = document.getElementById('dm-error-text');
  const dmMailtoFallback = document.getElementById('dm-mailto-fallback');
  const dmSubmitBtn = document.getElementById('dm-submit-btn');
  const dmSubmitLabel = document.getElementById('dm-submit-label');
  const dmSuccessView = document.getElementById('dm-success-view');
  const dmBackBtn = document.getElementById('dm-back-btn');

  if (magneticCta && dmBackdrop && dmModal) {
    let dmOpen = false;
    let dmSubmitting = false;
    let soundEnabled = true;
    let userMutedSound = false;
    let audioCtx = null;
    let masterBus = null;
    let noiseBuffer = null;
    let rollerPos = 0;
    let lastFocusedField = dmName;
    let lastMsgLineCount = 1;
    const keyFlashTimers = new Map();

    function syncSoundToggleUI() {
      if (!twSoundBtn) return;
      twSoundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
      if (twSoundLabel) twSoundLabel.textContent = soundEnabled ? 'SOUND: ON' : 'SOUND: OFF';
    }

    // Authentic Mechanical Typewriter Web Audio Engine (Compressor-protected, high-impact, zero latency)
    function getAudioCtx() {
      if (!soundEnabled) return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) {
        audioCtx = new AC();
        // Master bus with dynamics compressor so sounds are loud & crisp without clipping
        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -10;
        comp.knee.value = 12;
        comp.ratio.value = 6;
        comp.attack.value = 0.002;
        comp.release.value = 0.08;
        const outGain = audioCtx.createGain();
        outGain.gain.value = 1.35;
        comp.connect(outGain);
        outGain.connect(audioCtx.destination);
        masterBus = comp;

        // Pre-bake 0.3s white noise buffer for zero-GC mechanical bursts
        const len = Math.floor(audioCtx.sampleRate * 0.3);
        noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    // Regular character: crisp metallic typebar strike + platen thump with pitch/gain variation
    function playKeySound() {
      const ac = getAudioCtx();
      if (!ac || !masterBus || !noiseBuffer) return;
      const now = ac.currentTime;
      const pitchJitter = 0.92 + Math.random() * 0.16;
      const gainJitter = 0.88 + Math.random() * 0.24;

      // Layer 1: Sharp metallic key strike burst
      const noise = ac.createBufferSource();
      noise.buffer = noiseBuffer;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2650 * pitchJitter, now);
      bp.Q.value = 1.8;
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.42 * gainJitter, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(masterBus);
      noise.start(now);
      noise.stop(now + 0.026);

      // Layer 2: Solid platen impact thump
      const osc = ac.createOscillator();
      const oGain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(190 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.032);
      oGain.gain.setValueAtTime(0.32 * gainJitter, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      osc.connect(oGain);
      oGain.connect(masterBus);
      osc.start(now);
      osc.stop(now + 0.04);
    }

    // Spacebar: slightly deeper, broader mechanical escapement click
    function playSpaceSound() {
      const ac = getAudioCtx();
      if (!ac || !masterBus || !noiseBuffer) return;
      const now = ac.currentTime;
      const jitter = 0.95 + Math.random() * 0.1;

      const noise = ac.createBufferSource();
      noise.buffer = noiseBuffer;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1150 * jitter, now);
      bp.Q.value = 1.2;
      const nGain = ac.createGain();
      nGain.gain.setValueAtTime(0.36, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.034);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(masterBus);
      noise.start(now);
      noise.stop(now + 0.038);

      const osc = ac.createOscillator();
      const oGain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.048);
      oGain.gain.setValueAtTime(0.42, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.052);
      osc.connect(oGain);
      oGain.connect(masterBus);
      osc.start(now);
      osc.stop(now + 0.056);
    }

    // Backspace: short mechanical reverse ratchet click
    function playBackspaceSound() {
      const ac = getAudioCtx();
      if (!ac || !masterBus || !noiseBuffer) return;
      const now = ac.currentTime;
      [0, 0.016].forEach((offset, idx) => {
        const noise = ac.createBufferSource();
        noise.buffer = noiseBuffer;
        const hp = ac.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(idx === 0 ? 1950 : 1420, now + offset);
        hp.Q.value = 2.4;
        const g = ac.createGain();
        g.gain.setValueAtTime(idx === 0 ? 0.28 : 0.22, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.016);
        noise.connect(hp);
        hp.connect(g);
        g.connect(masterBus);
        noise.start(now + offset);
        noise.stop(now + offset + 0.02);
      });
    }

    // Classic vintage metallic typewriter margin bell
    function playBellSound() {
      const ac = getAudioCtx();
      if (!ac || !masterBus) return;
      const now = ac.currentTime;
      const partials = [
        { freq: 2340, gain: 0.24, dur: 0.52 },
        { freq: 4720, gain: 0.12, dur: 0.34 },
        { freq: 6990, gain: 0.06, dur: 0.18 }
      ];
      partials.forEach(p => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(p.freq, now);
        g.gain.setValueAtTime(p.gain, now);
        g.gain.exponentialRampToValueAtTime(0.0008, now + p.dur);
        osc.connect(g);
        g.connect(masterBus);
        osc.start(now);
        osc.stop(now + p.dur + 0.02);
      });
    }

    // Enter / Carriage return: mechanical lever zip + platen clunk
    function playCarriageReturnSound(withBell) {
      const ac = getAudioCtx();
      if (!ac || !masterBus || !noiseBuffer) return;
      const now = ac.currentTime;

      // Zip slide noise
      const zip = ac.createBufferSource();
      zip.buffer = noiseBuffer;
      const bp = ac.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1650, now);
      bp.frequency.exponentialRampToValueAtTime(620, now + 0.14);
      bp.Q.value = 1.6;
      const zGain = ac.createGain();
      zGain.gain.setValueAtTime(0.001, now);
      zGain.gain.linearRampToValueAtTime(0.28, now + 0.025);
      zGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      zip.connect(bp);
      bp.connect(zGain);
      zGain.connect(masterBus);
      zip.start(now);
      zip.stop(now + 0.16);

      // End-stop platen clunk
      const clunk = ac.createOscillator();
      const cGain = ac.createGain();
      clunk.type = 'triangle';
      clunk.frequency.setValueAtTime(150, now + 0.11);
      clunk.frequency.exponentialRampToValueAtTime(48, now + 0.17);
      cGain.gain.setValueAtTime(0.38, now + 0.11);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      clunk.connect(cGain);
      cGain.connect(masterBus);
      clunk.start(now + 0.11);
      clunk.stop(now + 0.19);

      if (withBell) playBellSound();
    }

    function playStampSound() {
      const ac = getAudioCtx();
      if (!ac || !masterBus) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(44, now + 0.065);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain);
      gain.connect(masterBus);
      osc.start(now);
      osc.stop(now + 0.08);
    }

    function playSoundForKey(key) {
      if (key === ' ') playSpaceSound();
      else if (key === 'Backspace') playBackspaceSound();
      else if (key === 'Enter') playCarriageReturnSound(false);
      else if (key && key.length === 1) playKeySound();
    }

    if (twSoundBtn) {
      twSoundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        userMutedSound = !soundEnabled;
        syncSoundToggleUI();
        if (soundEnabled) playKeySound();
      });
    }

    function advanceRoller(stepPx) {
      if (!twRollerBar || prefersReducedMotion) return;
      rollerPos += stepPx;
      twRollerBar.style.backgroundPosition = `0px ${rollerPos}px`;
    }

    function nudgePaperInk() {
      if (!twPaper || prefersReducedMotion) return;
      twPaper.classList.remove('is-ink-pulse');
      void twPaper.offsetWidth;
      twPaper.classList.add('is-ink-pulse');
      if (dmMessage && document.activeElement === dmMessage) {
        dmMessage.classList.add('is-strike');
        setTimeout(() => dmMessage.classList.remove('is-strike'), 65);
      }
    }

    // Estimate visual wrapped lines & current column in the message textarea
    function measureMessageCarriage() {
      if (!dmMessage) return { lines: 1, colRatio: 0 };
      const val = dmMessage.value || '';
      const caret = dmMessage.selectionStart ?? val.length;
      const beforeCaret = val.slice(0, caret);
      const innerW = Math.max(180, dmMessage.clientWidth - 16);
      const charsPerLine = Math.max(22, Math.floor(innerW / 8.1));

      const rawLines = val.split('\n');
      let totalLines = 0;
      rawLines.forEach(line => {
        totalLines += Math.max(1, Math.ceil(Math.max(1, line.length) / charsPerLine));
      });

      const currentParagraph = beforeCaret.split('\n').pop() || '';
      const colInWrappedLine = currentParagraph.length % charsPerLine;
      const colRatio = Math.min(1, colInWrappedLine / charsPerLine);
      return { lines: totalLines, colRatio };
    }

    function updateMessageCarriage(triggerReturnOnWrap) {
      if (!dmMessage || prefersReducedMotion) return;
      const { lines, colRatio } = measureMessageCarriage();

      // Subtle vertical paper advance through roller as lines grow (clamped safely to keep layout intact)
      if (twPaper) {
        const extraLines = Math.max(0, lines - 1);
        const shiftPx = -Math.min(14, 4 + extraLines * 2.5);
        twPaper.style.setProperty('--paper-shift', `${shiftPx.toFixed(1)}px`);
      }

      if (triggerReturnOnWrap && lines > lastMsgLineCount) {
        // Reached end of line -> classic bell + mechanical carriage return snap
        carriageReturnAnim(true);
      } else if (twCarriage) {
        twCarriage.classList.remove('is-returning');
        const cx = -(colRatio * 10);
        twCarriage.style.setProperty('--carriage-x', `${cx.toFixed(1)}px`);
      }
      lastMsgLineCount = lines;
    }

    function carriageReturnAnim(isEndOfLineWrap = false) {
      if (isEndOfLineWrap) {
        playBellSound();
      }
      advanceRoller(12);
      if (!twCarriage || prefersReducedMotion) return;
      twCarriage.classList.add('is-returning');
      twCarriage.style.setProperty('--carriage-x', '0px');
      setTimeout(() => {
        twCarriage.classList.remove('is-returning');
      }, 240);
    }

    function flashVirtualKey(keyChar) {
      if (!twKeyboard || prefersReducedMotion) return;
      const norm = keyChar.length === 1 ? keyChar.toLowerCase() : keyChar;
      const keyBtn = twKeyboard.querySelector(`.tw-key[data-key="${CSS.escape(norm)}"]`);
      if (!keyBtn) return;
      keyBtn.classList.add('is-pressed');
      if (keyFlashTimers.has(keyBtn)) clearTimeout(keyFlashTimers.get(keyBtn));
      keyFlashTimers.set(
        keyBtn,
        setTimeout(() => {
          keyBtn.classList.remove('is-pressed');
          keyFlashTimers.delete(keyBtn);
        }, 95)
      );
    }

    function showDmError(msg, showMailto) {
      if (!dmErrorBanner || !dmErrorText) return;
      dmErrorText.textContent = msg;
      dmErrorBanner.hidden = false;
      if (dmMailtoFallback) {
        if (showMailto) {
          const subj = encodeURIComponent(`Project Inquiry: ${dmServiceInput ? dmServiceInput.value || 'General' : 'General'}`);
          const body = encodeURIComponent(
            `Dear Appaxle,\n\nMy name is ${dmName ? dmName.value.trim() : ''}.\nReach me at: ${dmEmail ? dmEmail.value.trim() : ''}\nService: ${dmServiceInput ? dmServiceInput.value : ''}\n\n${dmMessage ? dmMessage.value.trim() : ''}`
          );
          dmMailtoFallback.href = `mailto:marketing@theappaxlestudio.online?subject=${subj}&body=${body}`;
          dmMailtoFallback.hidden = false;
        } else {
          dmMailtoFallback.hidden = true;
        }
      }
    }

    function hideDmError() {
      if (dmErrorBanner) dmErrorBanner.hidden = true;
      [dmName, dmEmail, dmMessage].forEach(el => el && el.classList.remove('is-invalid'));
    }

    function computeModalOrigin() {
      if (window.innerWidth <= 640) {
        dmModal.style.setProperty('--dm-ox', '0px');
        dmModal.style.setProperty('--dm-oy', '100%');
        return;
      }
      const btnRect = magneticCta.getBoundingClientRect();
      const ox = (btnRect.left + btnRect.width / 2) - window.innerWidth / 2;
      const oy = (btnRect.top + btnRect.height / 2) - window.innerHeight / 2;
      dmModal.style.setProperty('--dm-ox', `${ox.toFixed(1)}px`);
      dmModal.style.setProperty('--dm-oy', `${oy.toFixed(1)}px`);
    }

    function openDmModal() {
      if (dmOpen) return;
      dmOpen = true;
      if (!userMutedSound) {
        soundEnabled = true;
      }
      syncSoundToggleUI();
      // Unlock Web Audio cleanly inside the user click gesture
      getAudioCtx();
      lastMsgLineCount = measureMessageCarriage().lines;
      computeModalOrigin();
      dmBackdrop.classList.add('is-open');
      dmBackdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      advanceRoller(14);
      setTimeout(() => {
        if (dmName && twPaper && !twPaper.hidden) dmName.focus();
      }, 150);
    }

    function closeDmModal() {
      if (!dmOpen) return;
      dmOpen = false;
      computeModalOrigin();
      dmBackdrop.classList.remove('is-open');
      dmBackdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      magneticCta.focus();
    }

    magneticCta.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      openDmModal();
    });

    if (dmCloseBtn) dmCloseBtn.addEventListener('click', closeDmModal);
    if (dmBackBtn) {
      dmBackBtn.addEventListener('click', () => {
        closeDmModal();
        if (dmForm && twPaper && dmSuccessView) {
          dmForm.reset();
          lastMsgLineCount = 1;
          if (twCarriage) twCarriage.style.setProperty('--carriage-x', '0px');
          if (dmServiceInput) dmServiceInput.value = '';
          dmChips.forEach(c => {
            c.classList.remove('is-selected');
            c.setAttribute('aria-checked', 'false');
          });
          if (twSignature) twSignature.textContent = 'A future legend';
          twPaper.classList.remove('is-folding');
          twPaper.hidden = false;
          dmSuccessView.hidden = true;
          if (twEnvelopeStage) twEnvelopeStage.classList.remove('is-flying');
          if (twProcIndicator) {
            twProcIndicator.textContent = 'READY';
            twProcIndicator.classList.remove('is-busy');
          }
        }
      });
    }

    dmBackdrop.addEventListener('click', e => {
      if (e.target === dmBackdrop) closeDmModal();
    });

    // Track active field + subtle roller shift & mechanical carriage sync
    [dmName, dmEmail, dmMessage].forEach((field, idx) => {
      if (!field) return;
      field.addEventListener('focus', () => {
        lastFocusedField = field;
        advanceRoller(6);
        if (field === dmMessage) {
          updateMessageCarriage(false);
        } else if (twPaper) {
          twPaper.style.setProperty('--paper-shift', `${-idx * 2}px`);
          if (twCarriage) twCarriage.style.setProperty('--carriage-x', '0px');
        }
      });
      field.addEventListener('input', () => {
        hideDmError();
        nudgePaperInk();
        if (field === dmMessage) {
          updateMessageCarriage(true);
        } else if (field === dmName && twSignature) {
          const val = dmName.value.trim();
          twSignature.textContent = val || 'A future legend';
          twSignature.classList.remove('is-writing');
          void twSignature.offsetWidth;
          twSignature.classList.add('is-writing');
        }
      });
    });

    // Synchronize physical keyboard presses with illustrated keys, ink impact & authentic sound
    document.addEventListener('keydown', e => {
      if (!dmOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDmModal();
        return;
      }

      if (e.key === 'Tab') {
        const focusables = Array.from(
          dmModal.querySelectorAll('button:not([disabled]):not([hidden]), input:not([type="hidden"]):not([tabindex="-1"]), textarea, a[href]:not([hidden])')
        ).filter(el => el.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        flashVirtualKey(e.key);
        if (e.key === 'Enter' && document.activeElement === dmMessage) {
          playCarriageReturnSound(true);
          carriageReturnAnim(false);
        } else {
          playSoundForKey(e.key);
        }
      }
    });

    // Clicking an illustrated typewriter key inserts into the active editable field
    if (twKeyboard) {
      twKeyboard.addEventListener('click', e => {
        const keyBtn = e.target.closest('.tw-key');
        if (!keyBtn) return;
        const k = keyBtn.getAttribute('data-key');
        const target = lastFocusedField || dmName;
        if (!target || k === null) return;

        flashVirtualKey(k);
        target.focus();
        const start = target.selectionStart ?? target.value.length;
        const end = target.selectionEnd ?? target.value.length;

        if (k === 'Backspace') {
          if (start !== end) {
            target.value = target.value.slice(0, start) + target.value.slice(end);
            target.setSelectionRange(start, start);
          } else if (start > 0) {
            target.value = target.value.slice(0, start - 1) + target.value.slice(end);
            target.setSelectionRange(start - 1, start - 1);
          }
          playBackspaceSound();
        } else if (k === 'Enter') {
          if (target === dmMessage) {
            target.value = target.value.slice(0, start) + '\n' + target.value.slice(end);
            target.setSelectionRange(start + 1, start + 1);
            playCarriageReturnSound(true);
            carriageReturnAnim(false);
          } else if (target === dmName && dmEmail) {
            playKeySound();
            dmEmail.focus();
          } else if (target === dmEmail && dmMessage) {
            playKeySound();
            dmMessage.focus();
          }
        } else {
          target.value = target.value.slice(0, start) + k + target.value.slice(end);
          target.setSelectionRange(start + k.length, start + k.length);
          playSoundForKey(k);
        }

        target.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    // Mechanical Stamp Multi-Selection for Services (visitors can choose multiple)
    dmChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const willSelect = !chip.classList.contains('is-selected');
        chip.classList.toggle('is-selected', willSelect);
        chip.setAttribute('aria-checked', willSelect ? 'true' : 'false');

        const selectedServices = dmChips
          .filter(c => c.classList.contains('is-selected'))
          .map(c => c.getAttribute('data-service') || '')
          .filter(Boolean);
        if (dmServiceInput) dmServiceInput.value = selectedServices.join(', ');

        if (willSelect) {
          playStampSound();
          if (twStampHead && !prefersReducedMotion) {
            const left = chip.offsetLeft + chip.offsetWidth / 2 - 12;
            const top = chip.offsetTop - 8;
            twStampHead.style.transform = `translate3d(${left}px, ${top - 14}px, 0)`;
            twStampHead.classList.add('is-stamping');
            requestAnimationFrame(() => {
              twStampHead.style.transform = `translate3d(${left}px, ${top}px, 0)`;
            });
            setTimeout(() => twStampHead.classList.remove('is-stamping'), 240);
          }
          chip.classList.remove('is-impact');
          void chip.offsetWidth;
          chip.classList.add('is-impact');
        } else {
          playBackspaceSound();
        }
        hideDmError();
      });
    });

    // Real Submission Handler (Envelope takeoff & confirmation slip strictly gated on real 2xx response)
    if (dmForm) {
      dmForm.addEventListener('submit', async e => {
        e.preventDefault();
        if (dmSubmitting) return;
        if (dmHoneypot && dmHoneypot.value.trim() !== '') return;

        hideDmError();
        const name = dmName ? dmName.value.trim() : '';
        const email = dmEmail ? dmEmail.value.trim() : '';
        const service = dmServiceInput ? dmServiceInput.value.trim() : '';
        const message = dmMessage ? dmMessage.value.trim() : '';
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!name) {
          if (dmName) { dmName.classList.add('is-invalid'); dmName.focus(); }
          showDmError('Please sign your name at the top of the letter.', false);
          return;
        }
        if (!email || !emailValid) {
          if (dmEmail) { dmEmail.classList.add('is-invalid'); dmEmail.focus(); }
          showDmError('Please enter a valid email address so we can write back.', false);
          return;
        }
        if (!service) {
          showDmError('Stamp at least one service option on the letter.', false);
          return;
        }
        if (!message) {
          if (dmMessage) { dmMessage.classList.add('is-invalid'); dmMessage.focus(); }
          showDmError('Tell us what you are plotting before sending.', false);
          return;
        }

        dmSubmitting = true;
        if (dmSubmitBtn) dmSubmitBtn.disabled = true;
        if (dmSubmitLabel) dmSubmitLabel.textContent = 'TRANSMITTING...';
        if (twProcIndicator) {
          twProcIndicator.textContent = 'PROCESSING...';
          twProcIndicator.classList.add('is-busy');
        }

        const endpoint = dmForm.getAttribute('data-endpoint') || '/api/contact';
        try {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name, email, service, message })
          });

          if (!res.ok) throw new Error(`HTTP ${res.status}`);

          // Confirmed 2xx backend response -> Roller -> Fold -> Envelope Takeoff -> Confirmation Slip
          advanceRoller(24);
          playBellSound();
          if (twPaper) twPaper.classList.add('is-folding');
          setTimeout(() => {
            if (twEnvelopeStage) twEnvelopeStage.classList.add('is-flying');
          }, 340);
          setTimeout(() => {
            if (twPaper) twPaper.hidden = true;
            if (dmSuccessView) dmSuccessView.hidden = false;
            if (twProcIndicator) {
              twProcIndicator.textContent = 'DELIVERED';
              twProcIndicator.classList.remove('is-busy');
            }
          }, 1350);
        } catch (err) {
          if (twProcIndicator) {
            twProcIndicator.textContent = 'DELIVERY FAILED';
            twProcIndicator.classList.remove('is-busy');
          }
          showDmError(
            'No live POST /api/contact backend is connected yet — your letter is safely preserved.',
            true
          );
        } finally {
          dmSubmitting = false;
          if (dmSubmitBtn) dmSubmitBtn.disabled = false;
          if (dmSubmitLabel) dmSubmitLabel.textContent = 'SEND THE CHAOS.';
        }
      });
    }
  }

  // 4. Subtle Halftone Dot-Grid Spotlight + Contextual Cursor Badge (Desktop Only)
  if (isFinePointer && !prefersReducedMotion) {
    let dotRaf = null;
    let cursorRaf = null;
    let targetX = -120;
    let targetY = -120;
    let curX = -120;
    let curY = -120;
    let cursorActive = false;

    function animateCursorBadge() {
      if (!cursorBadge || !cursorActive) {
        cursorRaf = null;
        return;
      }
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      cursorBadge.style.transform = `translate3d(${(curX + 14).toFixed(1)}px, ${(curY - 18).toFixed(1)}px, 0) scale(1)`;
      cursorRaf = requestAnimationFrame(animateCursorBadge);
    }

    function showCursorBadge(label, isDark) {
      if (!cursorBadge || !cursorLabel || window.innerWidth <= 980) return;
      cursorLabel.textContent = label;
      cursorBadge.classList.toggle('is-dark', Boolean(isDark));
      cursorBadge.classList.add('is-visible');
      if (!cursorActive) {
        cursorActive = true;
        curX = targetX;
        curY = targetY;
        if (!cursorRaf) cursorRaf = requestAnimationFrame(animateCursorBadge);
      }
    }

    function hideCursorBadge() {
      if (!cursorBadge) return;
      cursorActive = false;
      cursorBadge.classList.remove('is-visible');
    }

    spSection.addEventListener('mousemove', e => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!dotRaf) {
        dotRaf = requestAnimationFrame(() => {
          dotRaf = null;
          const rect = spSection.getBoundingClientRect();
          const mx = `${(targetX - rect.left).toFixed(1)}px`;
          const my = `${(targetY - rect.top).toFixed(1)}px`;
          spSection.style.setProperty('--sp-mx', mx);
          spSection.style.setProperty('--sp-my', my);
        });
      }

      const ctaHit = e.target.closest('#svc-cta-btn');
      const cardHit = e.target.closest('.sp-card');
      if (ctaHit) {
        showCursorBadge('SAY HI', false);
      } else if (cardHit && cardHit.dataset.cursor) {
        showCursorBadge(cardHit.dataset.cursor, cardHit.classList.contains('sp-card--light'));
      } else {
        hideCursorBadge();
      }
    });

    spSection.addEventListener('mouseleave', () => {
      hideCursorBadge();
    });

    // 5. Magnetic Hover Effect on "Slide In DMs" CTA
    if (magneticCta) {
      let magRaf = null;
      magneticCta.addEventListener('mousemove', e => {
        const cx = e.clientX;
        const cy = e.clientY;
        if (magRaf) return;
        magRaf = requestAnimationFrame(() => {
          magRaf = null;
          const rect = magneticCta.getBoundingClientRect();
          const dx = ((cx - (rect.left + rect.width / 2)) / (rect.width / 2)) * 6;
          const dy = ((cy - (rect.top + rect.height / 2)) / (rect.height / 2)) * 4;
          magneticCta.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
      });

      magneticCta.addEventListener('mouseleave', () => {
        magneticCta.style.transform = '';
      });
    }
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

// ░░ SHIPPED BENTO PORTFOLIO GALLERY (work.html) ░░
(function initBentoPortfolio() {
  const section = document.getElementById('portfolio-work-section');
  const grid = document.getElementById('bento-grid');
  if (!section || !grid || !section.classList.contains('bento-portfolio')) return;

  const cards = Array.from(grid.querySelectorAll('.bento-card'));
  const cursor = document.getElementById('bento-cursor');
  const modal = document.getElementById('bento-modal');
  const modalCode = document.getElementById('bento-modal-code');
  const modalMeta = document.getElementById('bento-modal-meta');
  const modalTitle = document.getElementById('bento-modal-title');
  const modalDesc = document.getElementById('bento-modal-desc');
  const modalNote = document.getElementById('bento-modal-note');
  const modalScope = document.getElementById('bento-modal-scope');
  const modalGallery = document.getElementById('bento-modal-gallery');
  const modalCloseBtn = document.getElementById('bento-modal-close');
  const lightbox = document.getElementById('bento-lightbox');
  const lightboxImg = document.getElementById('bento-lightbox-img');
  const lightboxCaption = document.getElementById('bento-lightbox-caption');
  const lightboxCloseBtn = document.getElementById('bento-lightbox-close');

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const projects = [
    {
      code: '01 / ARCOPUS',
      title: 'Arcopus — Custom Clothing Brand',
      meta: ['E-commerce', 'Fashion', '2025'],
      desc: 'A responsive fashion e-commerce website combining bold editorial layouts, intuitive product discovery and a distinctive streetwear identity.',
      note: '',
      enlargeable: true,
      images: [
        {
          src: 'arcopus-storefront.jpg',
          alt: 'Arc Opus e-commerce storefront and product catalogue',
          caption: 'E-commerce storefront.'
        },
        {
          src: 'arcopus-editorial.jpg',
          alt: 'Arc Opus editorial journal and fashion storytelling page',
          caption: 'Editorial brand experience.'
        }
      ]
    },
    {
      code: '02 / HUNNYBEE',
      title: 'Hunnybee — Adellaide',
      meta: ['Creative Content', 'Social Media', '2025'],
      desc: 'Playful social media campaign art direction and scroll-stopping food creatives built to give every cookie drop unmistakable brand personality.',
      note: 'Gallery thumbnail uses an illustrative studio packaging visual. Authentic client campaign creatives are shown below.',
      images: [
        { src: 'hunnybee-preview.png', alt: 'Hunnybee Adellaide cookie campaign primary creative' },
        { src: 'hunnybee-preview-hover.png', alt: 'Hunnybee Adellaide alternate social media creative' }
      ]
    },
    {
      code: '03 / DWARAGAA SAI DIAGNOSTICS',
      title: 'Dwaragaa Sai Diagnostics.',
      meta: ['Social Media Management', 'Creative Posters', 'Video Editing'],
      desc: '',
      note: '',
      enlargeable: true,
      galleryVariant: 'square',
      images: [
        {
          src: 'dwaragaa-poster.jpg',
          alt: 'Dwaragaa Sai Diagnostics creative poster — Add 5 Colors, 5 Ways to Nourish Your Body',
          caption: 'Creative Posters.',
          imgClass: 'bento-modal-shot-img--poster'
        },
        {
          src: 'dwaragaa-editing.jpg',
          alt: 'Dwaragaa Sai Diagnostics video editing workspace in DaVinci Resolve',
          caption: 'Video Editing.',
          imgClass: 'bento-modal-shot-img--editing'
        }
      ]
    }
  ];

  // 1. One-shot Scroll Entrance Animation (< 1s total)
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    section.classList.add('bento-entered');
  } else {
    const enterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          section.classList.add('bento-entered');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    enterObserver.observe(section);
  }

  // 2. Desktop Subtle Grid Morphing, Image Parallax & Custom Circular Cursor
  let cursorVisible = false;
  let curRaf = null;
  let tx = -120;
  let ty = -120;
  let cx = -120;
  let cy = -120;

  function tickCursor() {
    if (!cursor || !cursorVisible) {
      curRaf = null;
      return;
    }
    cx += (tx - cx) * 0.22;
    cy += (ty - cy) * 0.22;
    cursor.style.transform = `translate3d(${(cx - 39).toFixed(1)}px, ${(cy - 39).toFixed(1)}px, 0) scale(1)`;
    curRaf = requestAnimationFrame(tickCursor);
  }

  function showCursor() {
    if (!cursor || !isFinePointer || window.innerWidth <= 860 || (modal && !modal.hidden)) return;
    cursor.classList.add('is-visible');
    if (!cursorVisible) {
      cursorVisible = true;
      cx = tx;
      cy = ty;
      if (!curRaf) curRaf = requestAnimationFrame(tickCursor);
    }
  }

  function hideCursor() {
    if (!cursor) return;
    cursorVisible = false;
    cursor.classList.remove('is-visible');
    cursor.style.transform = `translate3d(${(cx - 39).toFixed(1)}px, ${(cy - 39).toFixed(1)}px, 0) scale(0.55)`;
  }

  if (isFinePointer && !prefersReducedMotion) {
    cards.forEach(card => {
      const idx = card.getAttribute('data-project');
      const media = card.querySelector('.bento-media');
      let moveRaf = null;

      card.addEventListener('mouseenter', e => {
        tx = e.clientX;
        ty = e.clientY;
        grid.setAttribute('data-hover', idx);
        showCursor();
      });

      card.addEventListener('mousemove', e => {
        tx = e.clientX;
        ty = e.clientY;
        if (e.target.closest('.bento-label')) {
          hideCursor();
        } else {
          showCursor();
        }

        if (!media || moveRaf) return;
        moveRaf = requestAnimationFrame(() => {
          moveRaf = null;
          const rect = card.getBoundingClientRect();
          const nx = ((tx - rect.left) / rect.width) * 2 - 1;
          const ny = ((ty - rect.top) / rect.height) * 2 - 1;
          media.style.setProperty('--bx', `${(nx * -8).toFixed(1)}px`);
          media.style.setProperty('--by', `${(ny * -6).toFixed(1)}px`);
        });
      });

      card.addEventListener('mouseleave', () => {
        if (media) {
          media.style.setProperty('--bx', '0px');
          media.style.setProperty('--by', '0px');
        }
      });
    });

    grid.addEventListener('mouseleave', () => {
      grid.removeAttribute('data-hover');
      hideCursor();
    });
  }

  // 3. Cinematic Project Detail Modal (Native View Transition + Keyboard & Focus)
  let lastFocused = null;
  let lastLightboxTrigger = null;

  function openLightbox(imgInfo, triggerEl) {
    if (!lightbox || !lightboxImg) return;
    lastLightboxTrigger = triggerEl || document.activeElement;
    lightboxImg.src = imgInfo.src;
    lightboxImg.alt = imgInfo.alt || '';
    lightboxImg.className = 'bento-lightbox-img' + (imgInfo.imgClass ? ` ${imgInfo.imgClass}` : '');
    if (lightboxCaption) {
      lightboxCaption.textContent = imgInfo.caption || '';
      lightboxCaption.hidden = !imgInfo.caption;
    }
    lightbox.hidden = false;
    if (lightboxCloseBtn) lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
    if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === 'function') {
      lastLightboxTrigger.focus();
    }
    lastLightboxTrigger = null;
  }

  function renderProject(idx) {
    const item = projects[idx];
    if (!item) return;
    if (modalCode) modalCode.textContent = item.code;
    if (modalTitle) modalTitle.textContent = item.title;
    if (modalDesc) {
      modalDesc.textContent = item.desc || '';
      modalDesc.hidden = !item.desc;
    }

    if (modalNote) {
      if (item.note) {
        modalNote.textContent = item.note;
        modalNote.hidden = false;
      } else {
        modalNote.textContent = '';
        modalNote.hidden = true;
      }
    }

    if (modalMeta) {
      modalMeta.textContent = '';
      item.meta.forEach(tag => {
        const span = document.createElement('span');
        span.textContent = tag;
        modalMeta.appendChild(span);
      });
    }

    if (modalScope) {
      modalScope.textContent = '';
      if (item.scope && item.scope.length) {
        const label = document.createElement('p');
        label.className = 'bento-modal-scope-label';
        label.textContent = 'What we did';
        modalScope.appendChild(label);

        const list = document.createElement('ul');
        list.className = 'bento-modal-scope-list';
        item.scope.forEach((entry, i) => {
          const li = document.createElement('li');
          const num = document.createElement('span');
          num.className = 'bento-modal-scope-num';
          num.textContent = `0${i + 1}`;
          const text = document.createElement('span');
          text.textContent = entry;
          li.appendChild(num);
          li.appendChild(text);
          list.appendChild(li);
        });
        modalScope.appendChild(list);
        modalScope.hidden = false;
      } else {
        modalScope.hidden = true;
      }
    }

    if (modalGallery) {
      modalGallery.textContent = '';
      modalGallery.classList.toggle('bento-modal-gallery--screenshots', Boolean(item.enlargeable));
      modalGallery.classList.toggle('bento-modal-gallery--square', item.galleryVariant === 'square');
      modalGallery.classList.toggle(
        'bento-modal-gallery--campaign',
        Boolean(item.campaignPlaceholders && item.campaignPlaceholders.length)
      );

      if (item.campaignPlaceholders && item.campaignPlaceholders.length) {
        item.campaignPlaceholders.forEach(slot => {
          const card = document.createElement('div');
          card.className =
            'bento-modal-placeholder' +
            (slot.theme === 'light' ? ' bento-modal-placeholder--light' : '');

          const top = document.createElement('div');
          top.className = 'bento-modal-placeholder-top';
          const tag = document.createElement('span');
          tag.className = 'bento-modal-placeholder-tag';
          tag.textContent = slot.tag;
          const fmt = document.createElement('span');
          fmt.className = 'bento-modal-placeholder-format';
          fmt.textContent = slot.format;
          top.appendChild(tag);
          top.appendChild(fmt);

          const center = document.createElement('div');
          center.className = 'bento-modal-placeholder-center';
          const logo = document.createElement('img');
          logo.src = 'client-logo-dwaragaa.png?v=2';
          logo.alt = 'Dwaragaa Sai Diagnostics logo';
          logo.className = 'bento-modal-placeholder-logo';
          const title = document.createElement('p');
          title.className = 'bento-modal-placeholder-title';
          title.textContent = slot.title;
          const sub = document.createElement('p');
          sub.className = 'bento-modal-placeholder-sub';
          sub.textContent = slot.sub;
          center.appendChild(logo);
          center.appendChild(title);
          center.appendChild(sub);

          const foot = document.createElement('div');
          foot.className = 'bento-modal-placeholder-foot';
          foot.textContent = slot.foot;

          card.appendChild(top);
          card.appendChild(center);
          card.appendChild(foot);
          modalGallery.appendChild(card);
        });
      }

      item.images.forEach(imgInfo => {
        if (item.enlargeable) {
          const figure = document.createElement('figure');
          figure.className = 'bento-modal-figure';

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'bento-modal-shot-btn';
          btn.setAttribute(
            'aria-label',
            `View larger screenshot: ${imgInfo.caption || imgInfo.alt}`
          );

          const img = document.createElement('img');
          img.src = imgInfo.src;
          img.alt = imgInfo.alt;
          img.className = 'bento-modal-shot-img' + (imgInfo.imgClass ? ` ${imgInfo.imgClass}` : '');
          img.loading = 'eager';
          img.decoding = 'async';
          btn.appendChild(img);

          btn.addEventListener('click', () => openLightbox(imgInfo, btn));
          figure.appendChild(btn);

          if (imgInfo.caption) {
            const caption = document.createElement('figcaption');
            caption.className = 'bento-modal-caption';
            caption.textContent = imgInfo.caption;
            figure.appendChild(caption);
          }

          modalGallery.appendChild(figure);
        } else {
          const img = document.createElement('img');
          img.src = imgInfo.src;
          img.alt = imgInfo.alt;
          img.loading = 'lazy';
          modalGallery.appendChild(img);
        }
      });
    }
  }

  function openProject(idx, triggerEl) {
    if (!modal) return;
    lastFocused = triggerEl || document.activeElement;
    hideCursor();
    const show = () => {
      renderProject(idx);
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (modalCloseBtn) modalCloseBtn.focus();
    };
    if (typeof document.startViewTransition === 'function' && !prefersReducedMotion) {
      document.startViewTransition(show);
    } else {
      show();
    }
  }

  function closeProject() {
    if (!modal || modal.hidden) return;
    if (lightbox && !lightbox.hidden) {
      closeLightbox();
    }
    const hide = () => {
      modal.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };
    if (typeof document.startViewTransition === 'function' && !prefersReducedMotion) {
      document.startViewTransition(hide);
    } else {
      hide();
    }
  }

  cards.forEach(card => {
    const idx = parseInt(card.getAttribute('data-project'), 10);
    card.addEventListener('click', () => openProject(idx, card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProject(idx, card);
      }
    });
  });

  if (modal) {
    modal.querySelectorAll('[data-bento-close]').forEach(el => {
      el.addEventListener('click', closeProject);
    });
  }

  if (lightbox) {
    lightbox.querySelectorAll('[data-lightbox-close]').forEach(el => {
      el.addEventListener('click', closeLightbox);
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (modal && !modal.hidden) {
        closeProject();
      }
    }
  });
})();

// ░░ PORTFOLIO (SHIPPED) HERO — SYNCHRONIZED DUAL-LINE MORPHING TEXT ░░
(function initPortfolioDualMorphingText() {
  const hero = document.getElementById('portfolio-hero');
  const heroTitle = document.getElementById('portfolio-hero-title');
  const srText = document.getElementById('portfolio-morph-sr');
  const line1T1 = document.getElementById('portfolio-morph-line1-t1');
  const line1T2 = document.getElementById('portfolio-morph-line1-t2');
  const line2T1 = document.getElementById('portfolio-morph-line2-t1');
  const line2T2 = document.getElementById('portfolio-morph-line2-t2');

  if (!line1T1 || !line1T2 || !line2T1 || !line2T2) return;

  const STATIC_TOP = 'WE CREATE';
  const phrases = [
    'GOOD TROUBLE.',
    'BEYOND ORDINARY.',
    'THE UNEXPECTED.'
  ];

  // Keep "WE CREATE" completely static on line 1
  line1T1.textContent = '';
  line1T1.style.opacity = '0';
  line1T1.style.filter = 'none';
  line1T2.textContent = STATIC_TOP;
  line1T2.style.opacity = '1';
  line1T2.style.filter = 'none';

  function updateAccessibleLabel(bottomText) {
    const label = `${STATIC_TOP} ${bottomText}`;
    if (srText) srText.textContent = label;
    if (heroTitle) heroTitle.setAttribute('aria-label', label);
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotionQuery.matches) {
    line2T1.textContent = '';
    line2T1.style.opacity = '0';
    line2T2.textContent = phrases[0];
    line2T2.style.opacity = '1';
    line2T2.style.filter = 'none';
    updateAccessibleLabel(phrases[0]);
    return;
  }

  // Exact 1250ms (1.25s) total cycle per phrase: 500ms smooth morph + 750ms hold
  const morphTime = 0.50;
  const cooldownTime = 0.75;

  let comboIndex = 0;
  let lastTime = performance.now();
  let morph = 0;
  let cooldown = cooldownTime;
  let rafId = null;
  let isVisible = true;

  // Render Phrase 1 cleanly at 100% on initial load
  line2T1.textContent = phrases[phrases.length - 1];
  line2T2.textContent = phrases[0];
  line2T1.style.filter = '';
  line2T1.style.opacity = '0%';
  line2T2.style.filter = '';
  line2T2.style.opacity = '100%';
  updateAccessibleLabel(phrases[0]);

  function applyPairMorph(outEl, inEl, outText, inText, fraction) {
    const safeIn = Math.max(fraction, 0.0001);
    inEl.style.filter = `blur(${Math.min(8 / safeIn - 8, 100)}px)`;
    inEl.style.opacity = `${Math.pow(safeIn, 0.4) * 100}%`;

    const safeOut = Math.max(1 - fraction, 0.0001);
    outEl.style.filter = `blur(${Math.min(8 / safeOut - 8, 100)}px)`;
    outEl.style.opacity = `${Math.pow(safeOut, 0.4) * 100}%`;

    outEl.textContent = outText;
    inEl.textContent = inText;
  }

  function setMorphStyles(fraction) {
    const current = phrases[comboIndex % phrases.length];
    const next = phrases[(comboIndex + 1) % phrases.length];
    applyPairMorph(line2T1, line2T2, current, next, fraction);
  }

  function doMorph() {
    morph -= cooldown;
    cooldown = 0;

    let fraction = morph / morphTime;
    if (fraction > 1) {
      cooldown = cooldownTime;
      fraction = 1;
    }

    setMorphStyles(fraction);

    if (fraction === 1) {
      line2T1.style.opacity = '0%';
      comboIndex = (comboIndex + 1) % phrases.length;
      updateAccessibleLabel(phrases[comboIndex]);
    }
  }

  function doCooldown() {
    morph = 0;
    const current = phrases[comboIndex % phrases.length];
    line2T2.textContent = current;
    line2T2.style.filter = '';
    line2T2.style.opacity = '100%';
    line2T1.style.filter = '';
    line2T1.style.opacity = '0%';
  }

  function animate(now) {
    if (!isVisible) {
      rafId = null;
      return;
    }
    rafId = requestAnimationFrame(animate);

    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    const shouldSetTexts = cooldown > 0;
    cooldown -= dt;

    if (cooldown <= 0) {
      if (shouldSetTexts) {
        const current = phrases[comboIndex % phrases.length];
        const next = phrases[(comboIndex + 1) % phrases.length];
        line2T1.textContent = current;
        line2T2.textContent = next;
      }
      doMorph();
    } else {
      doCooldown();
    }
  }

  function startLoop() {
    if (!rafId && isVisible) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(animate);
    }
  }

  if (hero && 'IntersectionObserver' in window) {
    const morphObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startLoop();
        }
      });
    }, { threshold: 0.05 });
    morphObserver.observe(hero);
  } else {
    startLoop();
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isVisible) {
      lastTime = performance.now();
    }
  });
})();

// ░░ CLIENTS HERO: PIXEL-DISSOLVE + KINETIC TYPOGRAPHY MANIFESTO (clients.html) ░░
(function initClientsManifestoHero() {
  const hero = document.getElementById('clients-hero');
  const pixelCanvas = document.getElementById('cs-pixel-canvas');
  if (!hero || !pixelCanvas || !hero.classList.contains('clients-smiley-hero')) return;

  const ctx = pixelCanvas.getContext('2d');
  const partnerTrigger = document.getElementById('cs-partner-trigger');
  const headingLayer = document.getElementById('cs-heading-layer');
  const stage = document.getElementById('cs-manifesto-stage');
  const viewport = document.getElementById('cs-manifesto-viewport');
  const progBars = Array.from(hero.querySelectorAll('.cs-prog-bar'));

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function hash2D(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  // ── 1. PRESERVED CANVAS 2D PIXEL-DISSOLVE TRANSITION ──
  let cw = 0, ch = 0, cellSize = 24;
  let bgPixels = [];

  function buildPixelField() {
    const rect = hero.getBoundingClientRect();
    cw = Math.max(1, Math.round(rect.width));
    ch = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, cw < 720 ? 1.5 : 2);

    pixelCanvas.width = Math.round(cw * dpr);
    pixelCanvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    cellSize = cw < 720 ? 18 : 24;
    const cols = Math.ceil(cw / cellSize);
    const rows = Math.ceil(ch / cellSize);
    const originX = cw * 0.5;
    const originY = ch * 0.58;
    const maxDist = Math.hypot(Math.max(originX, cw - originX), Math.max(originY, ch - originY)) || 1;

    bgPixels = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = c * cellSize;
        const py = r * cellSize;
        const distNorm = Math.hypot(px + cellSize * 0.5 - originX, py + cellSize * 0.5 - originY) / maxDist;
        const clusterNoise = hash2D(Math.floor(c / 2), Math.floor(r / 2));
        const fineNoise = hash2D(c * 3 + 7, r * 3 + 11);
        const start = clamp(distNorm * 0.44 + clusterNoise * 0.16 + fineNoise * 0.06, 0, 0.62);
        bgPixels.push({ x: px, y: py, start });
      }
    }
  }

  function drawCanvasPixels() {
    ctx.clearRect(0, 0, cw, ch);
    if (progress <= 0.001) return;

    if (progress >= 0.86) {
      ctx.fillStyle = '#0D0D0D';
      ctx.fillRect(0, 0, cw, ch);
      return;
    }

    ctx.fillStyle = '#0D0D0D';
    const cellDur = 0.18;
    for (let i = 0; i < bgPixels.length; i++) {
      const p = bgPixels[i];
      const u = (progress - p.start) / cellDur;
      if (u <= 0) continue;
      if (u >= 1) {
        ctx.fillRect(p.x, p.y, cellSize + 0.5, cellSize + 0.5);
      } else {
        const s = easeOutCubic(u);
        const sz = cellSize * (0.28 + 0.72 * s);
        const off = (cellSize - sz) * 0.5;
        ctx.fillRect(p.x + off, p.y + off, sz + 0.5, sz + 0.5);
      }
    }
  }

  // ── 2. THE 7 KINETIC TYPOGRAPHY STATEMENTS ──
  const SLIDE_TRANSITION_MS = 250; // smooth 250ms exit/enter transition
  const SLIDE_HOLD_MS = 1550;      // 1550ms hold + 250ms transition = 1800ms interval
  const TOTAL_SLIDES = 7;

  let currentSlideIdx = 0;
  let slideElapsedMs = 0;
  let slideMounted = false;
  let slideTransitioning = false;
  let interactionPaused = false;
  let resumeTimer = null;

  // Per-slide interactive animation state (single unified rAF loop)
  let s1DupA = null, s1DupB = null;
  let s2Nodes = []; // { el, x, y, r, vx, vy, vr }
  let s4WowEl = null;
  let s4Rx = 0, s4Ry = 0, s4Trx = 0, s4Try = 0;
  let s5HumanChars = [], s5MachineEl = null;
  let s7TopEl = null, s7BotEl = null, s7Rig = null;
  let s7Dragging = false, s7DragPtr = null;
  let s7StartX = 0, s7StartY = 0;
  let s7x = 0, s7y = 0, s7vx = 0, s7vy = 0, s7tx = 0, s7ty = 0;
  let s7bx = 0, s7by = 0, s7bvx = 0, s7bvy = 0;
  let pointerNormX = 0, pointerNormY = 0;
  let pointerClientX = -9999, pointerClientY = -9999;

  function pauseProgression(resumeDelayMs) {
    interactionPaused = true;
    clearTimeout(resumeTimer);
    if (resumeDelayMs > 0) {
      resumeTimer = setTimeout(() => {
        if (!s7Dragging) interactionPaused = false;
      }, resumeDelayMs);
    }
  }

  function updateProgressBars() {
    const ratio = clamp01(slideElapsedMs / SLIDE_HOLD_MS);
    for (let i = 0; i < progBars.length; i++) {
      const b = progBars[i];
      b.classList.toggle('is-done', i < currentSlideIdx);
      b.classList.toggle('is-current', i === currentSlideIdx);
      b.setAttribute('aria-selected', i === currentSlideIdx ? 'true' : 'false');
      if (i === currentSlideIdx) {
        b.style.setProperty('--prog', ratio.toFixed(3));
      } else {
        b.style.removeProperty('--prog');
      }
    }
  }

  function clearSlideRefs() {
    s1DupA = s1DupB = null;
    s2Nodes = [];
    s4WowEl = null;
    s4Rx = s4Ry = s4Trx = s4Try = 0;
    s5HumanChars = [];
    s5MachineEl = null;
    s7TopEl = s7BotEl = s7Rig = null;
    s7Dragging = false;
    s7DragPtr = null;
    s7x = s7y = s7vx = s7vy = s7tx = s7ty = 0;
    s7bx = s7by = s7bvx = s7bvy = 0;
  }

  function buildSlideElement(idx) {
    const slide = document.createElement('div');
    slide.className = 'cs-slide';
    slide.dataset.slide = String(idx);

    if (idx === 0) {
      // Statement 01: Duplicate layers -> pixel disintegration -> clean original
      const pxHtml = Array.from({ length: 16 }, (_, i) => {
        const left = 6 + (i * 5.8);
        const top = 18 + (hash2D(i, 5) * 64);
        const tx1 = ((hash2D(i, 11) - 0.5) * 34).toFixed(0);
        const ty1 = ((hash2D(i, 17) - 0.5) * 28).toFixed(0);
        const tx2 = ((hash2D(i, 23) - 0.5) * 110).toFixed(0);
        const ty2 = ((hash2D(i, 29) - 0.5) * 85).toFixed(0);
        const d = (0.14 + hash2D(i, 31) * 0.22).toFixed(2);
        const cls = i % 3 === 0 ? 'cs-s1-px cs-s1-px--w' : 'cs-s1-px';
        return `<span class="${cls}" style="left:${left.toFixed(1)}%;top:${top.toFixed(1)}%;--tx1:${tx1}px;--ty1:${ty1}px;--tx2:${tx2}px;--ty2:${ty2}px;--d:${d}s"></span>`;
      }).join('');

      slide.innerHTML = `
        <p class="cs-m-line cs-m-line--primary">WE DON'T DO</p>
        <p class="cs-m-line cs-m-line--accent">
          <span class="cs-s1-stack">
            <span class="cs-s1-dup cs-s1-dup--a" aria-hidden="true">COPY-PASTE.</span>
            <span class="cs-s1-dup cs-s1-dup--b" aria-hidden="true">COPY-PASTE.</span>
            <span class="cs-s1-dup cs-s1-dup--c" aria-hidden="true">COPY-PASTE.</span>
            <span class="cs-s1-main">COPY-PASTE.</span>
            <span class="cs-s1-pixels" aria-hidden="true">${pxHtml}</span>
          </span>
        </p>
        <p class="cs-m-sub">Your brand deserves its own personality.</p>
      `;
      s1DupA = slide.querySelector('.cs-s1-dup--a');
      s1DupB = slide.querySelector('.cs-s1-dup--b');
    } else if (idx === 1) {
      // Statement 02: Scattered rotated letters magnetically snapping into alignment
      const text = 'YOUR CHAOS.';
      const p1 = document.createElement('p');
      p1.className = 'cs-m-line cs-m-line--primary';
      p1.setAttribute('aria-label', text);

      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const sp = document.createElement('span');
        sp.className = ch === ' ' ? 'cs-chaos-char cs-chaos-char--space' : 'cs-chaos-char';
        sp.textContent = ch === ' ' ? ' ' : ch;
        sp.setAttribute('aria-hidden', 'true');
        p1.appendChild(sp);

        if (ch !== ' ') {
          const sx = prefersReducedMotion ? 0 : (hash2D(i, 7) - 0.5) * 190;
          const sy = prefersReducedMotion ? 0 : (hash2D(i, 13) - 0.5) * 120;
          const sr = prefersReducedMotion ? 0 : (hash2D(i, 19) - 0.5) * 56;
          sp.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) rotate(${sr.toFixed(1)}deg)`;
          s2Nodes.push({ el: sp, x: sx, y: sy, r: sr, vx: 0, vy: 0, vr: 0 });
        }
      }

      const p2 = document.createElement('p');
      p2.className = 'cs-m-line cs-m-line--accent cs-s2-accent';
      p2.textContent = 'OUR PROBLEM.';

      const sub = document.createElement('p');
      sub.className = 'cs-m-sub';
      sub.textContent = "Congratulations. You've outsourced the headache.";

      slide.append(p1, p2, sub);
    } else if (idx === 2) {
      // Statement 03: Fracturing RULES vs completely solid TRUST
      const rules = 'RULES.';
      const shards = Array.from(rules).map((ch, i) => {
        const fx = ((i - 2.5) * 9 + (hash2D(i, 5) - 0.5) * 14).toFixed(1);
        const fy = ((i % 2 === 0 ? -1 : 1) * (10 + hash2D(i, 9) * 14)).toFixed(1);
        const fr = ((i % 2 === 0 ? -1 : 1) * (8 + hash2D(i, 15) * 14)).toFixed(1);
        return `<span class="cs-rule-shard" style="--fx:${fx}px;--fy:${fy}px;--fr:${fr}deg">${ch}</span>`;
      }).join('');

      slide.innerHTML = `
        <p class="cs-m-line cs-m-line--primary">WE BREAK <span class="cs-rules-word" id="cs-rules-word">${shards}</span></p>
        <p class="cs-m-line cs-m-line--accent"><span class="cs-trust-solid">NOT TRUST.</span></p>
        <p class="cs-m-sub">Creative freedom. Professional commitment.</p>
      `;

      const rulesWord = slide.querySelector('#cs-rules-word');
      if (rulesWord && !prefersReducedMotion) {
        rulesWord.addEventListener('pointerenter', () => {
          rulesWord.classList.add('is-fractured');
          pauseProgression(2200);
        });
        rulesWord.addEventListener('pointerleave', () => {
          rulesWord.classList.remove('is-fractured');
        });
        rulesWord.addEventListener('click', e => {
          e.stopPropagation();
          rulesWord.classList.toggle('is-fractured');
          pauseProgression(2200);
        });
      }
    } else if (idx === 3) {
      // Statement 04: Collapsing BLAH swarm + oversized 3D perspective WOW
      const blahs = Array.from({ length: 12 }, (_, i) => {
        const bx = (10 + (i % 6) * 16 + (hash2D(i, 4) - 0.5) * 8).toFixed(1);
        const by = (i < 6 ? 18 + hash2D(i, 8) * 18 : 66 + hash2D(i, 12) * 20).toFixed(1);
        const bd = (hash2D(i, 16) * 0.25).toFixed(2);
        return `<span class="cs-blah-item" style="--bx:${bx}%;--by:${by}%;--bd:${bd}s">BLAH</span>`;
      }).join('');

      slide.innerHTML = `
        <div class="cs-blah-field" aria-hidden="true">${blahs}</div>
        <p class="cs-m-line cs-s4-primary">LESS BLAH.</p>
        <p class="cs-m-line cs-m-line--accent"><span class="cs-wow-stage" id="cs-wow-stage">MORE WOW.</span></p>
        <p class="cs-m-sub">Because nobody remembers ordinary.</p>
      `;
      s4WowEl = slide.querySelector('#cs-wow-stage');
    } else if (idx === 4) {
      // Statement 05: Organic HUMAN MINDS + Mechanical Pixel-Assembled MACHINE POWER
      const hText = 'HUMAN MINDS.';
      const mText = 'MACHINE POWER.';
      const hHtml = Array.from(hText).map((ch, i) => {
        if (ch === ' ') return '<span class="cs-human-char" style="width:0.28em">&nbsp;</span>';
        return `<span class="cs-human-char" style="--hd:${(i * 0.032).toFixed(3)}s">${ch}</span>`;
      }).join('');
      const mHtml = Array.from(mText).map((ch, i) => {
        if (ch === ' ') return '<span class="cs-machine-char" style="width:0.28em">&nbsp;</span>';
        return `<span class="cs-machine-char" style="--md:${(0.08 + i * 0.028).toFixed(3)}s">${ch}</span>`;
      }).join('');

      slide.innerHTML = `
        <p class="cs-m-line cs-m-line--primary" aria-label="${hText}">${hHtml}</p>
        <p class="cs-m-line cs-m-line--accent" aria-label="${mText}"><span class="cs-machine-wrap" id="cs-machine-wrap">${mHtml}</span></p>
        <p class="cs-m-sub">Even our robots have creative direction.</p>
      `;
      s5HumanChars = Array.from(slide.querySelectorAll('.cs-human-char'));
      s5MachineEl = slide.querySelector('#cs-machine-wrap');
    } else if (idx === 5) {
      // Statement 06: Ghosting typographic TRENDS + Anchored yellow CLIENTS
      slide.innerHTML = `
        <p class="cs-m-line cs-m-line--primary">WE GHOST <span class="cs-ghost-word" id="cs-ghost-word">
          <span class="cs-ghost-base">TRENDS.</span>
          <span class="cs-ghost-echo" aria-hidden="true" style="--gx:14px;--gy:-18px;--gd:2.1s;--gdel:0.1s">TRENDS.</span>
          <span class="cs-ghost-echo" aria-hidden="true" style="--gx:-12px;--gy:-24px;--gd:2.5s;--gdel:0.6s">TRENDS.</span>
          <span class="cs-ghost-echo" aria-hidden="true" style="--gx:22px;--gy:-10px;--gd:1.9s;--gdel:1.1s">TRENDS.</span>
        </span></p>
        <p class="cs-m-line cs-m-line--accent"><span class="cs-clients-anchor">NOT CLIENTS.</span></p>
        <p class="cs-m-sub">Professionally unserious. Seriously committed.</p>
      `;
      const gw = slide.querySelector('#cs-ghost-word');
      if (gw && !prefersReducedMotion) {
        gw.addEventListener('pointerenter', () => {
          gw.classList.add('is-ghosting');
          pauseProgression(2000);
        });
        gw.addEventListener('pointerleave', () => {
          gw.classList.remove('is-ghosting');
        });
      }
    } else {
      // Statement 07: Locking NOT JUST CLIENTS + PARTNERS IN CHAOS (coupled draggable composition)
      slide.innerHTML = `
        <div class="cs-s7-rig" id="cs-s7-rig">
          <p class="cs-m-line cs-m-line--primary cs-s7-top" id="cs-s7-top">NOT JUST CLIENTS.</p>
          <p class="cs-m-line cs-m-line--accent cs-s7-bot" id="cs-s7-bot">PARTNERS IN CHAOS.</p>
        </div>
        <p class="cs-m-sub">Your wins are our favourite notifications.</p>
      `;
      s7Rig = slide.querySelector('#cs-s7-rig');
      s7TopEl = slide.querySelector('#cs-s7-top');
      s7BotEl = slide.querySelector('#cs-s7-bot');

      if (s7Rig && !prefersReducedMotion) {
        s7Rig.addEventListener('pointerdown', e => {
          e.stopPropagation();
          s7Dragging = true;
          s7DragPtr = e.pointerId;
          s7StartX = e.clientX;
          s7StartY = e.clientY;
          s7Rig.classList.add('is-dragging');
          pauseProgression(0);
          try { s7Rig.setPointerCapture(e.pointerId); } catch { }
          ensureRaf();
        });

        s7Rig.addEventListener('pointermove', e => {
          if (!s7Dragging || e.pointerId !== s7DragPtr) return;
          s7tx = clamp((e.clientX - s7StartX) * 0.55, -88, 88);
          s7ty = clamp((e.clientY - s7StartY) * 0.45, -36, 36);
        });

        const endDrag = e => {
          if (!s7Dragging || e.pointerId !== s7DragPtr) return;
          const moved = Math.hypot(e.clientX - s7StartX, e.clientY - s7StartY);
          s7Dragging = false;
          s7DragPtr = null;
          s7tx = 0;
          s7ty = 0;
          s7Rig.classList.remove('is-dragging');
          try { s7Rig.releasePointerCapture(e.pointerId); } catch { }
          pauseProgression(2000);
          // Treat a quick non-drag click as advance
          if (moved < 8) goToSlide((currentSlideIdx + 1) % TOTAL_SLIDES);
        };
        s7Rig.addEventListener('pointerup', endDrag);
        s7Rig.addEventListener('pointercancel', endDrag);
      }
    }

    return slide;
  }

  function mountSlide(idx) {
    if (!viewport) return;
    clearSlideRefs();
    currentSlideIdx = ((idx % TOTAL_SLIDES) + TOTAL_SLIDES) % TOTAL_SLIDES;
    slideElapsedMs = 0;
    viewport.innerHTML = '';
    const el = buildSlideElement(currentSlideIdx);
    viewport.appendChild(el);
    requestAnimationFrame(() => {
      el.classList.add('is-active');
    });
    slideMounted = true;
    slideTransitioning = false;
    updateProgressBars();
  }

  function goToSlide(nextIdx) {
    if (!viewport || slideTransitioning || !isEngaged) return;
    const prev = viewport.firstElementChild;
    if (!prev || prefersReducedMotion) {
      mountSlide(nextIdx);
      return;
    }
    slideTransitioning = true;
    prev.classList.add('is-exiting');
    setTimeout(() => {
      if (isEngaged) mountSlide(nextIdx);
      else slideTransitioning = false;
    }, SLIDE_TRANSITION_MS);
  }

  // ── 3. UNIFIED SINGLE ANIMATION LOOP ──
  let progress = 0;
  let targetProgress = 0;
  let isEngaged = false;
  let isInViewport = true;
  let rafId = null;
  let lastFrameTime = performance.now();

  function stepSlideInteractions(now, dt) {
    if (prefersReducedMotion || !slideMounted || slideTransitioning) return;

    // Statement 01 subtle cursor peel
    if (currentSlideIdx === 0 && s1DupA && s1DupB && slideElapsedMs > 980) {
      const peel = pointerNormX * 8;
      if (Math.abs(peel) > 0.6) {
        s1DupA.style.animation = 'none';
        s1DupB.style.animation = 'none';
        s1DupA.style.opacity = (Math.min(0.28, Math.abs(pointerNormX) * 0.26)).toFixed(3);
        s1DupB.style.opacity = (Math.min(0.24, Math.abs(pointerNormX) * 0.22)).toFixed(3);
        s1DupA.style.transform = `translate3d(${(-peel).toFixed(1)}px, 0, 0)`;
        s1DupB.style.transform = `translate3d(${peel.toFixed(1)}px, 0, 0)`;
      } else {
        s1DupA.style.opacity = '0';
        s1DupB.style.opacity = '0';
      }
    }

    // Statement 02 magnetic letter alignment + cursor disturbance
    if (currentSlideIdx === 1 && s2Nodes.length) {
      for (let i = 0; i < s2Nodes.length; i++) {
        const n = s2Nodes[i];
        let tx = 0, ty = 0, tr = 0;
        if (pointerClientX > -500 && slideElapsedMs > 450) {
          const r = n.el.getBoundingClientRect();
          const cx = r.left + r.width * 0.5 - n.x;
          const cy = r.top + r.height * 0.5 - n.y;
          const dx = cx - pointerClientX;
          const dy = cy - pointerClientY;
          const dist = Math.hypot(dx, dy);
          if (dist < 115 && dist > 0.1) {
            const force = (1 - dist / 115);
            tx = (dx / dist) * force * 34;
            ty = (dy / dist) * force * 28;
            tr = (dx / dist) * force * 18;
          }
        }
        n.vx = (n.vx + (tx - n.x) * 0.12) * 0.78;
        n.vy = (n.vy + (ty - n.y) * 0.12) * 0.78;
        n.vr = (n.vr + (tr - n.r) * 0.12) * 0.78;
        n.x += n.vx;
        n.y += n.vy;
        n.r += n.vr;
        n.el.style.transform = `translate3d(${n.x.toFixed(2)}px, ${n.y.toFixed(2)}px, 0) rotate(${n.r.toFixed(2)}deg)`;
      }
    }

    // Statement 04 3D perspective cursor response on WOW
    if (currentSlideIdx === 3 && s4WowEl && slideElapsedMs > 580) {
      s4Trx = -pointerNormY * 14;
      s4Try = pointerNormX * 16;
      s4Rx += (s4Trx - s4Rx) * 0.1;
      s4Ry += (s4Try - s4Ry) * 0.1;
      const scaleBoost = 1 + Math.hypot(pointerNormX, pointerNormY) * 0.04;
      s4WowEl.style.animation = 'none';
      s4WowEl.style.transform = `rotateX(${s4Rx.toFixed(2)}deg) rotateY(${s4Ry.toFixed(2)}deg) scale(${scaleBoost.toFixed(3)})`;
    }

    // Statement 05 contrasting organic human wave vs quantized mechanical step
    if (currentSlideIdx === 4 && slideElapsedMs > 720) {
      for (let i = 0; i < s5HumanChars.length; i++) {
        const ch = s5HumanChars[i];
        const wave = Math.sin(now * 0.0032 + i * 0.45) * 2.4 + pointerNormY * 5;
        ch.style.animation = 'none';
        ch.style.transform = `translate3d(0, ${wave.toFixed(2)}px, 0)`;
      }
      if (s5MachineEl) {
        const steppedX = Math.round(pointerNormX * 4) * 3;
        const ls = (-0.025 + Math.abs(Math.round(pointerNormX * 3)) * 0.012).toFixed(3);
        s5MachineEl.style.transform = `translate3d(${steppedX}px, 0, 0)`;
        s5MachineEl.style.letterSpacing = `${ls}em`;
      }
    }

    // Statement 07 spring-coupled draggable composition
    if (currentSlideIdx === 6 && s7TopEl && s7BotEl && slideElapsedMs > 660) {
      const k = s7Dragging ? 0.24 : 0.09;
      const d = s7Dragging ? 0.72 : 0.84;
      s7vx = (s7vx + (s7tx - s7x) * k) * d;
      s7vy = (s7vy + (s7ty - s7y) * k) * d;
      s7x += s7vx;
      s7y += s7vy;

      // Second line follows connected with slight weighted inertia
      s7bvx = (s7bvx + (s7x - s7bx) * 0.16) * 0.78;
      s7bvy = (s7bvy + (s7y - s7by) * 0.16) * 0.78;
      s7bx += s7bvx;
      s7by += s7bvy;

      s7TopEl.style.animation = 'none';
      s7BotEl.style.animation = 'none';
      s7TopEl.style.transform = `translate3d(${s7x.toFixed(2)}px, ${s7y.toFixed(2)}px, 0)`;
      s7BotEl.style.transform = `translate3d(${s7bx.toFixed(2)}px, ${s7by.toFixed(2)}px, 0)`;
    }
  }

  function renderVisuals(now, dt) {
    drawCanvasPixels();

    const headingFade = clamp01(1 - (progress - 0.04) / 0.38);
    if (headingLayer) {
      headingLayer.style.opacity = headingFade.toFixed(3);
      headingLayer.style.transform = `scale(${(0.96 + 0.04 * headingFade).toFixed(3)})`;
    }

    const stageOp = clamp01((progress - 0.62) / 0.28);
    if (stage) stage.style.opacity = stageOp.toFixed(3);

    if (isEngaged && progress >= 0.76 && !slideMounted && !slideTransitioning) {
      mountSlide(currentSlideIdx);
    }

    if (isEngaged && progress >= 0.98 && slideMounted && !slideTransitioning) {
      if (!interactionPaused && !s7Dragging) {
        slideElapsedMs += dt;
        updateProgressBars();
        if (slideElapsedMs >= SLIDE_HOLD_MS) {
          goToSlide((currentSlideIdx + 1) % TOTAL_SLIDES);
        }
      }
      stepSlideInteractions(now, dt);
    }
  }

  function step(now) {
    const dt = Math.min(48, Math.max(8, now - lastFrameTime));
    lastFrameTime = now;

    if (progress !== targetProgress) {
      const duration = targetProgress > progress ? 980 : 1050;
      const delta = dt / duration;
      progress = targetProgress > progress ? Math.min(1, progress + delta) : Math.max(0, progress - delta);
    }

    renderVisuals(now, dt);

    const keepRunning = isInViewport && (progress !== targetProgress || isEngaged || progress > 0.001);
    if (keepRunning) {
      rafId = requestAnimationFrame(step);
    } else {
      rafId = null;
    }
  }

  function ensureRaf() {
    if (!rafId && isInViewport) {
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  // ── 4. ENGAGE / REVERSE EXIT LIFECYCLE ──
  function activateManifesto() {
    if (isEngaged && targetProgress === 1) return;
    isEngaged = true;
    targetProgress = 1;
    interactionPaused = false;
    clearTimeout(resumeTimer);
    hero.classList.add('is-engaged');
    if (stage) {
      stage.setAttribute('aria-hidden', 'false');
      stage.setAttribute('tabindex', '0');
    }

    if (prefersReducedMotion) {
      progress = 1;
      mountSlide(0);
      renderVisuals(performance.now(), 16);
      return;
    }
    ensureRaf();
  }

  function deactivateManifesto() {
    if (s7Dragging) return;
    if (!isEngaged && targetProgress === 0) return;

    isEngaged = false;
    targetProgress = 0;
    interactionPaused = false;
    clearTimeout(resumeTimer);
    pointerClientX = pointerClientY = -9999;
    pointerNormX = pointerNormY = 0;
    hero.classList.remove('is-engaged');
    if (stage) {
      stage.setAttribute('aria-hidden', 'true');
      stage.setAttribute('tabindex', '-1');
    }

    setTimeout(() => {
      if (!isEngaged) {
        slideMounted = false;
        slideTransitioning = false;
        currentSlideIdx = 0;
        slideElapsedMs = 0;
        clearSlideRefs();
        if (viewport) viewport.innerHTML = '';
      }
    }, 360);

    if (prefersReducedMotion) {
      progress = 0;
      renderVisuals(performance.now(), 16);
      return;
    }
    ensureRaf();
  }

  // ── 5. EVENT LISTENERS (Trigger, Interaction, Click/Swipe, Keyboard) ──
  if (partnerTrigger) {
    if (isFinePointer) {
      partnerTrigger.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch') return;
        activateManifesto();
      });
    }
    partnerTrigger.addEventListener('click', e => {
      e.stopPropagation();
      activateManifesto();
    });
    partnerTrigger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateManifesto();
      }
    });
  }

  if (isFinePointer) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      if (!isEngaged && targetProgress !== 1) return;

      const rect = hero.getBoundingClientRect();
      pointerClientX = e.clientX;
      pointerClientY = e.clientY;
      pointerNormX = clamp((e.clientX - (rect.left + rect.width * 0.5)) / (rect.width * 0.45), -1, 1);
      pointerNormY = clamp((e.clientY - (rect.top + rect.height * 0.5)) / (rect.height * 0.45), -1, 1);

      // Pause auto-progression while actively disturbing kinetic letters
      if (currentSlideIdx === 1 || currentSlideIdx === 3 || currentSlideIdx === 4) {
        pauseProgression(1600);
      }
    });

    hero.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      if (progress > 0.12 && targetProgress === 0) activateManifesto();
    });

    hero.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') return;
      if (s7Dragging) return;
      if (!isEngaged && progress <= 0.01) return;
      deactivateManifesto();
    });
  }

  // Click or swipe inside manifesto stage advances to next statement
  let touchStartX = 0, touchStartY = 0;
  if (stage) {
    stage.addEventListener('pointerdown', e => {
      if (!isEngaged || e.target.closest('.cs-prog-bar') || e.target.closest('#cs-s7-rig')) return;
      touchStartX = e.clientX;
      touchStartY = e.clientY;
    });

    stage.addEventListener('pointerup', e => {
      if (!isEngaged || e.target.closest('.cs-prog-bar') || e.target.closest('#cs-s7-rig') || e.target.closest('#cs-rules-word')) return;
      const dx = e.clientX - touchStartX;
      const dy = e.clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        pauseProgression(1800);
        goToSlide(dx < 0 ? (currentSlideIdx + 1) % TOTAL_SLIDES : (currentSlideIdx - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
      } else if (Math.hypot(dx, dy) < 12) {
        pauseProgression(1400);
        goToSlide((currentSlideIdx + 1) % TOTAL_SLIDES);
      }
    });

    stage.addEventListener('keydown', e => {
      if (!isEngaged) return;
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        goToSlide((currentSlideIdx + 1) % TOTAL_SLIDES);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide((currentSlideIdx - 1 + TOTAL_SLIDES) % TOTAL_SLIDES);
      } else if (e.key === 'Escape') {
        deactivateManifesto();
      }
    });
  }

  // Clicking progress hairlines jumps directly to that statement
  progBars.forEach(bar => {
    bar.addEventListener('click', e => {
      e.stopPropagation();
      const idx = parseInt(bar.dataset.idx, 10);
      if (!Number.isNaN(idx) && isEngaged) {
        pauseProgression(1600);
        goToSlide(idx);
      }
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isEngaged && !s7Dragging) deactivateManifesto();
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        isInViewport = entry.isIntersecting;
        if (isInViewport && (isEngaged || progress > 0.001)) {
          ensureRaf();
        }
      });
    }, { threshold: 0.05 });
    io.observe(hero);
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      buildPixelField();
      renderVisuals(performance.now(), 16);
    }, 120);
  });

  buildPixelField();
  renderVisuals(performance.now(), 16);
})();

// ░░ THE COLLABORATION FILES — PHYSICAL 3D PROJECT FOLDERS + LIVE TYPING (clients.html) ░░
(function initCollaborationFolders() {
  const section = document.getElementById('brand-exhibition');
  const grid = document.getElementById('bp-grid');
  if (!section || !grid) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const folderData = [
    {
      id: 'arc-opus',
      tabLabel: 'FILE 001 / TECHNOLOGY.',
      tabNote: 'Definitely not classified.',
      name: 'Arc Opus.',
      logo: 'client-logo-01.png',
      logoAlt: 'Arc Opus logo',
      services: [
        'Responsive website development.',
        'Inventory management system.',
        'SEO optimization.',
        'Keyword research & analysis.',
        'E-commerce storefront design.',
        'UI/UX design & optimization.'
      ],
      remark: 'Less paperwork. More possibilities.',
      href: 'work.html'
    },
    {
      id: 'dwaragaa-sai',
      tabLabel: 'FILE 002 / HEALTHCARE.',
      tabNote: 'Definitely not classified.',
      name: 'Dwaragaa Sai Diagnostics.',
      logo: 'client-logo-dwaragaa.png?v=2',
      logoAlt: 'Dwaragaa Sai Diagnostics logo',
      services: [
        'Social media management.',
        'Content strategy and creation.',
        'Reel production and editing.',
        'Brand visibility and community management.'
      ],
      remark: 'Making healthcare part of the conversation.',
      href: 'work.html'
    }
  ];

  grid.innerHTML = '';

  const controllers = folderData.map((client, idx) => {
    const slot = document.createElement('div');
    slot.className = 'cf-slot';
    slot.dataset.index = String(idx);
    slot.setAttribute('role', 'button');
    slot.setAttribute('tabindex', '0');
    slot.setAttribute('aria-expanded', 'false');
    slot.setAttribute('aria-label', `${client.name} collaboration file — hover or tap to flip`);

    const servicesHtml = client.services
      .map(
        (line, li) =>
          `<li class="cf-type-line" data-line="${li}">` +
          `  <span class="cf-type-ghost" aria-hidden="true">${line}</span>` +
          `  <span class="cf-type-live-wrap"><span class="cf-type-live"></span></span>` +
          `</li>`
      )
      .join('');

    slot.innerHTML =
      `<div class="cf-folder">` +
      `  <!-- FRONT FACE -->` +
      `  <div class="cf-face cf-face--front">` +
      `    <div class="cf-tab-row">` +
      `      <div class="cf-tab">` +
      `        <span class="cf-tab-label">${client.tabLabel}</span>` +
      `        <span class="cf-tab-note">${client.tabNote}</span>` +
      `      </div>` +
      `    </div>` +
      `    <div class="cf-body">` +
      `      <div class="cf-front-logo-wrap">` +
      `        <img src="${client.logo}" alt="${client.logoAlt}" class="cf-logo-img" decoding="async" />` +
      `      </div>` +
      `      <div class="cf-front-footer">` +
      `        <h3 class="cf-front-name">${client.name}</h3>` +
      `        <span class="cf-flip-cue" aria-hidden="true">Flip ↻</span>` +
      `      </div>` +
      `    </div>` +
      `  </div>` +
      `  <!-- BACK FACE (Off-White Printed Project Document — Never Mirrored) -->` +
      `  <div class="cf-face cf-face--back">` +
      `    <div class="cf-tab-row">` +
      `      <div class="cf-tab">` +
      `        <span class="cf-tab-label">${client.tabLabel}</span>` +
      `      </div>` +
      `    </div>` +
      `    <div class="cf-body">` +
      `      <div>` +
      `        <h3 class="cf-doc-title">${client.name}</h3>` +
      `        <hr class="cf-doc-divider" />` +
      `        <p class="cf-doc-label">WHAT WE DID.</p>` +
      `        <ul class="cf-doc-services">${servicesHtml}</ul>` +
      `      </div>` +
      `      <div class="cf-doc-footer">` +
      `        <div class="cf-remark-wrap">` +
      `          <span class="cf-remark-text">${client.remark}</span>` +
      `          <svg class="cf-remark-underline" viewBox="0 0 240 10" preserveAspectRatio="none" aria-hidden="true">` +
      `            <path d="M2 7 Q 64 2, 128 6 T 238 4" />` +
      `          </svg>` +
      `        </div>` +
      `        <a href="${client.href}" class="cf-doc-link" aria-label="View ${client.name} work">View work ↗</a>` +
      `      </div>` +
      `    </div>` +
      `  </div>` +
      `</div>`;

    grid.appendChild(slot);

    const liveWraps = Array.from(slot.querySelectorAll('.cf-type-live-wrap'));
    const liveSpans = Array.from(slot.querySelectorAll('.cf-type-live'));
    const remarkWrap = slot.querySelector('.cf-remark-wrap');
    const docLink = slot.querySelector('.cf-doc-link');

    // Single reusable blinking cursor element (prevents duplicate cursors)
    const cursorEl = document.createElement('span');
    cursorEl.className = 'cf-cursor';
    cursorEl.setAttribute('aria-hidden', 'true');

    let isFlipped = false;
    let typingTimer = null;
    let runToken = 0;

    function clearTyping() {
      runToken++;
      clearTimeout(typingTimer);
      typingTimer = null;
      if (cursorEl.parentNode) cursorEl.parentNode.removeChild(cursorEl);
    }

    function resetDocumentText() {
      clearTyping();
      liveSpans.forEach(sp => { sp.textContent = ''; });
      if (remarkWrap) remarkWrap.classList.remove('is-visible');
    }

    function showAllInstant() {
      clearTyping();
      client.services.forEach((line, i) => {
        if (liveSpans[i]) liveSpans[i].textContent = line;
      });
      if (remarkWrap) remarkWrap.classList.add('is-visible');
    }

    function startTypingSequence() {
      resetDocumentText();
      if (prefersReducedMotion) {
        showAllInstant();
        return;
      }

      const myToken = runToken;
      let lineIdx = 0;
      let charIdx = 0;

      function typeStep() {
        if (myToken !== runToken || !isFlipped) return;
        const fullLine = client.services[lineIdx];
        const targetSpan = liveSpans[lineIdx];
        const wrap = liveWraps[lineIdx];
        if (!targetSpan || !wrap) return;

        if (cursorEl.parentNode !== wrap) wrap.appendChild(cursorEl);

        if (charIdx < fullLine.length) {
          charIdx++;
          targetSpan.textContent = fullLine.slice(0, charIdx);
          // Natural human typing cadence (20–35ms per character)
          const ch = fullLine[charIdx - 1];
          const delay = ch === '.' ? 95 : (21 + Math.floor(Math.random() * 14));
          typingTimer = setTimeout(typeStep, delay);
        } else {
          lineIdx++;
          charIdx = 0;
          if (lineIdx < client.services.length) {
            // Short natural pause between service lines
            typingTimer = setTimeout(typeStep, 190);
          } else {
            // Finished typing all lines -> reveal handwritten remark + SVG underline
            if (cursorEl.parentNode) cursorEl.parentNode.removeChild(cursorEl);
            if (remarkWrap) remarkWrap.classList.add('is-visible');
          }
        }
      }

      // Wait until the 3D flip brings the reverse document cleanly into view (~520ms)
      typingTimer = setTimeout(typeStep, 520);
    }

    function setFlipped(next) {
      if (next === isFlipped) return;
      isFlipped = next;
      slot.classList.toggle('is-flipped', isFlipped);
      slot.setAttribute('aria-expanded', isFlipped ? 'true' : 'false');

      if (isFlipped) {
        startTypingSequence();
      } else {
        clearTyping();
        // Reset text cleanly once folder has flipped back past midpoint
        const closeToken = runToken;
        setTimeout(() => {
          if (closeToken === runToken && !isFlipped) resetDocumentText();
        }, 340);
      }
    }

    // Preserve destination link independently from flip interaction
    if (docLink) {
      docLink.addEventListener('click', e => e.stopPropagation());
    }

    if (isFinePointer) {
      slot.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'touch' && window.innerWidth > 960) setFlipped(true);
      });
      slot.addEventListener('pointerleave', e => {
        if (e.pointerType !== 'touch' && window.innerWidth > 960) setFlipped(false);
      });
    }

    // Mobile tap toggles flip; tapping again restores front
    slot.addEventListener('click', () => {
      if (!isFinePointer || window.innerWidth <= 960) {
        setFlipped(!isFlipped);
      }
    });

    slot.addEventListener('keydown', e => {
      if (e.target !== slot) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setFlipped(!isFlipped);
      } else if (e.key === 'Escape' && isFlipped) {
        setFlipped(false);
      }
    });

    return { slot, close: () => setFlipped(false) };
  });
})();

// ░░ THE UNWRITTEN CHAPTER — SCROLL-DRIVEN 3D HARDCOVER BOOK CTA (clients.html) ░░
(function initUnwrittenChapterBook() {
  const section = document.getElementById('unwritten-chapter');
  const sticky = document.getElementById('uc-sticky');
  const canvas = document.getElementById('uc-canvas');
  const overlay = document.getElementById('uc-spread-overlay');
  const bgNext = document.getElementById('uc-bg-next');
  const bgChapter = document.getElementById('uc-bg-chapter');
  const bgEyebrow = document.getElementById('uc-bg-eyebrow');
  const bgTwist = document.getElementById('uc-bg-twist');
  const bgScroll = document.getElementById('uc-bg-scroll');
  if (!section || !sticky || !canvas || !overlay) return;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function enableStaticFallback() {
    section.classList.add('is-static-fallback', 'is-open-readable');
    overlay.setAttribute('aria-hidden', 'false');
  }

  if (prefersReducedMotion || typeof THREE === 'undefined') {
    enableStaticFallback();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch {
    enableStaticFallback();
    return;
  }

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1.6, 0.1, 60);

  // Studio product lighting (warm key, soft cool fill, subtle rim)
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0x2b2514, 0.95));

  const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.35);
  keyLight.position.set(4.5, 6.5, 7.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xeef4ff, 0.55);
  fillLight.position.set(-5.5, 2.5, 5.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xf5c518, 0.45);
  rimLight.position.set(0, 4.5, -6.5);
  scene.add(rimLight);

  // ── 1. HIGH-RESOLUTION PROCEDURAL PRINTED BOOK TEXTURES ──
  function makeFrontCoverTexture() {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1280;
    const g = c.getContext('2d');

    // Matte black cloth hardcover base
    g.fillStyle = '#121212';
    g.fillRect(0, 0, 1024, 1280);

    // Subtle fine woven cloth micro-texture
    g.fillStyle = 'rgba(255,255,255,0.018)';
    for (let y = 0; y < 1280; y += 4) g.fillRect(0, y, 1024, 1);
    g.fillStyle = 'rgba(0,0,0,0.16)';
    for (let x = 0; x < 1024; x += 4) g.fillRect(x, 0, 1, 1280);

    // Subtle spine crease groove along left edge
    const crease = g.createLinearGradient(0, 0, 64, 0);
    crease.addColorStop(0, 'rgba(0,0,0,0.55)');
    crease.addColorStop(0.55, 'rgba(255,255,255,0.06)');
    crease.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = crease;
    g.fillRect(0, 0, 64, 1280);

    // Thin editorial frame accent
    g.strokeStyle = 'rgba(245, 197, 24, 0.28)';
    g.lineWidth = 3;
    g.strokeRect(78, 78, 868, 1124);

    // Top studio label — official lowercase wordmark (the = white, appaxlestudio. = yellow)
    g.font = '900 32px Montserrat, sans-serif';
    g.textAlign = 'left';
    g.fillStyle = '#FFFFFF';
    g.fillText('the', 126, 178);
    const frontTheW = g.measureText('the').width;
    g.fillStyle = '#F5C518';
    g.fillText('appaxlestudio.', 126 + frontTheW, 178);

    // Main bold editorial cover title (generous inner margin inside golden frame)
    g.fillStyle = '#FFFFFF';
    g.font = '900 84px Montserrat, sans-serif';
    g.fillText('GOOD WORK.', 118, 476);
    g.fillText('GOOD PEOPLE.', 118, 584);
    g.fillStyle = '#F5C518';
    g.font = 'italic 900 84px Montserrat, sans-serif';
    g.fillText('GOOD CHAOS.', 118, 692);

    // Crisp divider rule
    g.fillStyle = '#F5C518';
    g.fillRect(118, 770, 140, 6);

    // Bottom supporting text
    g.fillStyle = 'rgba(255, 255, 255, 0.72)';
    g.font = '700 28px Montserrat, sans-serif';
    g.fillText('THE STORY SO FAR.', 118, 1110);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeBackCoverTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 640;
    const g = c.getContext('2d');
    g.fillStyle = '#121212';
    g.fillRect(0, 0, 512, 640);
    g.strokeStyle = 'rgba(245, 197, 24, 0.18)';
    g.lineWidth = 2;
    g.strokeRect(40, 40, 432, 560);

    g.font = '900 22px Montserrat, sans-serif';
    g.textAlign = 'left';
    const backTheW = g.measureText('the').width;
    const backRestW = g.measureText('appaxlestudio.').width;
    const backStartX = 256 - (backTheW + backRestW) / 2;
    g.fillStyle = '#FFFFFF';
    g.fillText('the', backStartX, 308);
    g.fillStyle = '#F5C518';
    g.fillText('appaxlestudio.', backStartX + backTheW, 308);
    g.textAlign = 'center';
    g.fillStyle = 'rgba(255, 255, 255, 0.45)';
    g.font = '600 13px Inter, sans-serif';
    g.fillText('EDITION 01 — CLIENT ARCHIVE', 256, 338);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeSpineTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 1024;
    const g = c.getContext('2d');
    g.fillStyle = '#101010';
    g.fillRect(0, 0, 256, 1024);

    // Subtle spine ribs
    g.fillStyle = 'rgba(245, 197, 24, 0.42)';
    g.fillRect(36, 92, 184, 5);
    g.fillRect(36, 928, 184, 5);

    g.save();
    g.translate(128, 512);
    g.rotate(Math.PI / 2);
    g.font = '900 32px Montserrat, sans-serif';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    const spThe = 'the';
    const spRest = 'appaxlestudio.';
    const spTail = '   —   THE STORY SO FAR.';
    const spW1 = g.measureText(spThe).width;
    const spW2 = g.measureText(spRest).width;
    const spW3 = g.measureText(spTail).width;
    const spStart = -(spW1 + spW2 + spW3) / 2;
    g.fillStyle = '#FFFFFF';
    g.fillText(spThe, spStart, 0);
    g.fillStyle = '#F5C518';
    g.fillText(spRest, spStart + spW1, 0);
    g.fillStyle = 'rgba(245, 197, 24, 0.82)';
    g.fillText(spTail, spStart + spW1 + spW2, 0);
    g.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makePageEdgeTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#EFE9D9';
    g.fillRect(0, 0, 128, 512);
    for (let x = 0; x < 128; x += 3) {
      g.fillStyle = x % 6 === 0 ? 'rgba(20, 18, 14, 0.14)' : 'rgba(255, 255, 255, 0.35)';
      g.fillRect(x, 0, 1, 512);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makePaperSurfaceTexture(isLeftSide, chapterStub) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 640;
    const g = c.getContext('2d');
    g.fillStyle = '#FAF6EC';
    g.fillRect(0, 0, 512, 640);

    // Subtle natural gutter shadow near the spine
    const gx0 = isLeftSide ? 512 : 0;
    const gx1 = isLeftSide ? 410 : 102;
    const gutter = g.createLinearGradient(gx0, 0, gx1, 0);
    gutter.addColorStop(0, 'rgba(13, 13, 13, 0.22)');
    gutter.addColorStop(0.45, 'rgba(13, 13, 13, 0.06)');
    gutter.addColorStop(1, 'rgba(13, 13, 13, 0)');
    g.fillStyle = gutter;
    g.fillRect(0, 0, 512, 640);

    // Optional minimalist editorial layout lines on turning pages so previous chapters feel real
    if (chapterStub) {
      g.fillStyle = 'rgba(13, 13, 13, 0.28)';
      g.font = '700 14px monospace';
      g.fillText(chapterStub, 56, 76);
      g.fillStyle = 'rgba(13, 13, 13, 0.16)';
      g.fillRect(56, 118, 280, 18);
      g.fillRect(56, 148, 220, 18);
      g.fillStyle = 'rgba(245, 197, 24, 0.65)';
      g.fillRect(56, 186, 72, 4);
      g.fillStyle = 'rgba(13, 13, 13, 0.10)';
      for (let i = 0; i < 6; i++) {
        g.fillRect(56, 224 + i * 24, 340 - (i % 3) * 44, 7);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function makeShadowTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(256, 256, 30, 256, 256, 246);
    grad.addColorStop(0, 'rgba(13, 13, 13, 0.36)');
    grad.addColorStop(0.6, 'rgba(13, 13, 13, 0.16)');
    grad.addColorStop(1, 'rgba(13, 13, 13, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    return new THREE.CanvasTexture(c);
  }

  // ── 2. GENUINE 3D HARDCOVER BOOK GEOMETRY ──
  const PW = 2.65;      // Single page/cover width
  const PH = 3.25;      // Book height
  const CT = 0.085;     // Hardcover board thickness
  const PT = 0.34;      // Total paper block thickness
  const SPINE_D = PT + CT * 2;

  const bookWorld = new THREE.Group();
  scene.add(bookWorld);

  const bookRig = new THREE.Group();
  bookWorld.add(bookRig);

  const matteBlackMat = new THREE.MeshStandardMaterial({
    color: 0x0a0a0a,
    roughness: 0.92,
    metalness: 0.04
  });
  const frontCoverMat = new THREE.MeshStandardMaterial({
    map: makeFrontCoverTexture(),
    roughness: 0.68,
    metalness: 0.1
  });
  const backCoverMat = new THREE.MeshStandardMaterial({
    map: makeBackCoverTexture(),
    roughness: 0.72,
    metalness: 0.08
  });
  const spineMat = new THREE.MeshStandardMaterial({
    map: makeSpineTexture(),
    roughness: 0.7,
    metalness: 0.1
  });
  const endpaperLeftMat = new THREE.MeshStandardMaterial({
    map: makePaperSurfaceTexture(true, null),
    roughness: 0.88,
    metalness: 0.02
  });
  const endpaperRightMat = new THREE.MeshStandardMaterial({
    map: makePaperSurfaceTexture(false, null),
    roughness: 0.88,
    metalness: 0.02
  });
  const pageEdgeMat = new THREE.MeshStandardMaterial({
    map: makePageEdgeTexture(),
    roughness: 0.86,
    metalness: 0.02
  });

  // Back hardcover board (slightly larger than paper block for authentic matte-black hardcover overhang)
  const backBoardGeo = new THREE.BoxGeometry(PW + 0.14, PH + 0.14, CT);
  backBoardGeo.translate((PW + 0.14) * 0.5, 0, 0);
  const backBoard = new THREE.Mesh(backBoardGeo, [
    matteBlackMat, matteBlackMat, matteBlackMat, matteBlackMat,
    matteBlackMat, backCoverMat
  ]);
  backBoard.position.set(0, 0, -(PT * 0.5 + CT * 0.5));
  bookRig.add(backBoard);

  // Spine connecting back and front boards
  const spineGeo = new THREE.BoxGeometry(CT, PH + 0.14, SPINE_D);
  const spineMesh = new THREE.Mesh(spineGeo, [
    matteBlackMat, spineMat, matteBlackMat, matteBlackMat, matteBlackMat, matteBlackMat
  ]);
  spineMesh.position.set(-CT * 0.5, 0, 0);
  bookRig.add(spineMesh);

  // Right layered paper block (sits inside back cover)
  const rightBlockGeo = new THREE.BoxGeometry(PW - 0.04, PH - 0.08, PT);
  rightBlockGeo.translate((PW - 0.04) * 0.5, 0, 0);
  const rightBlock = new THREE.Mesh(rightBlockGeo, [
    pageEdgeMat, pageEdgeMat, pageEdgeMat, pageEdgeMat,
    endpaperRightMat, endpaperRightMat
  ]);
  rightBlock.position.set(0, 0, 0);
  bookRig.add(rightBlock);

  // Front hardcover hinged cleanly at the left spine edge
  const frontCoverPivot = new THREE.Group();
  frontCoverPivot.position.set(0, 0, PT * 0.5 + CT * 0.5);
  bookRig.add(frontCoverPivot);

  const frontBoardGeo = new THREE.BoxGeometry(PW + 0.14, PH + 0.14, CT);
  frontBoardGeo.translate((PW + 0.14) * 0.5, 0, 0);
  const frontBoard = new THREE.Mesh(frontBoardGeo, [
    matteBlackMat, matteBlackMat, matteBlackMat, matteBlackMat,
    frontCoverMat, matteBlackMat
  ]);
  frontCoverPivot.add(frontBoard);

  // Left accumulated paper block attached inside the front cover (matches right page height & Z when open)
  const leftBlockGeo = new THREE.BoxGeometry(PW - 0.04, PH - 0.08, PT * 0.56);
  leftBlockGeo.translate((PW - 0.04) * 0.5, 0, -(PT * 0.28 + CT * 0.5 + 0.01));
  const leftBlock = new THREE.Mesh(leftBlockGeo, [
    pageEdgeMat, pageEdgeMat, pageEdgeMat, pageEdgeMat,
    endpaperLeftMat, endpaperLeftMat
  ]);
  leftBlock.scale.z = 0.06;
  frontCoverPivot.add(leftBlock);

  // 4 Independently Deformable Turning Pages (curved vertex bending + corner lift)
  const PAGE_W = PW - 0.12;
  const PAGE_H = PH - 0.16;
  const turningChapters = ['CHAPTER 01 — ARC OPUS', 'CHAPTER 02 — HUNNYBEE', 'CHAPTER 03 — DWARAGAA SAI', 'CHAPTER 04 — MORE CHAOS'];
  const turningPages = turningChapters.map((label, i) => {
    const geo = new THREE.PlaneGeometry(PAGE_W, PAGE_H, 18, 8);
    geo.translate(PAGE_W * 0.5, 0, 0);
    const basePos = new Float32Array(geo.attributes.position.array);
    const mat = new THREE.MeshStandardMaterial({
      map: makePaperSurfaceTexture(false, label),
      roughness: 0.86,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, 0, PT * 0.5 + 0.008 - i * 0.012);
    bookRig.add(mesh);
    return { mesh, geo, basePos, index: i };
  });

  // Grounded soft floating shadow behind/beneath book
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 5.2),
    new THREE.MeshBasicMaterial({
      map: makeShadowTexture(),
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    })
  );
  shadowPlane.position.set(0, -0.35, -1.6);
  scene.add(shadowPlane);

  // ── 3. DYNAMIC CAMERA FRAMING (36-40% Closed Width -> 82-88% Open Spread Width) ──
  let vpW = 1440, vpH = 832;
  let zClosed = 5.4;
  let zOpen = 7.4;

  function resizeBook() {
    if (window.innerWidth <= 768) return;
    const r = sticky.getBoundingClientRect();
    vpW = Math.max(1, Math.round(r.width));
    vpH = Math.max(1, Math.round(r.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(vpW, vpH, false);
    camera.aspect = vpW / vpH;

    const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);

    // Closed camera distance: closed book spans ~37-40% of desktop viewport width & stays fully visible during twirl
    const closedW = PW + 0.14;
    const closedH = PH + 0.22;
    const zClosedW = (closedW * 0.5) / (tanHalfFov * camera.aspect * 0.38);
    const zClosedH = (closedH * 0.5) / (tanHalfFov * 0.72);
    zClosed = Math.max(zClosedW, zClosedH);

    // Open camera distance: full two-page spread spans ~82-88% of viewport width (up to ~1400px max)
    const openW = (PW + 0.14) * 2 + 0.10;
    const openH = PH + 0.20;
    const targetOpenRatio = Math.min(0.87, 1400 / Math.max(1, vpW));
    const zOpenW = (openW * 0.5) / (tanHalfFov * camera.aspect * targetOpenRatio);
    const zOpenH = (openH * 0.5) / (tanHalfFov * 0.84);
    zOpen = Math.max(zOpenW, zOpenH);

    camera.position.set(0, 0.02, zClosed);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  function syncOverlayToOpenPages(openAlpha) {
    if (openAlpha <= 0.01) {
      overlay.style.opacity = '0';
      section.classList.remove('is-open-readable');
      overlay.setAttribute('aria-hidden', 'true');
      return;
    }

    // Project actual opened 3D page corners into screen-space pixels
    bookWorld.updateMatrixWorld(true);
    const tl = new THREE.Vector3(-(PW - 0.12), PH * 0.5 - 0.08, PT * 0.5 + 0.04).applyMatrix4(bookRig.matrixWorld).project(camera);
    const br = new THREE.Vector3(PW - 0.12, -(PH * 0.5 - 0.08), PT * 0.5 + 0.04).applyMatrix4(bookRig.matrixWorld).project(camera);

    const leftPx = (tl.x * 0.5 + 0.5) * vpW;
    const rightPx = (br.x * 0.5 + 0.5) * vpW;
    const topPx = (-tl.y * 0.5 + 0.5) * vpH;
    const botPx = (-br.y * 0.5 + 0.5) * vpH;

    overlay.style.left = `${leftPx.toFixed(1)}px`;
    overlay.style.top = `${topPx.toFixed(1)}px`;
    overlay.style.width = `${Math.max(200, rightPx - leftPx).toFixed(1)}px`;
    overlay.style.height = `${Math.max(180, botPx - topPx).toFixed(1)}px`;
    overlay.style.opacity = openAlpha.toFixed(3);

    const readable = openAlpha > 0.7;
    section.classList.toggle('is-open-readable', readable);
    overlay.setAttribute('aria-hidden', readable ? 'false' : 'true');
  }

  // ── 4. SCROLL CHOREOGRAPHY (0–100% Normalized Progress, Reversible) ──
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function updateTurningPageMesh(pageObj, u) {
    const pos = pageObj.geo.attributes.position;
    const base = pageObj.basePos;
    const count = pos.count;
    const bendAmp = Math.sin(u * Math.PI) * 0.46;
    const cornerAmp = Math.sin(clamp01(u / 0.36) * Math.PI) * 0.24;

    for (let k = 0; k < count; k++) {
      const ix = k * 3;
      const bx = base[ix];
      const by = base[ix + 1];
      const nx = bx / PAGE_W;
      const ny = (by + PAGE_H * 0.5) / PAGE_H;
      const arch = Math.sin(nx * Math.PI) * bendAmp;
      const corner = (nx * nx) * (ny * ny) * cornerAmp;
      const foreshorten = 1 - Math.sin(u * Math.PI) * 0.04 * nx;
      pos.array[ix] = bx * foreshorten;
      pos.array[ix + 1] = by;
      pos.array[ix + 2] = arch + corner;
    }
    pos.needsUpdate = true;
    pageObj.geo.computeVertexNormals();
    pageObj.mesh.rotation.y = -Math.PI * easeInOutCubic(u);
  }

  const qBase = new THREE.Quaternion();
  const eulerTmp = new THREE.Euler(0, 0, 0, 'YXZ');

  let targetScroll = 0;
  let smoothScroll = 0;
  let isInView = false;
  let rafId = null;

  function computeScrollProgress() {
    const rect = section.getBoundingClientRect();
    const stickyH = sticky.offsetHeight || (window.innerHeight - 68);
    const scrollable = Math.max(1, section.offsetHeight - stickyH);
    return clamp01((68 - rect.top) / scrollable);
  }

  function updateBackgroundTypography(p, pEnter, pTwirl, pOpen) {
    // 0-15%: subtle parallax rise; 15-35%: part left/right during twirl; 35-58%: part further & fade completely out
    const fadeOut = 1 - easeOutCubic(clamp01((p - 0.34) / 0.22));
    const supportFade = 1 - easeOutCubic(clamp01((p - 0.28) / 0.18));
    const enterOp = clamp01(0.25 + pEnter * 0.75);

    const headlineOp = enterOp * fadeOut;
    const nextX = -(pTwirl * 9 + pOpen * 22);
    const nextY = (1 - pEnter) * 24 - pTwirl * 10;
    const chapX = (pTwirl * 9 + pOpen * 22);
    const chapY = (1 - pEnter) * 32 + pTwirl * 10;

    if (bgNext) {
      bgNext.style.opacity = headlineOp.toFixed(3);
      bgNext.style.transform = `translate3d(${nextX.toFixed(2)}vw, ${nextY.toFixed(1)}px, 0)`;
    }
    if (bgChapter) {
      bgChapter.style.opacity = headlineOp.toFixed(3);
      bgChapter.style.transform = `translate3d(${chapX.toFixed(2)}vw, ${chapY.toFixed(1)}px, 0)`;
    }
    const supOp = enterOp * supportFade;
    if (bgEyebrow) {
      bgEyebrow.style.opacity = supOp.toFixed(3);
      bgEyebrow.style.transform = `translate3d(0, ${((1 - pEnter) * 12 - pOpen * 18).toFixed(1)}px, 0)`;
    }
    if (bgTwist) {
      bgTwist.style.opacity = supOp.toFixed(3);
      bgTwist.style.transform = `translate3d(0, ${((1 - pEnter) * 14 + pOpen * 18).toFixed(1)}px, 0)`;
    }
    if (bgScroll) {
      bgScroll.style.opacity = supOp.toFixed(3);
      bgScroll.style.transform = `translate3d(0, ${((1 - pEnter) * 14 + pOpen * 18).toFixed(1)}px, 0)`;
    }
  }

  function renderBookAt(p) {
    // Phase 1 (0–15%): Book rises from slightly below into dominant center
    const pEnter = easeOutCubic(clamp01(p / 0.15));
    // Phase 2 (15–35%): Cinematic 360-degree multi-axis twirl
    const pTwirl = easeInOutCubic(clamp01((p - 0.15) / 0.20));
    // Phase 3 (35–50%): Align to reading angle + hardcover opens around spine hinge
    const pOpen = easeInOutCubic(clamp01((p - 0.35) / 0.15));
    // Phase 4 (50–75%): 4 deformable pages turn in coordinated sequence
    const pPages = clamp01((p - 0.50) / 0.25);
    // Phase 5 (75–90%): Settle into flat readable spread + reveal crisp HTML typography
    const pSettle = easeOutCubic(clamp01((p - 0.75) / 0.15));

    // Synchronize oversized background typography behind the 3D book
    updateBackgroundTypography(p, pEnter, pTwirl, pOpen);

    // Smoothly pull camera from closed-book closeup (zClosed) to wide open-spread framing (zOpen)
    camera.position.z = zClosed + (zOpen - zClosed) * pOpen;

    // Vertical rise & dominant scale
    const posY = (1 - pEnter) * -1.45;
    const scale = 0.88 + pEnter * 0.10 + pSettle * 0.02;
    bookWorld.position.set(0, posY, 0);
    bookWorld.scale.setScalar(scale);

    // Shift rig horizontally from closed center (-PW/2) to open two-page center (0)
    bookRig.position.x = -PW * 0.5 * (1 - pOpen);

    // Smooth quaternion multi-axis rotation (3/4 tilt -> 360° twirl -> reading alignment -> settled)
    const rotY = -0.44 * (1 - pOpen) + pTwirl * Math.PI * 2;
    const rotX = 0.22 * (1 - pOpen) + Math.sin(pTwirl * Math.PI * 2) * 0.24 + pOpen * (0.14 * (1 - pSettle) + 0.03 * pSettle);
    const rotZ = -0.06 * (1 - pOpen) + Math.sin(pTwirl * Math.PI) * 0.15 * (1 - pOpen);
    eulerTmp.set(rotX, rotY, rotZ, 'YXZ');
    qBase.setFromEuler(eulerTmp);
    bookWorld.quaternion.copy(qBase);

    // Front hardcover swings open around spine hinge and lays flat at back-cover Z depth
    const coverAngle = -Math.PI * 0.995 * pOpen;
    frontCoverPivot.rotation.y = coverAngle;
    const closedPivotZ = PT * 0.5 + CT * 0.5;
    const openPivotZ = -(PT * 0.5 + CT * 0.5);
    frontCoverPivot.position.z = closedPivotZ + (openPivotZ - closedPivotZ) * pOpen;
    spineMesh.position.z = openPivotZ * pOpen;
    spineMesh.scale.z = 1 - pOpen * 0.82;

    // Transfer paper thickness subtly from right block to left block as pages turn
    leftBlock.scale.z = 0.08 + pPages * 0.92;
    rightBlock.scale.z = 1 - pPages * 0.42;
    rightBlock.position.z = -pPages * PT * 0.21;

    // Update 4 staggered deformable turning pages (hand off cleanly to spotless left page when settled)
    const nPages = turningPages.length;
    for (let i = 0; i < nPages; i++) {
      const start = i * 0.17;
      const dur = 0.48;
      const u = clamp01((pPages - start) / dur);
      const pg = turningPages[i];
      pg.mesh.visible = pOpen > 0.28 && p < 0.78;
      if (pg.mesh.visible) {
        updateTurningPageMesh(pg, u);
        // Subtle Z stacking order so flipped pages rest cleanly on left stack
        pg.mesh.position.z = PT * 0.5 + 0.012 - (u > 0.5 ? (nPages - i) * 0.008 : i * 0.008);
      }
    }

    // Floating grounded shadow response
    shadowPlane.position.y = -0.32 + posY * 0.4;
    shadowPlane.scale.set(0.62 + pOpen * 0.48, 0.72 + pOpen * 0.26, 1);
    shadowPlane.material.opacity = 0.15 + pEnter * 0.38;

    renderer.render(scene, camera);

    // Reveal sharp HTML two-page editorial copy & CTA once settled (78–92%)
    const overlayAlpha = clamp01((p - 0.78) / 0.12);
    syncOverlayToOpenPages(overlayAlpha);
  }

  function animate() {
    if (!isInView || window.innerWidth <= 768) {
      rafId = null;
      return;
    }

    const diff = targetScroll - smoothScroll;
    if (Math.abs(diff) > 0.0004) {
      smoothScroll += diff * 0.14;
      renderBookAt(smoothScroll);
      rafId = requestAnimationFrame(animate);
    } else {
      smoothScroll = targetScroll;
      renderBookAt(smoothScroll);
      rafId = null;
    }
  }

  function onScroll() {
    if (window.innerWidth <= 768) return;
    targetScroll = computeScrollProgress();
    if (!rafId && isInView) {
      rafId = requestAnimationFrame(animate);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    resizeBook();
    targetScroll = computeScrollProgress();
    smoothScroll = targetScroll;
    if (window.innerWidth > 768) renderBookAt(smoothScroll);
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        isInView = entry.isIntersecting;
        if (isInView && window.innerWidth > 768) {
          resizeBook();
          targetScroll = computeScrollProgress();
          smoothScroll = targetScroll;
          renderBookAt(smoothScroll);
        }
      });
    }, { rootMargin: '200px 0px' });
    io.observe(section);
  } else {
    isInView = true;
  }

  // Physical Spread Micro-Interactions: Polaroid Perspective Tilt + Page-Corner Curl
  const polaroid = document.getElementById('uc-polaroid');
  const cornerCurl = document.getElementById('uc-corner-curl');
  const rightPage = overlay.querySelector('.uc-page--right');

  if (polaroid) {
    polaroid.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = polaroid.getBoundingClientRect();
      const nx = ((e.clientX - (r.left + r.width * 0.5)) / (r.width * 0.5));
      const ny = ((e.clientY - (r.top + r.height * 0.5)) / (r.height * 0.5));
      polaroid.classList.add('is-tilting');
      polaroid.style.transform = `rotate(2.4deg) rotateX(${(-ny * 7.5).toFixed(2)}deg) rotateY(${(nx * 7.5).toFixed(2)}deg) translateY(-2px)`;
    });
    polaroid.addEventListener('pointerleave', () => {
      polaroid.classList.remove('is-tilting');
      polaroid.style.transform = '';
    });
  }

  if (rightPage && cornerCurl) {
    rightPage.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = rightPage.getBoundingClientRect();
      const distCorner = Math.hypot(r.right - e.clientX, r.bottom - e.clientY);
      cornerCurl.classList.toggle('is-curled', distCorner < 115);
    });
    rightPage.addEventListener('pointerleave', () => {
      cornerCurl.classList.remove('is-curled');
    });
  }

  resizeBook();
  targetScroll = computeScrollProgress();
  smoothScroll = targetScroll;
  if (window.innerWidth > 768) renderBookAt(smoothScroll);
})();

// ░░ TEAM HERO — INSIDE THE APPAXLE BRAIN (team.html) ░░
(function initInsideAppaxleBrain() {
  const hero = document.getElementById('team-text-hero');
  if (!hero || !hero.classList.contains('team-brain-hero')) return;

  const blackMask = document.getElementById('ib-black-mask');
  const headingLayer = document.getElementById('ib-heading-layer');
  const trigger = document.getElementById('ib-team-trigger');
  const stage = document.getElementById('ib-stage');
  const interior = document.getElementById('ib-interior');
  const gatePersp = document.getElementById('ib-gate-perspective');
  const doorLeft = document.getElementById('ib-door-left');
  const doorRight = document.getElementById('ib-door-right');
  const shadeLeft = document.getElementById('ib-shade-left');
  const shadeRight = document.getElementById('ib-shade-right');

  const whatIfBtn = document.getElementById('ib-whatif-btn');
  const nodes = Array.from(hero.querySelectorAll('.ib-node'));
  const connPaths = Array.from(hero.querySelectorAll('.ib-conn-path'));
  const connPulses = Array.from(hero.querySelectorAll('.ib-conn-pulse'));
  const connDots = Array.from(hero.querySelectorAll('.ib-conn-dot'));

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // Pre-measure SVG path lengths for crisp stroke-dashoffset drawing & travelling pulse
  const pathLengths = connPaths.map(p => {
    let len = 180;
    try { len = Math.ceil(p.getTotalLength()); } catch { }
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
    return len;
  });
  connPulses.forEach((p, i) => {
    const len = pathLengths[i] || 180;
    p.style.strokeDasharray = `22 ${len + 40}`;
    p.style.strokeDashoffset = `${len + 22}`;
  });

  // ── 1. GATE ENTRANCE TIMELINE (0..1) + CLOCKWISE THOUGHT-MAP TIMELINE (0..1) ──
  let progress = 0;
  let targetProgress = 0;
  let isEngaged = false;
  let isInViewport = true;

  let mapProgress = 0;       // 0 = only WHAT IF?, 1 = all 5 clockwise thoughts + lines settled
  let mapTarget = 0;
  let thoughtsTriggered = false; // triggers once per entrance
  let autoThoughtTimer = null;

  let rafId = null;
  let lastTime = performance.now();
  let tiltX = 0, tiltY = 0, tTiltX = 0, tTiltY = 0;

  function renderThoughtMap(mp) {
    // 0.00 - 0.14: WHAT IF? subtly enlarges
    const scaleBoost = 1 + easeOutCubic(clamp01(mp / 0.14)) * 0.065;

    // 5 clockwise thoughts spaced cleanly at ~200ms intervals (0.16 * 1250ms = 200ms)
    const starts = [0.04, 0.20, 0.36, 0.52, 0.68];
    const dur = 0.22;

    for (let i = 0; i < 5; i++) {
      const u = clamp01((mp - starts[i]) / dur);
      const drawU = easeOutCubic(clamp01(u / 0.65));
      const len = pathLengths[i] || 180;

      // Solid yellow curved path draws smoothly from WHAT IF? outward to endpoint
      if (connPaths[i]) {
        connPaths[i].style.opacity = drawU > 0.01 ? '1' : '0';
        connPaths[i].style.strokeDashoffset = (len * (1 - drawU)).toFixed(2);
      }

      // Subtle travelling yellow pulse along path during initial forward reveal
      if (connPulses[i]) {
        if (mapTarget === 1 && u > 0.02 && u < 0.96) {
          connPulses[i].style.opacity = (Math.sin(u * Math.PI) * 0.95).toFixed(3);
          connPulses[i].style.strokeDashoffset = ((1 - u) * (len + 22) - 18).toFixed(2);
        } else {
          connPulses[i].style.opacity = '0';
        }
      }

      // Yellow circular endpoint + corresponding thought heading & subtitle
      const dotReady = u >= 0.40;
      if (connDots[i]) connDots[i].classList.toggle('is-visible', dotReady);
      if (nodes[i]) nodes[i].classList.toggle('is-shown', u >= 0.45);
    }

    // Apply WHAT IF? subtle scale + cursor 3D perspective tilt
    if (whatIfBtn && !prefersReducedMotion) {
      if (thoughtsTriggered || mp > 0.01) {
        whatIfBtn.style.transform = `scale(${scaleBoost.toFixed(3)}) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      } else {
        whatIfBtn.style.transform = '';
      }
    }
  }

  function renderTimeline(p) {
    // Phase 1: Expanding smooth black aperture mask behind Team. (Zero pixels)
    const maskU = easeInOutCubic(clamp01(p / 0.30));
    if (blackMask) {
      blackMask.style.clipPath = `circle(${(maskU * 145).toFixed(2)}% at 50% 60%)`;
    }

    const textScale = 1 + easeOutCubic(clamp01(p / 0.26)) * 0.36;
    const textOp = clamp01(1 - (p - 0.06) / 0.20);
    if (headingLayer) {
      headingLayer.style.opacity = textOp.toFixed(3);
      headingLayer.style.transform = `scale(${textScale.toFixed(3)})`;
    }
    if (trigger) {
      trigger.style.letterSpacing = `${(easeOutCubic(clamp01(p / 0.24)) * 0.08).toFixed(3)}em`;
    }

    // Phase 2: Realistic 3D industrial yellow double gate opens INWARDS
    const stageOp = clamp01((p - 0.22) / 0.14);
    if (stage) stage.style.opacity = stageOp.toFixed(3);

    const gateEnter = easeOutCubic(clamp01((p - 0.22) / 0.20));
    const gateOpen = easeInOutCubic(clamp01((p - 0.44) / 0.34));
    const gateFade = 1 - clamp01((p - 0.74) / 0.14);

    if (gatePersp) {
      const camZoom = 0.92 + gateEnter * 0.08 + gateOpen * 0.16;
      gatePersp.style.opacity = (gateEnter * gateFade).toFixed(3);
      gatePersp.style.transform = `scale(${camZoom.toFixed(3)})`;
    }

    const angle = gateOpen * 86;
    if (doorLeft) doorLeft.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
    if (doorRight) doorRight.style.transform = `rotateY(${(-angle).toFixed(2)}deg)`;
    const shadeOp = gateOpen * 0.64;
    if (shadeLeft) shadeLeft.style.opacity = shadeOp.toFixed(3);
    if (shadeRight) shadeRight.style.opacity = shadeOp.toFixed(3);

    // Phase 3: Matte-black interior approaches cleanly
    const intU = easeOutCubic(clamp01((p - 0.56) / 0.32));
    if (interior) {
      interior.style.opacity = intU.toFixed(3);
      interior.style.transform = `scale(${(0.90 + intU * 0.10).toFixed(3)})`;
    }

    tiltX += (tTiltX - tiltX) * 0.11;
    tiltY += (tTiltY - tiltY) * 0.11;
    renderThoughtMap(mapProgress);
  }

  function step(now) {
    const dt = Math.min(48, Math.max(8, now - lastTime));
    lastTime = now;

    // On reverse exit: retract thoughts in reverse clockwise order first, then close gate smoothly
    if (targetProgress === 0 && mapProgress > 0.001) {
      mapProgress = Math.max(0, mapProgress - dt / 680);
    } else {
      if (progress !== targetProgress) {
        const dur = targetProgress > progress ? 2400 : 1400;
        const delta = dt / dur;
        progress = targetProgress > progress ? Math.min(1, progress + delta) : Math.max(0, progress - delta);
      }
      if (mapProgress !== mapTarget) {
        const mdur = mapTarget > mapProgress ? 1250 : 620;
        const mdelta = dt / mdur;
        mapProgress = mapTarget > mapProgress ? Math.min(1, mapProgress + mdelta) : Math.max(0, mapProgress - mdelta);
      }
    }

    // Automatically reveal the 5 clockwise thoughts 300ms after the doors finish opening (once per entrance)
    if (isEngaged && targetProgress === 1 && progress >= 0.999 && !thoughtsTriggered && !autoThoughtTimer) {
      autoThoughtTimer = setTimeout(() => {
        autoThoughtTimer = null;
        triggerThoughtSequence();
      }, 300);
    }

    renderTimeline(progress);

    const tiltMoving = isEngaged && (Math.abs(tTiltX - tiltX) > 0.05 || Math.abs(tTiltY - tiltY) > 0.05);
    const keepGoing =
      isInViewport &&
      (Math.abs(targetProgress - progress) > 0.001 || Math.abs(mapTarget - mapProgress) > 0.001 || tiltMoving);

    if (keepGoing) {
      rafId = requestAnimationFrame(step);
    } else {
      progress = targetProgress;
      mapProgress = mapTarget;
      renderTimeline(progress);
      rafId = null;
    }
  }

  function ensureRaf() {
    if (!rafId && isInViewport) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  function triggerThoughtSequence() {
    if (!isEngaged || thoughtsTriggered || progress < 0.72) return;
    thoughtsTriggered = true;
    mapTarget = 1;
    hero.classList.add('is-thoughts-open');
    if (prefersReducedMotion) {
      mapProgress = 1;
      renderTimeline(progress);
      return;
    }
    ensureRaf();
  }

  function activateBrain() {
    if (isEngaged && targetProgress === 1) return;
    isEngaged = true;
    targetProgress = 1;
    hero.classList.add('is-engaged');
    if (stage) stage.setAttribute('aria-hidden', 'false');
    if (prefersReducedMotion) {
      progress = 1;
      thoughtsTriggered = true;
      mapTarget = 1;
      mapProgress = 1;
      hero.classList.add('is-thoughts-open');
      renderTimeline(1);
      return;
    }
    ensureRaf();
  }

  function deactivateBrain() {
    if (autoThoughtTimer) {
      clearTimeout(autoThoughtTimer);
      autoThoughtTimer = null;
    }
    if (!isEngaged && targetProgress === 0) return;
    isEngaged = false;
    targetProgress = 0;
    thoughtsTriggered = false;
    mapTarget = 0;
    tTiltX = 0;
    tTiltY = 0;
    hero.classList.remove('is-engaged', 'is-thoughts-open');
    if (stage) stage.setAttribute('aria-hidden', 'true');
    if (prefersReducedMotion) {
      progress = 0;
      mapProgress = 0;
      renderTimeline(0);
      return;
    }
    ensureRaf();
  }

  // Trigger on Team. hover/tap/keyboard
  if (trigger) {
    if (isFinePointer) {
      trigger.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'touch') activateBrain();
      });
    }
    trigger.addEventListener('click', e => {
      e.stopPropagation();
      activateBrain();
    });
    trigger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateBrain();
      }
    });
  }

  // Allow touch devices to tap the open dark stage to exit and reset cleanly
  if (stage) {
    stage.addEventListener('click', e => {
      if (!isEngaged) return;
      if (!isFinePointer && progress >= 0.95) {
        deactivateBrain();
      }
    });
  }

  if (isFinePointer) {
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !isEngaged) return;
      const r = hero.getBoundingClientRect();
      const nx = clamp((e.clientX - (r.left + r.width * 0.5)) / (r.width * 0.45), -1, 1);
      const ny = clamp((e.clientY - (r.top + r.height * 0.5)) / (r.height * 0.45), -1, 1);
      tTiltY = nx * 12;
      tTiltX = -ny * 9;
      ensureRaf();
    });

    hero.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'touch' && progress > 0.12 && targetProgress === 0) activateBrain();
    });

    hero.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') return;
      if (!isEngaged && progress <= 0.01) return;
      deactivateBrain();
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isEngaged) deactivateBrain();
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        isInViewport = entry.isIntersecting;
        if (isInViewport && (Math.abs(targetProgress - progress) > 0.001 || Math.abs(mapTarget - mapProgress) > 0.001)) {
          ensureRaf();
        }
      });
    }, { threshold: 0.05 });
    io.observe(hero);
  }

  renderTimeline(0);
})();

// ░░ TEAM MEMBER SHOWCASE — EDITORIAL CHARACTER POSTERS (team.html) ░░
(function initCrewPosters() {
  const grid = document.getElementById('crew-poster-grid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('[data-poster-card]'));
  if (!cards.length) return;

  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setCardActive(card, active) {
    card.classList.toggle('is-active', active);
    card.setAttribute('aria-expanded', active ? 'true' : 'false');
    if (!active) {
      const wrap = card.querySelector('.poster-portrait-wrap');
      if (wrap) {
        wrap.style.setProperty('--px', '0px');
        wrap.style.setProperty('--py', '0px');
      }
    }
  }

  function closeAllExcept(activeCard) {
    cards.forEach(c => {
      if (c !== activeCard && c.classList.contains('is-active')) {
        setCardActive(c, false);
      }
    });
  }

  cards.forEach(card => {
    const portraitWrap = card.querySelector('.poster-portrait-wrap');
    let rafId = null;

    if (isFinePointer) {
      card.addEventListener('pointerenter', e => {
        if (e.pointerType === 'touch') return;
        setCardActive(card, true);
      });

      card.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch' || prefersReducedMotion || !portraitWrap) return;
        if (rafId) return;
        const cx = e.clientX;
        const cy = e.clientY;
        rafId = requestAnimationFrame(() => {
          rafId = null;
          const r = card.getBoundingClientRect();
          const nx = ((cx - r.left) / r.width) * 2 - 1;
          const ny = ((cy - r.top) / r.height) * 2 - 1;
          portraitWrap.style.setProperty('--px', `${(nx * 6.5).toFixed(1)}px`);
          portraitWrap.style.setProperty('--py', `${(ny * 4.5).toFixed(1)}px`);
        });
      });

      card.addEventListener('pointerleave', e => {
        if (e.pointerType === 'touch') return;
        setCardActive(card, false);
      });
    }

    card.addEventListener('click', () => {
      const willOpen = !card.classList.contains('is-active');
      if (willOpen) closeAllExcept(card);
      setCardActive(card, willOpen);
    });

    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const willOpen = !card.classList.contains('is-active');
        if (willOpen) closeAllExcept(card);
        setCardActive(card, willOpen);
      }
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      cards.forEach(c => setCardActive(c, false));
    }
  });
})();
