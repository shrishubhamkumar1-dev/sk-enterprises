/* =====================================================
   SK ENTERPRISES — script.js
   Scroll-driven suit disassembly + site interactions
===================================================== */

'use strict';

/* ─── NAV SCROLL EFFECT ─────────────────────────── */
const nav = document.getElementById('nav');
const scrollHint = document.getElementById('scrollHint');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ─── HAMBURGER ─────────────────────────────────── */
const hamburger    = document.getElementById('hamburger');
const mobileMenu   = document.getElementById('mobile-menu');

hamburger.addEventListener('click', () => {
  const open = hamburger.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', String(open));
  mobileMenu.classList.toggle('open', open);
  mobileMenu.setAttribute('aria-hidden', String(!open));
});

// Close on mobile link click
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
  });
});

/* ─── SUIT DISASSEMBLY SCROLL ANIMATION ─────────── */
/*
  The hero spacer is 400vh. The sticky viewport pins at the top.
  We map scroll progress (0 → 1) across those 400vh to choreograph
  the suit parts and reveal product cards + captions.

  Phases:
    0.00 – 0.20  →  still assembled, caption 1 visible
    0.20 – 0.45  →  hanger floats up, shoulders split outward  (cap 2)
    0.45 – 0.70  →  coat fades + slides down, chest piece revealed  (cap 2→3)
    0.70 – 0.90  →  chest fades, bra cups appear at bottom  (cap 3)
    0.90 – 1.00  →  product cards pop in, final assembly view
*/

const suitCoat       = document.getElementById('suitCoat');
const suitChest      = document.getElementById('suitChest');
const shoulderLeft   = document.getElementById('shoulderLeft');
const shoulderRight  = document.getElementById('shoulderRight');
const suitHanger     = document.getElementById('suitHanger');
const suitBra        = document.getElementById('suitBra');

const cap1           = document.getElementById('cap1');
const cap2           = document.getElementById('cap2');
const cap3           = document.getElementById('cap3');

const productReveal  = document.getElementById('productReveal');
const cardShoulder   = document.getElementById('cardShoulder');
const cardHanger     = document.getElementById('cardHanger');
const cardBra        = document.getElementById('cardBra');

const heroSection    = document.getElementById('hero');
const heroSpacer     = document.querySelector('.hero__spacer');

/* linear interpolation */
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

/* map progress within a sub-range to 0-1 */
const mapRange = (v, inMin, inMax) => Math.max(0, Math.min(1, (v - inMin) / (inMax - inMin)));

/* easing */
const easeOut  = t => 1 - Math.pow(1 - t, 3);
const easeIn   = t => t * t * t;

function setSuitTransform(el, tx, ty, scale, opacity, rotate = 0) {
  el.style.transform  = `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rotate}deg)`;
  el.style.opacity    = opacity;
}

