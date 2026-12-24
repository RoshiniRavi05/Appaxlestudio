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

  const DEFAULT_BTN_LABEL = submitLabel ? submitLabel.textContent : 'Send Message →';
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let isLaunching = false;
  let hasSubmitted = false;
  let stageTimers = [];
  let stateTimer = null;
  let typingTimer = null;
  let lastTypeReactAt = 0;
  let hasEnteredOnce = false;
  let isBunnySad = false;

  function clearStageTimers() {
    stageTimers.forEach(id => clearTimeout(id));
    stageTimers = [];
  }

  function setMascotState(state) {
    if (!bunnyEl) return;
    bunnyEl.setAttribute('data-state', state);
  }

  function setBunnyGaze(x, y, tiltDeg) {
    if (!bunnyEl) return;
    const cx = Math.max(-2.6, Math.min(2.6, x));
    const cy = Math.max(-2.2, Math.min(2.6, y));
    bunnyEl.style.setProperty('--look-x', `${cx.toFixed(2)}px`);
    bunnyEl.style.setProperty('--look-y', `${cy.toFixed(2)}px`);
    bunnyEl.style.setProperty('--head-tilt', `${tiltDeg.toFixed(2)}deg`);
  }

  function setBunnyIdle() {
    if (!bunnyEl) return;
    bunnyEl.classList.remove('is-concerned', 'is-nodding');
    setMascotState(prefersReducedMotion ? 'happy' : 'idle');
  }

  function triggerMascotWelcome() {
    if (!bunnyEl) return;
    clearTimeout(stateTimer);
    isBunnySad = false;
    bunnyEl.classList.add('is-entered');
    bunnyEl.classList.remove('is-concerned', 'is-nodding');
    setBunnyGaze(0, 0, 0);
    setMascotState('peeking');

    if (prefersReducedMotion) return;
    stateTimer = setTimeout(() => {
      if (!isBunnySad && !isLaunching && !bunnyEl.classList.contains('is-concerned')) {
        setBunnyIdle();
      }
    }, 1250);
  }

  function triggerBunnyExcited() {
    if (!bunnyEl) return;
    clearTimeout(stateTimer);
    isBunnySad = false;
    bunnyEl.classList.add('is-entered');
    bunnyEl.classList.remove('is-concerned', 'is-nodding');
    setMascotState('excited');

    if (prefersReducedMotion) return;
    stateTimer = setTimeout(() => {
      if (!isBunnySad && !isLaunching && !bunnyEl.classList.contains('is-concerned')) {
        setBunnyIdle();
      }
    }, 950);
  }

  function setBunnySad(sad) {
    if (!bunnyEl || isBunnySad === sad) return;
    // After successful submission, wave goodbye instead of getting sad
    if (sad && hasSubmitted) {
      clearTimeout(stateTimer);
      setBunnyGaze(0, 0, 4);
      setMascotState('goodbye');
      return;
    }

    isBunnySad = sad;
    clearTimeout(stateTimer);

    if (sad) {
      bunnyEl.classList.remove('is-concerned', 'is-nodding');
      setBunnyGaze(0, 2.2, -4);
      setMascotState('sad');
    } else {
      setBunnyGaze(0, 0, 0);
      triggerBunnyExcited();
    }
  }

  function setBunnyConcerned(concerned) {
    if (!bunnyEl) return;
    clearTimeout(stateTimer);
    if (concerned) {
      bunnyEl.classList.remove('is-nodding');
      void bunnyEl.offsetWidth;
      bunnyEl.classList.add('is-concerned');
    } else {
      bunnyEl.classList.remove('is-concerned');
      if (!isBunnySad && !isLaunching) {
        setBunnyIdle();
      }
    }
  }

  function triggerBunnyCelebrate() {
    if (!bunnyEl) return;
    hasSubmitted = true;
    clearTimeout(stateTimer);
    isBunnySad = false;
    setBunnyGaze(0, -1.5, 0);
    bunnyEl.classList.remove('is-concerned', 'is-nodding');
    setMascotState('celebrating');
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
  }

  // Hovering Submit Button -> Visibly Excited Anticipation
  if (submitBtn && bunnyEl && isFinePointer) {
    submitBtn.addEventListener('mouseenter', () => {
      if (isLaunching || isBunnySad) return;
      setBunnyGaze(0.5, 2.2, 2);
      setMascotState('excited');
    });
    submitBtn.addEventListener('mouseleave', () => {
      if (isLaunching || isBunnySad) return;
      setBunnyIdle();
    });
  }

  // Subtle curiosity on field focus + approving nod on typing
  const fieldLookMap = [
    { id: 'cf-name', x: -1.6, y: 2.2, tilt: -5 },
    { id: 'cf-email', x: 2.2, y: 2.0, tilt: 4.5 },
    { id: 'cf-service', x: 0.4, y: 2.4, tilt: 2 },
    { id: 'cf-message', x: 0, y: 2.6, tilt: -2 }
  ];

  fieldLookMap.forEach(({ id, x, y, tilt }) => {
    const field = document.getElementById(id);
    if (!field) return;

    field.addEventListener('focus', () => {
      if (isLaunching) return;
      if (isBunnySad) setBunnySad(false);
      setMascotState('curious');
      setBunnyGaze(x, y, tilt);
    });

    field.addEventListener('blur', () => {
      setTimeout(() => {
        if (!form.contains(document.activeElement) && !isBunnySad && !isLaunching) {
          setBunnyGaze(0, 0, 0);
          setBunnyIdle();
        }
      }, 40);
    });

    const onEngage = () => {
      hideErrorBanner();
      if (bunnyEl && bunnyEl.classList.contains('is-concerned')) {
        setBunnyConcerned(false);
      }
      if (!bunnyEl || prefersReducedMotion || isLaunching || isBunnySad) return;

      const now = performance.now();
      if (now - lastTypeReactAt > 1400) {
        lastTypeReactAt = now;
        clearTimeout(typingTimer);
        bunnyEl.classList.remove('is-nodding');
        void bunnyEl.offsetWidth;
        bunnyEl.classList.add('is-nodding');
        typingTimer = setTimeout(() => {
          bunnyEl.classList.remove('is-nodding');
        }, 440);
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
    }, 460));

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

  // 3. Accordion, 3D Card Tilt, Mini-Demo Parallax & Mobile Tap Expansion
  function resetCardTransforms(card) {
    card.classList.remove('is-tilting');
    card.style.setProperty('--sp-rx', '0deg');
    card.style.setProperty('--sp-ry', '0deg');
    card.style.setProperty('--sp-sx', '7px');
    card.style.setProperty('--sp-sy', '7px');
    card.style.setProperty('--demo-px', '0px');
    card.style.setProperty('--demo-py', '0px');
  }

  function setDesktopActiveCard(activeCard) {
    const activeRow = activeCard ? activeCard.closest('.sp-accordion') : null;
    accordions.forEach(row => {
      row.classList.toggle('has-active', row === activeRow);
    });
    cards.forEach(card => {
      const isCurrent = card === activeCard;
      card.classList.toggle('is-active', isCurrent);
      if (!isCurrent) resetCardTransforms(card);
    });
  }

  cards.forEach(card => {
    let cardTiltRaf = null;

    if (isFinePointer) {
      card.addEventListener('mouseenter', () => {
        if (window.innerWidth > 980) {
          setDesktopActiveCard(card);
        }
      });

      card.addEventListener('focusin', () => {
        if (window.innerWidth > 980) {
          setDesktopActiveCard(card);
        }
      });

      if (!prefersReducedMotion) {
        card.addEventListener('mousemove', e => {
          if (window.innerWidth <= 980) return;
          const cx = e.clientX;
          const cy = e.clientY;
          if (cardTiltRaf) return;

          cardTiltRaf = requestAnimationFrame(() => {
            cardTiltRaf = null;
            if (window.innerWidth <= 980) return;
            const rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const nx = Math.max(-1, Math.min(1, ((cx - rect.left) / rect.width) * 2 - 1));
            const ny = Math.max(-1, Math.min(1, ((cy - rect.top) / rect.height) * 2 - 1));

            const rx = (-ny * 3.0).toFixed(2);
            const ry = (nx * 3.2).toFixed(2);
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

      card.addEventListener('mouseleave', () => {
        resetCardTransforms(card);
      });
    }

    // Mobile & Tablet Tap-to-Expand (does not hijack CTA link clicks)
    card.addEventListener('click', e => {
      if (e.target.closest('a, button')) return;
      if (window.innerWidth > 980 && isFinePointer) return;

      const nextExpanded = !card.classList.contains('is-expanded');
      cards.forEach(c => c.classList.remove('is-expanded'));
      if (nextExpanded) {
        card.classList.add('is-expanded');
      }
    });
  });

  accordions.forEach(row => {
    if (!isFinePointer) return;
    row.addEventListener('mouseleave', () => {
      if (window.innerWidth > 980) {
        setDesktopActiveCard(null);
      }
    });
    row.addEventListener('focusout', () => {
      setTimeout(() => {
        if (!row.contains(document.activeElement) && window.innerWidth > 980) {
          setDesktopActiveCard(null);
        }
      }, 30);
    });
  });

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
  const modalGallery = document.getElementById('bento-modal-gallery');
  const modalCloseBtn = document.getElementById('bento-modal-close');

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const projects = [
    {
      code: '01 / ARCOPUS',
      title: 'Arcopus — Custom Clothing Brand',
      meta: ['E-commerce', 'Fashion', '2025'],
      desc: 'High-contrast monochrome fashion storefront crafted around bold lookbook photography, sharp editorial typography, and seamless product discovery.',
      note: '',
      images: [
        { src: 'arcopus-preview.png', alt: 'Arcopus storefront primary view' },
        { src: 'arcopus-preview-hover.png', alt: 'Arcopus storefront alternate view' }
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
      code: '03 / LUXE STORE',
      title: 'Luxe Store — E-Commerce Platform',
      meta: ['E-commerce', 'Web Development', '2025'],
      desc: 'Minimalist deep-green e-commerce platform concept built for clean product curation and fast, effortless checkout.',
      note: 'Conceptual presentation visual shown — authentic client website screenshots will be added once published.',
      images: [
        { src: 'luxe-bento.jpg', alt: 'Luxe Store green e-commerce conceptual presentation' }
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

  function renderProject(idx) {
    const item = projects[idx];
    if (!item) return;
    if (modalCode) modalCode.textContent = item.code;
    if (modalTitle) modalTitle.textContent = item.title;
    if (modalDesc) modalDesc.textContent = item.desc;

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

    if (modalGallery) {
      modalGallery.textContent = '';
      item.images.forEach(imgInfo => {
        const img = document.createElement('img');
        img.src = imgInfo.src;
        img.alt = imgInfo.alt;
        img.loading = 'lazy';
        modalGallery.appendChild(img);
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

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeProject();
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

  const combinations = [
    { top: 'WE MAKE', bottom: 'GOOD TROUBLE.' },
    { top: 'WE THINK', bottom: 'BEYOND ORDINARY.' },
    { top: 'WE CREATE', bottom: 'THE UNEXPECTED.' }
  ];

  function updateAccessibleLabel(combo) {
    const label = `${combo.top} ${combo.bottom}`;
    if (srText) srText.textContent = label;
    if (heroTitle) heroTitle.setAttribute('aria-label', label);
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotionQuery.matches) {
    const initial = combinations[0];
    line1T1.textContent = '';
    line1T1.style.opacity = '0';
    line1T2.textContent = initial.top;
    line1T2.style.opacity = '1';
    line1T2.style.filter = 'none';

    line2T1.textContent = '';
    line2T1.style.opacity = '0';
    line2T2.textContent = initial.bottom;
    line2T2.style.opacity = '1';
    line2T2.style.filter = 'none';

    updateAccessibleLabel(initial);
    return;
  }

  const morphTime = 0.75;
  const cooldownTime = 3.0;

  let comboIndex = 0;
  let lastTime = performance.now();
  let morph = 0;
  let cooldown = cooldownTime;
  let rafId = null;
  let isVisible = true;

  // Render Combination 1 cleanly at 100% on initial load
  const lastCombo = combinations[combinations.length - 1];
  const firstCombo = combinations[0];
  line1T1.textContent = lastCombo.top;
  line1T2.textContent = firstCombo.top;
  line2T1.textContent = lastCombo.bottom;
  line2T2.textContent = firstCombo.bottom;
  line1T1.style.filter = '';
  line1T1.style.opacity = '0%';
  line1T2.style.filter = '';
  line1T2.style.opacity = '100%';
  line2T1.style.filter = '';
  line2T1.style.opacity = '0%';
  line2T2.style.filter = '';
  line2T2.style.opacity = '100%';
  updateAccessibleLabel(firstCombo);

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
    const current = combinations[comboIndex % combinations.length];
    const next = combinations[(comboIndex + 1) % combinations.length];

    applyPairMorph(line1T1, line1T2, current.top, next.top, fraction);
    applyPairMorph(line2T1, line2T2, current.bottom, next.bottom, fraction);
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
      line1T1.style.opacity = '0%';
      line2T1.style.opacity = '0%';
      comboIndex = (comboIndex + 1) % combinations.length;
      updateAccessibleLabel(combinations[comboIndex]);
    }
  }

  function doCooldown() {
    morph = 0;
    const current = combinations[comboIndex % combinations.length];
    line1T2.textContent = current.top;
    line1T2.style.filter = '';
    line1T2.style.opacity = '100%';
    line1T1.style.filter = '';
    line1T1.style.opacity = '0%';

    line2T2.textContent = current.bottom;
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
        const current = combinations[comboIndex % combinations.length];
        const next = combinations[(comboIndex + 1) % combinations.length];
        line1T1.textContent = current.top;
        line1T2.textContent = next.top;
        line2T1.textContent = current.bottom;
        line2T2.textContent = next.bottom;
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

// ░░ CLIENTS HERO: MAGNETIC TYPOGRAPHY + HANDSHAKE ILLUSTRATION (clients.html) ░░
(function initClientsHandshakeHero() {
  const hero = document.getElementById('clients-hero');
  if (!hero || !hero.classList.contains('clients-handshake-hero')) return;

  const eyebrow = document.getElementById('ch-eyebrow');
  const partnerTrigger = document.getElementById('ch-partner-trigger');
  const handshakeStage = document.getElementById('ch-handshake-stage');
  const letters = Array.from(hero.querySelectorAll('.ch-letter'));

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Assign staggered entrance delays to each letter in "Partner With."
  letters.forEach((el, i) => {
    el.style.setProperty('--enter-delay', `${(0.24 + i * 0.028).toFixed(3)}s`);
  });

  // 1. One-shot Hero Entrance Sequence
  function scrambleEyebrow(el) {
    if (!el || prefersReducedMotion) return;
    const finalText = el.getAttribute('data-text') || 'OUR CLIENTS';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ//';
    let frame = 0;
    const totalFrames = 14;
    const timer = setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / totalFrames) * finalText.length);
      el.textContent = finalText
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < revealed) return ch;
          return chars[(Math.random() * chars.length) | 0];
        })
        .join('');
      if (frame >= totalFrames) {
        clearInterval(timer);
        el.textContent = finalText;
      }
    }, 28);
  }

  if (prefersReducedMotion) {
    hero.classList.add('ch-entered', 'ch-magnetic-ready');
  } else {
    requestAnimationFrame(() => {
      hero.classList.add('ch-entered');
      scrambleEyebrow(eyebrow);
      setTimeout(() => {
        hero.classList.add('ch-magnetic-ready');
      }, 920);
    });
  }

  // 2. Magnetic Typography Physics on "Partner With."
  const RADIUS = 128;
  const MAX_DX = 12;
  const MAX_DY = 15;
  const MAX_ROT = 8;
  const MAX_SCALE = 1.08;

  const letterStates = letters.map(el => ({
    el,
    x: 0,
    y: 0,
    rot: 0,
    scale: 1,
    tx: 0,
    ty: 0,
    trot: 0,
    tscale: 1
  }));

  let pointerInside = false;
  let pointerX = 0;
  let pointerY = 0;
  let rafId = null;

  function stepMagnetic() {
    let stillMoving = false;
    if (hero.classList.contains('ch-magnetic-ready')) {
      for (let i = 0; i < letterStates.length; i++) {
        const st = letterStates[i];
        if (pointerInside) {
          const rect = st.el.getBoundingClientRect();
          const cx = rect.left + rect.width / 2 - st.x;
          const cy = rect.top + rect.height / 2 - st.y;
          const dx = cx - pointerX;
          const dy = cy - pointerY;
          const dist = Math.hypot(dx, dy);

          if (dist < RADIUS && dist > 0.1) {
            const strength = Math.pow(1 - dist / RADIUS, 1.45);
            st.tx = Math.max(-MAX_DX, Math.min(MAX_DX, (dx / dist) * MAX_DX * strength));
            st.ty = Math.max(-MAX_DY, Math.min(MAX_DY, (dy / dist) * MAX_DY * strength));
            st.trot = Math.max(-MAX_ROT, Math.min(MAX_ROT, (dx / RADIUS) * MAX_ROT * strength * 1.4));
            st.tscale = 1 + (MAX_SCALE - 1) * strength;
          } else {
            st.tx = 0;
            st.ty = 0;
            st.trot = 0;
            st.tscale = 1;
          }
        } else {
          st.tx = 0;
          st.ty = 0;
          st.trot = 0;
          st.tscale = 1;
        }

        const ease = 0.16;
        st.x += (st.tx - st.x) * ease;
        st.y += (st.ty - st.y) * ease;
        st.rot += (st.trot - st.rot) * ease;
        st.scale += (st.tscale - st.scale) * ease;

        if (
          Math.abs(st.tx - st.x) > 0.04 ||
          Math.abs(st.ty - st.y) > 0.04 ||
          Math.abs(st.trot - st.rot) > 0.04 ||
          Math.abs(st.tscale - st.scale) > 0.002
        ) {
          stillMoving = true;
        }

        st.el.style.transform = `translate3d(${st.x.toFixed(2)}px, ${st.y.toFixed(2)}px, 0) rotate(${st.rot.toFixed(2)}deg) scale(${st.scale.toFixed(3)})`;
      }
    }

    if (pointerInside || stillMoving) {
      rafId = requestAnimationFrame(stepMagnetic);
    } else {
      rafId = null;
    }
  }

  function ensureRaf() {
    if (!rafId && !prefersReducedMotion) {
      rafId = requestAnimationFrame(stepMagnetic);
    }
  }

  // 3. Editorial 5-Phase 2.25s Handshake Sequence (Approach -> Grip -> Handshake -> Release -> Return)
  const rigUnit = document.getElementById('ch-rig-unit');
  const rigLeft = document.getElementById('ch-rig-left');
  const rigRight = document.getElementById('ch-rig-right');
  const rigConnected = document.getElementById('ch-rig-connected');
  const rigLinesTop = document.getElementById('ch-rig-lines-top');
  const rigLinesBottom = document.getElementById('ch-rig-lines-bottom');

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function applyRigPose(p) {
    if (!rigUnit || !rigLeft || !rigRight || !rigConnected) return;

    rigUnit.style.transform = `translate3d(0, ${p.unitY.toFixed(2)}px, 0) rotate(${p.unitRot.toFixed(2)}deg) scale(${p.unitScale.toFixed(3)})`;

    // Left & right open hands translate inward by % of their own width so alignment stays exact at every viewport width
    rigLeft.style.transform = `translate3d(${p.reachPct.toFixed(2)}%, calc(-50% + ${p.handLift.toFixed(2)}px), 0) rotate(${p.leftRot.toFixed(2)}deg)`;
    rigRight.style.transform = `translate3d(${(-p.reachPct).toFixed(2)}%, calc(-50% + ${p.handLift.toFixed(2)}px), 0) rotate(${p.rightRot.toFixed(2)}deg)`;
    rigLeft.style.opacity = p.openOp.toFixed(3);
    rigRight.style.opacity = p.openOp.toFixed(3);

    rigConnected.style.opacity = p.connOp.toFixed(3);
    rigConnected.style.transform = `scale(${p.connScale.toFixed(3)})`;

    if (rigLinesTop) {
      rigLinesTop.style.opacity = p.linesTopOp.toFixed(3);
      rigLinesTop.style.transform = `translate3d(0, ${p.linesTopY.toFixed(2)}px, 0) scale(${p.linesTopScale.toFixed(3)})`;
    }
    if (rigLinesBottom) {
      rigLinesBottom.style.opacity = p.linesBotOp.toFixed(3);
      rigLinesBottom.style.transform = `translate3d(0, ${p.linesBotY.toFixed(2)}px, 0) scale(${p.linesBotScale.toFixed(3)})`;
    }
  }

  const REST_POSE = {
    reachPct: -4,
    handLift: 0,
    leftRot: -4,
    rightRot: 4,
    openOp: 1,
    connOp: 0,
    connScale: 0.96,
    unitY: 0,
    unitRot: 0,
    unitScale: 1,
    linesTopOp: 0,
    linesTopY: 0,
    linesTopScale: 0.92,
    linesBotOp: 0,
    linesBotY: 0,
    linesBotScale: 0.92
  };

  if (prefersReducedMotion) {
    applyRigPose({
      ...REST_POSE,
      openOp: 0,
      connOp: 1,
      connScale: 1
    });
  } else {
    applyRigPose(REST_POSE);
  }

  let isShaking = false;
  let hoverArmed = true;
  let shakeRaf = null;
  let contactTriggered = false;

  function triggerHandshake() {
    if (prefersReducedMotion) {
      hero.classList.toggle('is-reduced-active');
      return;
    }
    if (isShaking) return;
    isShaking = true;
    contactTriggered = false;
    const start = performance.now();
    const TOTAL = 2250; // 500 + 250 + 750 + 250 + 500 = 2250ms

    function frame(now) {
      const elapsed = now - start;
      const pose = { ...REST_POSE };

      if (elapsed < 500) {
        // Phase 1: Approach (0–500ms) — both hands glide smoothly toward center with natural wrist rotation
        const u = easeInOutCubic(elapsed / 500);
        pose.reachPct = lerp(-4, 24, u);
        pose.handLift = Math.sin(u * Math.PI) * -5;
        pose.leftRot = lerp(-4, 2.5, u);
        pose.rightRot = lerp(4, -2.5, u);
        pose.openOp = 1;
        pose.connOp = 0;
      } else if (elapsed < 750) {
        // Phase 2: Grip & Palm Contact (500–750ms) — seamless blend into connected handshake + impact bounce
        const u = (elapsed - 500) / 250;
        const e = easeInOutCubic(u);
        pose.reachPct = lerp(24, 30, e);
        pose.leftRot = lerp(2.5, 0, e);
        pose.rightRot = lerp(-2.5, 0, e);
        pose.openOp = Math.max(0, 1 - e * 1.15);
        pose.connOp = Math.min(1, e * 1.15);
        pose.connScale = lerp(0.95, 1, e);
        pose.unitY = Math.sin(u * Math.PI) * 5;
        pose.unitScale = 1 + Math.sin(u * Math.PI) * 0.035;

        if (!contactTriggered) {
          contactTriggered = true;
          hero.classList.add('is-contact');
        }
      } else if (elapsed < 1500) {
        // Phase 3: Handshake — 2 natural damped vertical pumps (750–1500ms)
        const u = (elapsed - 750) / 750;
        const decay = 1 - u * 0.52;
        const wave = Math.sin(u * Math.PI * 4);
        pose.openOp = 0;
        pose.connOp = 1;
        pose.connScale = 1;
        pose.unitY = -wave * 12 * decay;
        pose.unitRot = -wave * 6.5 * decay;
        pose.unitScale = 1 + Math.abs(wave) * 0.024 * decay;

        const upPulse = Math.max(0, wave) * decay;
        const downPulse = Math.max(0, -wave) * decay;
        pose.linesTopOp = Math.min(0.95, 0.22 + upPulse * 0.85);
        pose.linesTopY = -upPulse * 11;
        pose.linesTopScale = 0.96 + upPulse * 0.12;
        pose.linesBotOp = Math.min(0.95, 0.22 + downPulse * 0.85);
        pose.linesBotY = downPulse * 11;
        pose.linesBotScale = 0.96 + downPulse * 0.12;
      } else if (elapsed < 1750) {
        // Phase 4: Release (1500–1750ms) — grip loosens smoothly back into open separating hands
        const u = easeInOutCubic((elapsed - 1500) / 250);
        pose.reachPct = lerp(30, 18, u);
        pose.leftRot = lerp(0, 3, u);
        pose.rightRot = lerp(0, -3, u);
        pose.openOp = Math.min(1, u * 1.15);
        pose.connOp = Math.max(0, 1 - u * 1.15);
        pose.connScale = lerp(1, 0.96, u);
        pose.linesTopOp = lerp(0.22, 0, u);
        pose.linesBotOp = lerp(0.22, 0, u);
      } else if (elapsed < TOTAL) {
        // Phase 5: Return to opposite resting sides with gentle settle (1750–2250ms)
        const u = easeInOutCubic((elapsed - 1750) / 500);
        pose.reachPct = lerp(18, -4, u);
        pose.handLift = Math.sin(u * Math.PI) * 4;
        pose.leftRot = lerp(3, -4, u);
        pose.rightRot = lerp(-3, 4, u);
        pose.openOp = 1;
        pose.connOp = 0;
        if (elapsed > 1920) {
          hero.classList.remove('is-contact');
        }
      } else {
        applyRigPose(REST_POSE);
        hero.classList.remove('is-contact');
        isShaking = false;
        shakeRaf = null;
        return;
      }

      applyRigPose(pose);
      shakeRaf = requestAnimationFrame(frame);
    }

    if (shakeRaf) cancelAnimationFrame(shakeRaf);
    shakeRaf = requestAnimationFrame(frame);
  }

  if (isFinePointer && !prefersReducedMotion) {
    hero.addEventListener('mousemove', e => {
      pointerInside = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      ensureRaf();
    });

    hero.addEventListener('mouseleave', () => {
      pointerInside = false;
      ensureRaf();
    });

    if (partnerTrigger) {
      partnerTrigger.addEventListener('mouseenter', () => {
        if (hoverArmed && !isShaking) {
          hoverArmed = false;
          triggerHandshake();
        }
      });

      partnerTrigger.addEventListener('mouseleave', () => {
        hoverArmed = true;
      });
    }
  }

  // Mobile Tap & Keyboard Accessibility
  if (partnerTrigger) {
    partnerTrigger.addEventListener('click', triggerHandshake);
    partnerTrigger.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerHandshake();
      }
    });
  }

  if (handshakeStage) {
    handshakeStage.addEventListener('click', triggerHandshake);
  }
})();

// ░░ INTERACTIVE BRAND POSTER EXHIBITION — LIQUID LOGO TAKEOVER (clients.html) ░░
(function initBrandPosterExhibition() {
  const section = document.getElementById('brand-exhibition');
  const grid = document.getElementById('bp-grid');
  if (!section || !grid) return;

  const ctaBtn = document.getElementById('bp-cta-btn');
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Data-driven client poster definitions with organic liquid dissolution lobes & animated line icons
  const posterClients = [
    {
      id: 'arc-opus',
      kicker: '01 / COLLABORATION',
      revKicker: '01 / ARC OPUS',
      name: 'Arc Opus',
      theme: 'red',
      logo: 'client-logo-01.png',
      logoAlt: 'Arc Opus logo',
      headline: 'Good looks. Smart guts.',
      sub: "Because a good-looking website shouldn't have a confused backend.",
      footer: 'Built to look good. Engineered to work better.',
      decoSvg:
        '<svg class="bp-deco-svg" viewBox="0 0 600 450" fill="none" aria-hidden="true">' +
        '<circle cx="300" cy="212" r="154" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" stroke-dasharray="6 8"/>' +
        '<circle cx="300" cy="212" r="214" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>' +
        '</svg>',
      // 10 asymmetric ink-diffusion lobes seeded inside the Arc Opus white arch & tentacles
      lobes: [
        { x0: 300, y0: 204, r0: 0, x1: 292, y1: 214, r1: 245, start: 0.10, end: 0.66 },
        { x0: 266, y0: 196, r0: 0, x1: 145, y1: 138, r1: 205, start: 0.13, end: 0.68 },
        { x0: 334, y0: 192, r0: 0, x1: 448, y1: 142, r1: 210, start: 0.17, end: 0.72 },
        { x0: 274, y0: 236, r0: 0, x1: 162, y1: 318, r1: 215, start: 0.15, end: 0.70 },
        { x0: 328, y0: 238, r0: 0, x1: 445, y1: 314, r1: 210, start: 0.21, end: 0.75 },
        { x0: 300, y0: 174, r0: 0, x1: 306, y1: 42,  r1: 215, start: 0.26, end: 0.78 },
        { x0: 256, y0: 184, r0: 0, x1: 18,  y1: 24,  r1: 255, start: 0.38, end: 0.84 },
        { x0: 344, y0: 184, r0: 0, x1: 586, y1: 28,  r1: 255, start: 0.42, end: 0.86 },
        { x0: 258, y0: 246, r0: 0, x1: 20,  y1: 432, r1: 260, start: 0.40, end: 0.85 },
        { x0: 342, y0: 246, r0: 0, x1: 584, y1: 430, r1: 265, start: 0.45, end: 0.88 }
      ],
      services: [
        {
          label: 'RESPONSIVE WEBSITE DEVELOPMENT',
          desc: "Looks good on every screen. Even your dad's ancient phone.",
          icon:
            '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect class="bp-anim-screen" x="3" y="6" width="18" height="13" rx="2"/>' +
            '<path d="M9 23 H15 M12 19 V23"/>' +
            '<rect class="bp-anim-phone" x="21" y="12" width="8" height="14" rx="1.8" fill="#FFFFFF"/>' +
            '<circle cx="25" cy="23" r="0.8" fill="currentColor" stroke="none"/>' +
            '</svg>'
        },
        {
          label: 'INVENTORY MANAGEMENT',
          desc: 'Less “Is this in stock?” More knowing what\'s actually in stock.',
          icon:
            '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="4" y="17" width="10" height="10" rx="1.5"/>' +
            '<rect class="bp-anim-box1" x="14" y="17" width="10" height="10" rx="1.5"/>' +
            '<rect x="9" y="7" width="10" height="10" rx="1.5"/>' +
            '<path class="bp-anim-check" d="M22 10 L24.5 12.5 L29 7.5"/>' +
            '</svg>'
        }
      ]
    },
    {
      id: 'dwaragaa-sai',
      kicker: '02 / COLLABORATION',
      revKicker: '02 / DWARAGAA SAI DIAGNOSTICS',
      name: 'Dwaragaa Sai Diagnostics',
      theme: 'green',
      logo: 'client-logo-dwaragaa.png',
      logoAlt: 'Dwaragaa Sai Diagnostics logo',
      headline: 'Making healthcare less scroll-past-able.',
      sub: 'Serious healthcare. Not-so-serious content.',
      footer: 'A little education. A little entertainment. A lot of care.',
      decoSvg:
        '<svg class="bp-deco-svg" viewBox="0 0 600 450" fill="none" aria-hidden="true">' +
        '<circle cx="300" cy="212" r="144" stroke="rgba(227,190,111,0.22)" stroke-width="1.4"/>' +
        '<circle cx="300" cy="212" r="196" stroke="rgba(227,190,111,0.1)" stroke-width="1" stroke-dasharray="4 10"/>' +
        '</svg>',
      // 10 asymmetric white ink lobes originating from the circular Dwaragaa Sai logo
      lobes: [
        { x0: 300, y0: 212, r0: 0, x1: 306, y1: 218, r1: 250, start: 0.10, end: 0.66 },
        { x0: 262, y0: 186, r0: 0, x1: 148, y1: 140, r1: 205, start: 0.14, end: 0.70 },
        { x0: 338, y0: 188, r0: 0, x1: 452, y1: 136, r1: 210, start: 0.12, end: 0.68 },
        { x0: 264, y0: 242, r0: 0, x1: 158, y1: 322, r1: 210, start: 0.18, end: 0.72 },
        { x0: 336, y0: 240, r0: 0, x1: 448, y1: 318, r1: 215, start: 0.16, end: 0.73 },
        { x0: 300, y0: 256, r0: 0, x1: 294, y1: 416, r1: 215, start: 0.24, end: 0.78 },
        { x0: 254, y0: 178, r0: 0, x1: 16,  y1: 22,  r1: 260, start: 0.40, end: 0.85 },
        { x0: 346, y0: 178, r0: 0, x1: 588, y1: 26,  r1: 260, start: 0.38, end: 0.84 },
        { x0: 254, y0: 246, r0: 0, x1: 18,  y1: 432, r1: 260, start: 0.44, end: 0.87 },
        { x0: 346, y0: 246, r0: 0, x1: 586, y1: 432, r1: 265, start: 0.42, end: 0.86 }
      ],
      services: [
        {
          label: 'SOCIAL MEDIA MANAGEMENT & VISIBILITY',
          desc: "Because being good at healthcare shouldn't mean being invisible online.",
          icon:
            '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="5" y="7" width="19" height="19" rx="3"/>' +
            '<path d="M9 14 H17 M9 19 H14"/>' +
            '<circle class="bp-anim-ping" cx="24" cy="8" r="4" fill="#B5872E" stroke="currentColor" stroke-width="1.6"/>' +
            '</svg>'
        },
        {
          label: 'REELS SHOOTING & EDITING',
          desc: 'Turning medical information into content people actually want to watch.',
          icon:
            '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<rect x="4" y="6" width="24" height="14" rx="2.5"/>' +
            '<polygon points="14,10 14,16 20,13" fill="currentColor" stroke="none"/>' +
            '<line x1="5" y1="25" x2="27" y2="25"/>' +
            '<circle class="bp-anim-playhead" cx="9" cy="25" r="2.3" fill="#B5872E" stroke="currentColor" stroke-width="1.5"/>' +
            '</svg>'
        },
        {
          label: 'COMMUNITY MANAGEMENT',
          desc: 'Real conversations. Not just posting and ghosting.',
          icon:
            '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
            '<path class="bp-anim-bubble1" d="M5 10 C5 7.8 6.8 6 9 6 H19 C21.2 6 23 7.8 23 10 V15 C23 17.2 21.2 19 19 19 H12 L8 22 V19 H9 C6.8 19 5 17.2 5 15 Z"/>' +
            '<path class="bp-anim-bubble2" d="M15 21 H23 C25.2 21 27 19.2 27 17 V14 C27 12.2 25.8 10.8 24 10.3" stroke="#B5872E"/>' +
            '</svg>'
        }
      ]
    }
  ];

  // Build both posters cleanly from data
  const posterControllers = posterClients.map((client, idx) => {
    const article = document.createElement('article');
    article.className = `bp-poster bp-poster--${client.theme}`;
    article.setAttribute('data-index', String(idx));
    article.setAttribute('role', 'button');
    article.setAttribute('tabindex', '0');
    article.setAttribute('aria-expanded', 'false');
    article.setAttribute('aria-label', `${client.name} — hover or tap to reveal services`);

    const circlesMarkup = client.lobes
      .map((l, i) => `<circle class="bp-lobe" data-lobe="${i}" cx="${l.x0}" cy="${l.y0}" r="0" fill="#FFFFFF" />`)
      .join('');

    const servicesMarkup = client.services
      .map(
        svc =>
          `<div class="bp-svc-row bp-rev-item">` +
          `  <div class="bp-svc-icon" aria-hidden="true">${svc.icon}</div>` +
          `  <div class="bp-svc-copy">` +
          `    <span class="bp-svc-label">${svc.label}</span>` +
          `    <p class="bp-svc-desc">${svc.desc}</p>` +
          `  </div>` +
          `</div>`
      )
      .join('');

    article.innerHTML =
      `<div class="bp-default-layer">` +
      `  <div class="bp-layer-bg" aria-hidden="true"></div>` +
      `  <div class="bp-layer-deco" aria-hidden="true">${client.decoSvg}</div>` +
      `  <div class="bp-layer-logo">` +
      `    <img src="${client.logo}" alt="${client.logoAlt}" class="bp-logo-img" loading="lazy" decoding="async" />` +
      `  </div>` +
      `  <div class="bp-default-fg">` +
      `    <div class="bp-top-row"><span class="bp-kicker">${client.kicker}</span></div>` +
      `    <div class="bp-bottom-row">` +
      `      <h3 class="bp-brand-name">${client.name}</h3>` +
      `      <span class="bp-arrow" aria-hidden="true">↗</span>` +
      `    </div>` +
      `  </div>` +
      `</div>` +
      `<div class="bp-liquid-layer" aria-hidden="true">` +
      `  <svg class="bp-liquid-svg" viewBox="0 0 600 450" preserveAspectRatio="xMidYMid slice">` +
      `    <g filter="url(#bp-liquid-goo)">${circlesMarkup}</g>` +
      `  </svg>` +
      `</div>` +
      `<div class="bp-reveal-layer">` +
      `  <div class="bp-rev-top bp-rev-item">` +
      `    <span class="bp-rev-kicker">${client.revKicker}</span>` +
      `    <div class="bp-rev-top-right">` +
      `      <span class="bp-rev-return">Tap to return ↺</span>` +
      `      <span class="bp-rev-arrow" aria-hidden="true">↗</span>` +
      `    </div>` +
      `  </div>` +
      `  <div class="bp-rev-head bp-rev-item">` +
      `    <h3 class="bp-rev-title">${client.headline}</h3>` +
      `    <p class="bp-rev-sub">${client.sub}</p>` +
      `  </div>` +
      `  <div class="bp-rev-services">${servicesMarkup}</div>` +
      `  <div class="bp-rev-foot bp-rev-item">${client.footer}</div>` +
      `</div>`;

    grid.appendChild(article);

    const logoImg = article.querySelector('.bp-logo-img');
    const decoEl = article.querySelector('.bp-layer-deco');
    const defaultFg = article.querySelector('.bp-default-fg');
    const lobeEls = Array.from(article.querySelectorAll('.bp-lobe'));
    const revItems = Array.from(article.querySelectorAll('.bp-rev-item'));

    // Continuous Reversible Liquid State (0 = default logo, 1 = full white takeover + revealed services)
    let progress = 0;
    let target = 0;
    let rafId = null;
    let lastTime = 0;
    let isMobileOpen = false;

    function easeInOutSine(t) {
      return -(Math.cos(Math.PI * t) - 1) / 2;
    }
    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }
    function clamp01(v) {
      return Math.max(0, Math.min(1, v));
    }

    function renderLiquid(p) {
      // Phase 1 (0–300ms -> p: 0..0.12): Logo subtly enlarges & edges soften; stays recognizable into Phase 2
      const scaleT = easeOutCubic(clamp01(p / 0.24));
      const logoScale = 1 + scaleT * 0.1;
      const logoBlur = p < 0.04 ? 0 : clamp01((p - 0.04) / 0.42) * 3.5;
      // Gradual dissolution of logo into spreading white ink (p: 0.26..0.58)
      const logoOp = p < 0.26 ? 1 : Math.max(0, 1 - easeInOutSine(clamp01((p - 0.26) / 0.32)));
      if (logoImg) {
        logoImg.style.transform = `scale(${logoScale.toFixed(3)})`;
        logoImg.style.opacity = logoOp.toFixed(3);
        logoImg.style.filter = logoBlur > 0.05 ? `blur(${logoBlur.toFixed(2)}px)` : '';
      }

      // Phases 2–4 (300–2000ms -> p: 0.12..0.88): 10 organic ink lobes slowly diffuse, merge & reach corners
      client.lobes.forEach((l, i) => {
        const el = lobeEls[i];
        if (!el) return;
        const localT = clamp01((p - l.start) / (l.end - l.start));
        const e = easeInOutSine(localT);
        // Subtle organic curve sway so diffusion never feels strictly radial
        const sway = Math.sin(localT * Math.PI) * (i % 2 === 0 ? 12 : -12);
        const cx = l.x0 + (l.x1 - l.x0) * e + sway;
        const cy = l.y0 + (l.y1 - l.y0) * e - sway * 0.6;
        const r = l.r0 + (l.r1 - l.r0) * e;
        el.setAttribute('cx', cx.toFixed(1));
        el.setAttribute('cy', cy.toFixed(1));
        el.setAttribute('r', r.toFixed(1));
      });

      // Default decorative rings & labels gradually dissolve beneath the expanding white ink (p: 0.38..0.72)
      const fgOp = p < 0.38 ? 1 : Math.max(0, 1 - easeInOutSine(clamp01((p - 0.38) / 0.34)));
      if (decoEl) decoEl.style.opacity = fgOp.toFixed(3);
      if (defaultFg) defaultFg.style.opacity = fgOp.toFixed(3);

      // Phase 5 (1850–2500ms -> p: 0.74..1.0): Progressive staggered content reveal (~110–140ms per element)
      const count = revItems.length;
      revItems.forEach((el, i) => {
        const itemStart = 0.72 + (i / Math.max(1, count)) * 0.2;
        const itemDur = 0.11;
        const t = easeOutCubic(clamp01((p - itemStart) / itemDur));
        el.style.setProperty('--item-op', t.toFixed(3));
        el.style.setProperty('--item-y', `${((1 - t) * 14).toFixed(2)}px`);
      });

      article.classList.toggle('is-inverted', p > 0.72);
      article.classList.toggle('is-revealed', p > 0.78);
      article.setAttribute('aria-expanded', p > 0.78 ? 'true' : 'false');
    }

    function tick(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min(40, now - lastTime);
      lastTime = now;

      // Exact requested pacing: ~2500ms forward dissolution, ~1800ms reverse contraction
      const speed = target > progress ? dt / 2500 : dt / 1800;
      if (target > progress) {
        progress = Math.min(target, progress + speed);
      } else {
        progress = Math.max(target, progress - speed);
      }

      renderLiquid(progress);

      if (Math.abs(target - progress) > 0.001) {
        rafId = requestAnimationFrame(tick);
      } else {
        progress = target;
        renderLiquid(progress);
        rafId = null;
        lastTime = 0;
      }
    }

    function setTarget(nextTarget) {
      target = nextTarget;
      if (prefersReducedMotion) {
        progress = nextTarget;
        renderLiquid(progress);
        return;
      }
      if (!rafId) {
        lastTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    }

    // Desktop Hover + Subtle Icon Magnetic Response While Revealed
    if (isFinePointer) {
      let iconRaf = null;
      article.addEventListener('mouseenter', () => {
        if (window.innerWidth > 960) setTarget(1);
      });

      article.addEventListener('mousemove', e => {
        if (prefersReducedMotion || window.innerWidth <= 960 || progress < 0.65 || iconRaf) return;
        const mx = e.clientX;
        const my = e.clientY;
        iconRaf = requestAnimationFrame(() => {
          iconRaf = null;
          const rect = article.getBoundingClientRect();
          const nx = ((mx - rect.left) / rect.width) * 2 - 1;
          const ny = ((my - rect.top) / rect.height) * 2 - 1;
          article.style.setProperty('--icon-mx', `${(nx * 4).toFixed(1)}px`);
          article.style.setProperty('--icon-my', `${(ny * 3).toFixed(1)}px`);
        });
      });

      article.addEventListener('mouseleave', () => {
        article.style.setProperty('--icon-mx', '0px');
        article.style.setProperty('--icon-my', '0px');
        if (window.innerWidth > 960) setTarget(0);
      });
    }

    // Mobile Tap Toggle + Keyboard Activation
    function toggleOpen() {
      const next = target < 0.5 ? 1 : 0;
      isMobileOpen = next === 1;
      if (isMobileOpen) {
        posterControllers.forEach(ctrl => {
          if (ctrl.article !== article) ctrl.close();
        });
      }
      setTarget(next);
    }

    article.addEventListener('click', () => {
      if (!isFinePointer || window.innerWidth <= 960) {
        toggleOpen();
      }
    });

    article.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleOpen();
      } else if (e.key === 'Escape' && target > 0.5) {
        setTarget(0);
      }
    });

    renderLiquid(0);
    return { article, close: () => { isMobileOpen = false; setTarget(0); } };
  });

  // One-shot Section Entrance Reveal
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    section.classList.add('bp-entered');
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          section.classList.add('bp-entered');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    observer.observe(section);
  }

  // Subtle Magnetic Pull on Bottom CTA Button (Desktop)
  if (isFinePointer && !prefersReducedMotion && ctaBtn) {
    let ctaRaf = null;
    ctaBtn.addEventListener('mousemove', e => {
      const mx = e.clientX;
      const my = e.clientY;
      if (ctaRaf) return;
      ctaRaf = requestAnimationFrame(() => {
        ctaRaf = null;
        const rect = ctaBtn.getBoundingClientRect();
        const dx = ((mx - (rect.left + rect.width / 2)) / (rect.width / 2)) * 5;
        const dy = ((my - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3;
        ctaBtn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
    });
    ctaBtn.addEventListener('mouseleave', () => {
      ctaBtn.style.transform = '';
    });
  }
})();

// ░░ TEAM HERO — THE TEAM BEHIND THE TEXT (team.html) ░░
(function initTeamBehindTheText() {
  const hero = document.getElementById('team-text-hero');
  const wordWrap = document.getElementById('tbt-word-trigger');
  const periodEl = document.getElementById('tbt-period');
  const annotationEl = document.getElementById('tbt-annotation');
  const noteQuoteEl = document.getElementById('tbt-note-quote');
  const noteRoleEl = document.getElementById('tbt-note-role');
  if (!hero || !wordWrap) return;

  const slots = Array.from(wordWrap.querySelectorAll('.tbt-letter-slot'));
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Generates a clearly labelled high-contrast editorial B&W placeholder portrait until real team photos are supplied
  function makeDevPortraitPlaceholder(roleTag, initials, tone) {
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240">` +
      `<rect width="200" height="240" fill="${tone}"/>` +
      `<circle cx="100" cy="86" r="34" fill="#E8E8E8"/>` +
      `<path d="M36 226 C40 162, 66 138, 100 138 C134 138, 160 162, 164 226 Z" fill="#D4D4D4"/>` +
      `<circle cx="100" cy="86" r="54" fill="none" stroke="rgba(255,255,255,0.22)" stroke-dasharray="4 6"/>` +
      `<text x="100" y="96" text-anchor="middle" fill="#111111" font-family="Montserrat,sans-serif" font-weight="900" font-size="24">${initials}</text>` +
      `<text x="100" y="198" text-anchor="middle" fill="#111111" font-family="Inter,sans-serif" font-weight="700" font-size="11" letter-spacing="2">${roleTag}</text>` +
      `</svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  // Data-driven team registry: swap `photo` with real portrait filenames (e.g. 'team-dev.jpg') anytime.
  // Adding more than 4 members automatically rotates who appears on each new hover session.
  const teamMembers = [
    {
      name: 'Dev Lead',
      role: 'Developer',
      photo: makeDevPortraitPlaceholder('PHOTO SLOT', 'DEV', '#242424'),
      annotation: '“Professional bug negotiator.”',
      pos: 'xMidYMid slice'
    },
    {
      name: 'Design Lead',
      role: 'Designer',
      photo: makeDevPortraitPlaceholder('PHOTO SLOT', 'DES', '#2E2E2E'),
      annotation: '“Moves pixels for a living.”',
      pos: 'xMidYMid slice'
    },
    {
      name: 'Strategy Head',
      role: 'Marketing Strategist',
      photo: makeDevPortraitPlaceholder('PHOTO SLOT', 'MKT', '#1E1E1E'),
      annotation: '“Making brands impossible to ignore.”',
      pos: 'xMidYMid slice'
    },
    {
      name: 'Video Editor',
      role: 'Video Editor',
      photo: makeDevPortraitPlaceholder('PHOTO SLOT', 'VID', '#282828'),
      annotation: '“Rendering since forever.”',
      pos: 'xMidYMid slice'
    }
  ];

  let rotationOffset = 0;
  let activeMembers = [];

  function assignPortraits() {
    activeMembers = slots.map((slot, idx) => {
      const member = teamMembers[(rotationOffset + idx) % teamMembers.length];
      const imgEl = slot.querySelector('.tbt-portrait-img');
      if (imgEl) {
        imgEl.setAttribute('href', member.photo);
        imgEl.setAttribute('preserveAspectRatio', member.pos || 'xMidYMid slice');
      }
      return member;
    });
  }

  // 1. Entrance Animation (< 1s, waits for fonts to load for exact SVG mask metrics)
  function startEntrance() {
    requestAnimationFrame(() => {
      hero.classList.add('tbt-entered');
      setTimeout(() => hero.classList.add('tbt-ready'), 720);
    });
  }

  assignPortraits();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startEntrance);
  } else {
    startEntrance();
  }

  // 2. Continuous Reversible Organic Dissolution Controller (2000ms forward / 1650ms reverse)
  const blobConfigs = [
    [
      { x0: 58, y0: 70, x1: 58, y1: 72, r1: 72, start: 0.14, end: 0.72 },
      { x0: 36, y0: 36, x1: 20, y1: 30, r1: 56, start: 0.22, end: 0.78 },
      { x0: 82, y0: 38, x1: 96, y1: 32, r1: 58, start: 0.28, end: 0.84 },
      { x0: 56, y0: 96, x1: 56, y1: 128, r1: 60, start: 0.32, end: 0.90 },
      { x0: 60, y0: 32, x1: 60, y1: 18, r1: 52, start: 0.20, end: 0.80 }
    ],
    [
      { x0: 53, y0: 84, x1: 53, y1: 82, r1: 68, start: 0.18, end: 0.76 },
      { x0: 34, y0: 66, x1: 22, y1: 58, r1: 54, start: 0.26, end: 0.82 },
      { x0: 72, y0: 68, x1: 86, y1: 62, r1: 56, start: 0.30, end: 0.86 },
      { x0: 34, y0: 106, x1: 24, y1: 122, r1: 56, start: 0.34, end: 0.92 },
      { x0: 72, y0: 104, x1: 84, y1: 120, r1: 56, start: 0.38, end: 0.94 }
    ],
    [
      { x0: 55, y0: 86, x1: 55, y1: 84, r1: 70, start: 0.22, end: 0.80 },
      { x0: 34, y0: 64, x1: 22, y1: 56, r1: 56, start: 0.28, end: 0.84 },
      { x0: 76, y0: 70, x1: 88, y1: 64, r1: 58, start: 0.32, end: 0.88 },
      { x0: 32, y0: 108, x1: 20, y1: 124, r1: 58, start: 0.36, end: 0.94 },
      { x0: 78, y0: 108, x1: 90, y1: 124, r1: 58, start: 0.40, end: 0.96 }
    ],
    [
      { x0: 81, y0: 84, x1: 81, y1: 82, r1: 88, start: 0.26, end: 0.84 },
      { x0: 38, y0: 72, x1: 20, y1: 62, r1: 66, start: 0.32, end: 0.88 },
      { x0: 124, y0: 74, x1: 144, y1: 66, r1: 68, start: 0.36, end: 0.92 },
      { x0: 40, y0: 108, x1: 22, y1: 126, r1: 68, start: 0.40, end: 0.96 },
      { x0: 126, y0: 108, x1: 144, y1: 126, r1: 70, start: 0.44, end: 1.0 }
    ]
  ];

  const slotBlobs = slots.map(slot => Array.from(slot.querySelectorAll('.tbt-blob')));
  const slotMovers = slots.map(slot => slot.querySelector('.tbt-portrait-mover'));

  let progress = 0;
  let target = 0;
  let rafId = null;
  let lastTs = 0;
  let periodBounced = false;
  let mobileActive = false;

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }
  function easeInOutSine(t) {
    return -(Math.cos(Math.PI * t) - 1) / 2;
  }

  function renderDissolution(p) {
    slots.forEach((_, sIdx) => {
      const blobs = slotBlobs[sIdx];
      const cfg = blobConfigs[sIdx];
      blobs.forEach((el, bIdx) => {
        const b = cfg[bIdx];
        const localT = clamp01((p - b.start) / (b.end - b.start));
        const e = easeInOutSine(localT);
        const sway = Math.sin(localT * Math.PI) * (bIdx % 2 === 0 ? 4 : -4);
        el.setAttribute('cx', (b.x0 + (b.x1 - b.x0) * e + sway).toFixed(1));
        el.setAttribute('cy', (b.y0 + (b.y1 - b.y0) * e - sway * 0.5).toFixed(1));
        el.setAttribute('r', (b.r1 * e).toFixed(1));
      });
    });

    if (p >= 0.94 && !periodBounced && !prefersReducedMotion) {
      periodBounced = true;
      if (periodEl) {
        periodEl.classList.remove('is-bouncing');
        void periodEl.offsetWidth;
        periodEl.classList.add('is-bouncing');
      }
    } else if (p < 0.5) {
      periodBounced = false;
    }
  }

  function tick(now) {
    if (!lastTs) lastTs = now;
    const dt = Math.min(40, now - lastTs);
    lastTs = now;

    // 2000ms forward dissolution, 1650ms smooth reverse restoration
    const delta = target > progress ? dt / 2000 : dt / 1650;
    progress = target > progress ? Math.min(target, progress + delta) : Math.max(target, progress - delta);
    renderDissolution(progress);

    if (Math.abs(target - progress) > 0.001) {
      rafId = requestAnimationFrame(tick);
    } else {
      progress = target;
      renderDissolution(progress);
      rafId = null;
      lastTs = 0;
      if (progress === 0 && teamMembers.length > 4) {
        rotationOffset = (rotationOffset + 4) % teamMembers.length;
        assignPortraits();
      }
    }
  }

  function setTarget(next) {
    target = next;
    if (prefersReducedMotion) {
      progress = next;
      renderDissolution(progress);
      return;
    }
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  // 3. Handwritten Annotation & Individual Letter Focus
  function showAnnotation(slotIdx) {
    const member = activeMembers[slotIdx];
    const slot = slots[slotIdx];
    if (!member || !slot || !annotationEl || !noteQuoteEl || !noteRoleEl) return;

    noteQuoteEl.textContent = member.annotation;
    noteRoleEl.textContent = member.role;

    if (window.innerWidth > 720) {
      const wRect = wordWrap.getBoundingClientRect();
      const sRect = slot.getBoundingClientRect();
      const offsetX = sRect.left + sRect.width / 2 - (wRect.left + wRect.width / 2);
      const clampedX = Math.max(-160, Math.min(160, offsetX));
      annotationEl.style.setProperty('--note-x', `${clampedX.toFixed(1)}px`);
    }

    annotationEl.classList.add('is-visible');
    slots.forEach((s, i) => s.classList.toggle('is-focused', i === slotIdx));
  }

  function hideAnnotation() {
    if (annotationEl) annotationEl.classList.remove('is-visible');
    slots.forEach(s => {
      s.classList.remove('is-focused');
      s.style.setProperty('--lx', '0px');
      s.style.setProperty('--ly', '0px');
    });
    slotMovers.forEach(m => {
      if (m) m.style.transform = 'translate3d(0, 0, 0) scale(1)';
    });
  }

  // 4. Desktop Hover Dissolution + Portrait Parallax (max ±11px, zoom 1.05) + Subtle Letter Magnetism
  if (isFinePointer) {
    wordWrap.addEventListener('mouseenter', () => {
      if (window.innerWidth > 720) setTarget(1);
    });

    wordWrap.addEventListener('mouseleave', () => {
      if (window.innerWidth > 720) {
        hideAnnotation();
        setTarget(0);
      }
    });

    if (!prefersReducedMotion) {
      let paraRaf = null;
      wordWrap.addEventListener('mousemove', e => {
        if (window.innerWidth <= 720 || paraRaf) return;
        const mx = e.clientX;
        const my = e.clientY;
        paraRaf = requestAnimationFrame(() => {
          paraRaf = null;
          slots.forEach((slot, idx) => {
            const rect = slot.getBoundingClientRect();
            const nx = Math.max(-1, Math.min(1, ((mx - rect.left) / rect.width) * 2 - 1));
            const ny = Math.max(-1, Math.min(1, ((my - rect.top) / rect.height) * 2 - 1));
            const mover = slotMovers[idx];
            if (mover && progress > 0.25) {
              const px = (nx * 10 * progress).toFixed(1);
              const py = (ny * 9 * progress).toFixed(1);
              const sc = (1 + 0.05 * progress).toFixed(3);
              mover.style.transform = `translate3d(${px}px, ${py}px, 0) scale(${sc})`;
            }
            if (slot.classList.contains('is-focused')) {
              slot.style.setProperty('--lx', `${(nx * 4).toFixed(1)}px`);
              slot.style.setProperty('--ly', `${(ny * 3).toFixed(1)}px`);
            } else {
              slot.style.setProperty('--lx', '0px');
              slot.style.setProperty('--ly', '0px');
            }
          });
        });
      });
    }

    slots.forEach((slot, idx) => {
      slot.addEventListener('mouseenter', () => {
        if (window.innerWidth > 720) showAnnotation(idx);
      });
    });
  }

  // 5. Mobile Tap & Keyboard Navigation
  slots.forEach((slot, idx) => {
    slot.addEventListener('click', e => {
      if (isFinePointer && window.innerWidth > 720) return;
      e.stopPropagation();
      if (!mobileActive) {
        mobileActive = true;
        setTarget(1);
        showAnnotation(idx);
      } else if (slot.classList.contains('is-focused')) {
        mobileActive = false;
        hideAnnotation();
        setTarget(0);
      } else {
        showAnnotation(idx);
      }
    });

    slot.addEventListener('focus', () => {
      setTarget(1);
      showAnnotation(idx);
    });

    slot.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (target < 0.5) {
          setTarget(1);
          showAnnotation(idx);
        } else {
          hideAnnotation();
          setTarget(0);
        }
      } else if (e.key === 'Escape') {
        hideAnnotation();
        setTarget(0);
      }
    });
  });

  document.addEventListener('click', e => {
    if (mobileActive && !wordWrap.contains(e.target)) {
      mobileActive = false;
      hideAnnotation();
      setTarget(0);
    }
  });
})();




