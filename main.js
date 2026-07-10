'use strict';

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
  document.body.style.overflow = open ? 'hidden' : '';
});

navMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  });
});

document.addEventListener('click', e => {
  if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
    navMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
});

// ░░ ACTIVE NAV HIGHLIGHT ░░
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-item:not(.nav-item--cta)');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navItems.forEach(item => item.style.background = '');
      const active = document.querySelector(`.nav-item[href="#${entry.target.id}"]`);
      if (active) active.style.background = 'var(--yellow)';
    }
  });
}, { threshold: 0.45 });

sections.forEach(s => sectionObserver.observe(s));

// ░░ COUNTER ANIMATION ░░
const counters = document.querySelectorAll('.stat-num[data-target]');
let counted = false;

const runCounters = () => {
  if (counted) return;
  counted = true;
  counters.forEach(el => {
    const target = parseInt(el.getAttribute('data-target'));
    const duration = 1600;
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - prog, 3);
      el.textContent = Math.floor(eased * target);
      if (prog < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  });
};

const statsStrip = document.querySelector('.stats-strip');
if (statsStrip) {
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) runCounters();
  }, { threshold: 0.4 }).observe(statsStrip);
}

// ░░ SCROLL REVEAL ░░
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

const revealEls = [
  { sel: '.svc-card', delays: true },
  { sel: '.work-item', delays: true },
  { sel: '#work-cta', delays: false },
  { sel: '.testi-card', delays: true },
  { sel: '.team-card', delays: true },
  { sel: '.client-logo', delays: true },
  { sel: '.about-layout', delays: false },
  { sel: '.work-header', delays: false },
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
const heroDots = document.getElementById('hero-dots');

let lastX = 0;
let lastY = 0;
const trailContainer = document.getElementById('cursor-trail-container');

window.addEventListener('mousemove', e => {
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;
  const dy = (e.clientY - cy) / cy;

  if (stickerRight) stickerRight.style.transform = `rotate(3deg) translate(${dx * 16}px, ${dy * 12}px)`;
  if (stickerLeft) stickerLeft.style.transform = `rotate(-3deg) translate(${dx * 16}px, ${dy * 12}px)`;
  
  if (heroDots) {
    heroDots.style.backgroundPosition = `${dx * -24}px ${dy * -24}px`;
  }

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