function onScroll() {
  const heroRect  = heroSection.getBoundingClientRect();
  const heroTotal = heroSpacer.offsetHeight + window.innerHeight;
  // progress = how far we've scrolled INTO the hero (0=start, 1=end)
  const scrolled  = -heroRect.top;               // px scrolled past hero
  let   prog      = Math.max(0, Math.min(1, scrolled / (heroTotal - window.innerHeight)));

  /* ── SCROLL HINT ── */
  scrollHint.classList.toggle('hidden', prog > 0.05);

  /* ── CAPTIONS ── */
  cap1.classList.toggle('active', prog < 0.18);
  cap2.classList.toggle('active', prog >= 0.18 && prog < 0.65);
  cap3.classList.toggle('active', prog >= 0.65 && prog < 0.90);

  /* ── HANGER  (floats UP, starts at 0.18, fully out by 0.45) ── */
  {
    const t = easeOut(mapRange(prog, 0.18, 0.45));
    const ty = lerp(0, -260, t);
    const op = lerp(1, 0, t);
    setSuitTransform(suitHanger, 0, ty, 1, op);
  }

  /* ── SHOULDER LEFT  (flies top-left) ── */
  {
    const t = easeOut(mapRange(prog, 0.22, 0.52));
    const tx = lerp(0, -220, t);
    const ty = lerp(0, -100, t);
    const ro = lerp(0, -25, t);
    const op = lerp(1, 0, t);
    setSuitTransform(shoulderLeft, tx, ty, 1, op, ro);
  }

  /* ── SHOULDER RIGHT  (flies top-right) ── */
  {
    const t = easeOut(mapRange(prog, 0.22, 0.52));
    const tx = lerp(0, 220, t);
    const ty = lerp(0, -100, t);
    const ro = lerp(0, 25, t);
    const op = lerp(1, 0, t);
    setSuitTransform(shoulderRight, tx, ty, 1, op, ro);
  }

  /* ── COAT BODY  (fades + slides down) ── */
  {
    const t = easeOut(mapRange(prog, 0.42, 0.72));
    const ty = lerp(0, 80, t);
    const op = lerp(1, 0, t);
    const sc = lerp(1, 0.9, t);
    setSuitTransform(suitCoat, 0, ty, sc, op);
  }

  /* ── CHEST PIECE  (appears, then fades) ── */
  {
    const tIn  = easeOut(mapRange(prog, 0.44, 0.62));
    const tOut = easeIn( mapRange(prog, 0.68, 0.88));
    const op   = lerp(0, 1, tIn) * lerp(1, 0, tOut);
    const sc   = lerp(0.85, 1, tIn);
    setSuitTransform(suitChest, 0, 0, sc, op);
  }

  /* ── BRA CUPS  (rise from bottom) ── */
  {
    const t = easeOut(mapRange(prog, 0.68, 0.88));
    const ty = lerp(60, 0, t);
    const op = lerp(0, 1, t);
    setSuitTransform(suitBra, 0, ty, 1, op);
  }

  /* ── PRODUCT REVEAL CARDS ── */
  const showCards = prog >= 0.88;
  productReveal.classList.toggle('visible', showCards);

  if (showCards) {
    const t = mapRange(prog, 0.88, 0.97);
    cardShoulder.classList.toggle('show', t > 0.0);
    cardHanger  .classList.toggle('show', t > 0.33);
    cardBra     .classList.toggle('show', t > 0.66);
  } else {
    cardShoulder.classList.remove('show');
    cardHanger  .classList.remove('show');
    cardBra     .classList.remove('show');
  }
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); // run once on load

/* ─── PRODUCT CATALOGUE TABS ────────────────────── */
const tabBtns   = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;

    tabBtns.forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-selected', String(b === btn));
    });
    tabPanels.forEach(p => {
      const isActive = p.id === `panel-${target}`;
      p.classList.toggle('active', isActive);
      // re-trigger reveal animations for cards in the new panel
      if (isActive) {
        p.querySelectorAll('.reveal-child').forEach((el, i) => {
          el.style.opacity   = '0';
          el.style.transform = 'translateY(40px)';
          setTimeout(() => {
            el.style.opacity   = '1';
            el.style.transform = 'none';
          }, i * 80 + 50);
        });
      }
    });
  });
});

/* ─── INTERSECTION OBSERVER — reveal-child ──────── */
const ioConfig = { threshold: 0.12, rootMargin: '0px 0px -40px 0px' };

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  });
}, ioConfig);

document.querySelectorAll('.reveal-child').forEach(el => io.observe(el));

/* ─── CONTACT FORM SUBMIT ───────────────────────── */
// Change this to your deployed backend URL when live on Render/Railway
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:3001'
  : 'https://sk-enterprises-api.onrender.com'; // ← update after backend deploy

const contactForm   = document.getElementById('contactForm');
const formSuccess   = document.getElementById('formSuccess');
const submitEnquiry = document.getElementById('submitEnquiry');

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name    = document.getElementById('fname').value.trim();
  const email   = document.getElementById('femail').value.trim();
  const phone   = document.getElementById('fphone').value.trim();
  const product = document.getElementById('fproduct').value;
  const message = document.getElementById('fmessage').value.trim();

  // Client-side validation
  if (!name || !email || !message) {
    [
      { el: document.getElementById('fname'),     val: name },
      { el: document.getElementById('femail'),    val: email },
      { el: document.getElementById('fmessage'),  val: message },
    ].forEach(({ el, val }) => {
      if (!val) {
        el.style.borderColor = '#f87171';
        el.addEventListener('input', () => el.style.borderColor = '', { once: true });
      }
    });
    return;
  }

  submitEnquiry.textContent = 'Sending…';
  submitEnquiry.disabled    = true;
  formSuccess.style.display = 'none';

  try {
    const res  = await fetch(`${API_BASE}/api/enquiry`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ name, email, phone, product, message }),
    });
    const data = await res.json();

    if (res.ok && data.success) {
      formSuccess.textContent   = `✔ Thank you ${name}! We'll contact you within 24 hours. (Ref: ${data.id})`;
      formSuccess.style.display = 'block';
      contactForm.reset();
    } else {
      throw new Error(data.message || 'Something went wrong.');
    }
  } catch (err) {
    // Fallback: open mailto if backend is not running yet
    console.warn('Backend not available, using mailto fallback:', err.message);
    formSuccess.textContent   = '✔ Opening your email client…';
    formSuccess.style.display = 'block';
    const mailTo = `mailto:theskenterprises9@gmail.com?subject=Enquiry from ${encodeURIComponent(name)}&body=${encodeURIComponent(`Name: ${name}\nPhone: ${phone}\nProduct: ${product}\n\nMessage:\n${message}`)}`;
    setTimeout(() => { window.location.href = mailTo; }, 400);
  } finally {
    submitEnquiry.textContent = 'Send Enquiry';
    submitEnquiry.disabled    = false;
  }
});

/* ─── SMOOTH ANCHOR SCROLLING with header offset ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─── GOLDEN PARTICLE SPARKLE ON HERO ───────────── */
function createSparkle() {
  const hero = document.querySelector('.hero__sticky');
  if (!hero) return;
  const el = document.createElement('div');
  el.style.cssText = `
    position:absolute;
    width:${Math.random() * 3 + 1}px;
    height:${Math.random() * 3 + 1}px;
    border-radius:50%;
    background:rgba(201,168,76,${Math.random() * 0.6 + 0.2});
    left:${Math.random() * 100}%;
    top:${Math.random() * 100}%;
    pointer-events:none;
    animation: sparkle-anim ${Math.random() * 3 + 2}s ease-out forwards;
    z-index:0;
  `;
  hero.appendChild(el);
  setTimeout(() => el.remove(), 5000);
}

// inject sparkle keyframe
const sparkleStyle = document.createElement('style');
sparkleStyle.textContent = `
  @keyframes sparkle-anim {
    0%   { opacity: 0; transform: scale(0) translateY(0); }
    30%  { opacity: 1; transform: scale(1) translateY(-${Math.random()*20+10}px); }
    100% { opacity: 0; transform: scale(0.5) translateY(-${Math.random()*60+40}px); }
  }
`;
document.head.appendChild(sparkleStyle);

setInterval(createSparkle, 700);

/* ─── INITIAL ANIMATION ENTRY ───────────────────── */
// Animate suit-stage in on load
const suitStage = document.getElementById('suitStage');
suitStage.style.opacity = '0';
suitStage.style.transform = 'translateY(30px) scale(0.96)';
suitStage.style.transition = 'opacity 1.2s ease, transform 1.2s ease';

window.addEventListener('load', () => {
  setTimeout(() => {
    suitStage.style.opacity   = '1';
    suitStage.style.transform = 'none';
  }, 300);
});

/* ─── PRODUCT CARD HOVER DEPTH TILT ─────────────── */
document.querySelectorAll('.prod-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2);
    const dy     = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `translateY(-6px) rotateX(${-dy * 5}deg) rotateY(${dx * 5}deg)`;
    card.style.transition = 'none';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform  = '';
    card.style.transition = '';
  });
});

console.log('%c SK Enterprises 🎩 — Quality · Trust · Growth', 'color:#c9a84c; font-size:14px; font-weight:bold;');
