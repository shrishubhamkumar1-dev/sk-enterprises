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
    0.70 – 0.90  →  chest fades, final fit details come forward  (cap 3)
    0.90 – 1.00  →  product cards pop in, final assembly view
*/

const suitCoat       = document.getElementById('suitCoat');
const suitChest      = document.getElementById('suitChest');
const shoulderLeft   = document.getElementById('shoulderLeft');
const shoulderRight  = document.getElementById('shoulderRight');
const suitHanger     = document.getElementById('suitHanger');

const cap1           = document.getElementById('cap1');
const cap2           = document.getElementById('cap2');
const cap3           = document.getElementById('cap3');

const productReveal  = document.getElementById('productReveal');
const cardShoulder   = document.getElementById('cardShoulder');
const cardHanger     = document.getElementById('cardHanger');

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

  /* ── PRODUCT REVEAL CARDS ── */
  const showCards = prog >= 0.88;
  productReveal.classList.toggle('visible', showCards);

  if (showCards) {
    const t = mapRange(prog, 0.88, 0.97);
    cardShoulder.classList.toggle('show', t > 0.0);
    cardHanger  .classList.toggle('show', t > 0.33);
  } else {
    cardShoulder.classList.remove('show');
    cardHanger  .classList.remove('show');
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

/* ─── PRODUCT QUICK VIEW ────────────────────────── */
const productModal = document.getElementById('productModal');
const productModalOverlay = document.getElementById('productModalOverlay');
const productModalClose = document.getElementById('productModalClose');
const productModalDialog = productModal?.querySelector('.product-modal__dialog');
const productModalImage = document.getElementById('productModalImage');
const productModalThumbs = document.getElementById('productModalThumbs');
const productModalCategory = document.getElementById('productModalCategory');
const productModalTitle = document.getElementById('productModalTitle');
const productModalDescription = document.getElementById('productModalDescription');
const productModalType = document.getElementById('productModalType');
const productModalAddQuote = document.getElementById('productModalAddQuote');
let activeProductCard = null;

const productGallery = {
  'prod-sw12hilson': ['images/products/shoulderpad/SW-12-HILSON/1.jpeg'],
  'prod-swortf6': ['images/products/shoulderpad/SW-OR-TF-6/1.jpeg', 'images/products/shoulderpad/SW-OR-TF-6/2.jpeg', 'images/products/shoulderpad/SW-OR-TF-6/3.jpeg'],
  'prod-lm10': ['images/products/shoulderpad/lm-10/LM-10.jpeg', 'images/products/shoulderpad/lm-10/WhatsApp Image 2026-08-09 at 4.59.39 PM.jpeg', 'images/products/shoulderpad/lm-10/3.jpeg', 'images/products/shoulderpad/lm-10/4.jpeg'],
  'prod-lm12': ['images/products/shoulderpad/lm-12/1.jpeg', 'images/products/shoulderpad/lm-12/2.jpeg', 'images/products/shoulderpad/lm-12/3.jpeg'],
  'prod-lm8': ['images/products/shoulderpad/lm-8/1.jpeg', 'images/products/shoulderpad/lm-8/2.jpeg'],
  'prod-nw8': ['images/products/shoulderpad/nw-8/1.jpeg', 'images/products/shoulderpad/nw-8/2.jpeg'],
  'prod-sf12hilson': ['images/products/shoulderpad/sf-12-hilson/1.jpeg', 'images/products/shoulderpad/sf-12-hilson/2.jpeg', 'images/products/shoulderpad/sf-12-hilson/3.jpeg', 'images/products/shoulderpad/sf-12-hilson/4.jpeg'],
  'prod-sw12': ['images/products/shoulderpad/sw-12/1.jpeg', 'images/products/shoulderpad/sw-12/2.jpeg', 'images/products/shoulderpad/sw-12/3.jpeg', 'images/products/shoulderpad/sw-12/4.jpeg'],
  'prod-plastic-hanger': ['images/products/hangers/Plastic-Coat-Hanger.jpg'],
  'prod-hanger-h1': ['images/products/hangers/H1.avif'],
  'prod-foam-bracup': ['images/products/bracups/foam-bra-cups.jpg'],
  'prod-moulded-bracup': ['images/products/bracups/514VqJf05ZS._AC_UY1100_.jpg'],
  'prod-chest-standard': ['images/products/chest piece/chest-piece.jpg'],
  'prod-chest-premium': ['images/products/chest piece/images.jpeg'],
};

function setProductModalImage(images, imageIndex) {
  const image = images[imageIndex];
  productModalImage.src = image;
  productModalImage.alt = `${productModalTitle.textContent} — image ${imageIndex + 1}`;
  productModalThumbs.querySelectorAll('button').forEach((button, index) => {
    const selected = index === imageIndex;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-current', selected ? 'true' : 'false');
  });
}

function openProductModal(card) {
  const name = card.querySelector('.prod-card__name')?.textContent.trim() || 'Product';
  const description = card.querySelector('.prod-card__desc')?.textContent.trim() || '';
  const quoteButton = card.querySelector('.btn--add-quote');
  const category = quoteButton?.dataset.category || 'Product';
  const isManufactured = card.querySelector('.prod-badge')?.textContent.trim() === 'Manufacturing';
  const images = productGallery[card.id] || [card.querySelector('img').src];

  activeProductCard = card;
  productModalTitle.textContent = name;
  productModalDescription.textContent = description;
  productModalCategory.textContent = category;
  productModalType.textContent = isManufactured ? 'Made to specification' : 'Bulk supply';
  productModalThumbs.innerHTML = '';
  images.forEach((src, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'product-modal__thumb';
    button.setAttribute('aria-label', `Show image ${index + 1} of ${images.length}`);
    button.innerHTML = `<img src="${src}" alt="" />`;
    button.addEventListener('click', () => setProductModalImage(images, index));
    productModalThumbs.appendChild(button);
  });
  setProductModalImage(images, 0);
  productModal.classList.add('open');
  productModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  productModalDialog.focus();
}

function closeProductModal() {
  if (!productModal?.classList.contains('open')) return;
  productModal.classList.remove('open');
  productModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  activeProductCard?.focus();
  activeProductCard = null;
}

document.querySelectorAll('.prod-card').forEach(card => {
  const imageWrap = card.querySelector('.prod-card__img-wrap');
  imageWrap.tabIndex = 0;
  imageWrap.setAttribute('role', 'button');
  imageWrap.setAttribute('aria-label', `View details for ${card.querySelector('.prod-card__name')?.textContent.trim() || 'product'}`);
  card.addEventListener('click', event => {
    if (!event.target.closest('.btn--add-quote')) openProductModal(card);
  });
  imageWrap.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openProductModal(card);
    }
  });
});

productModalClose?.addEventListener('click', closeProductModal);
productModalOverlay?.addEventListener('click', closeProductModal);
productModalAddQuote?.addEventListener('click', () => {
  const quoteButton = activeProductCard?.querySelector('.btn--add-quote');
  closeProductModal();
  quoteButton?.click();
});

/* ─── CONTACT FORM SUBMIT ───────────────────────── */
// Change this to your deployed backend URL when live on Render/Railway
const API_BASE = ['', 'localhost', '127.0.0.1'].includes(window.location.hostname)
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
  const items   = getCartItems();
  const hasCartItems = items.length > 0;

  // Client-side validation
  if (!name || !email || (!message && !hasCartItems)) {
    [
      { el: document.getElementById('fname'),    val: name },
      { el: document.getElementById('femail'),   val: email },
      { el: document.getElementById('fmessage'), val: message },
    ].forEach(({ el, val }) => {
      if (!val && (!hasCartItems || el.id !== 'fmessage')) {
        el.style.borderColor = '#f87171';
        el.addEventListener('input', () => el.style.borderColor = '', { once: true });
      }
    });
    return;
  }

  const isOrderSubmission = hasCartItems;
  submitEnquiry.textContent = isOrderSubmission ? 'Placing order…' : 'Sending…';
  submitEnquiry.disabled    = true;
  formSuccess.style.display = 'none';

  try {
    const endpoint = isOrderSubmission ? `${API_BASE}/api/orders` : `${API_BASE}/api/enquiry`;
    const payload = isOrderSubmission
      ? { name, email, phone, items, notes: message }
      : { name, email, phone, product: product || 'General enquiry', message, items };

    const res  = await fetch(endpoint, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok && data.success) {
      formSuccess.textContent = isOrderSubmission
        ? `✔ Order submitted successfully! Your reference is ${data.id}. We'll confirm by email shortly.`
        : `✔ Thank you ${name}! We'll contact you within 24 hours. (Ref: ${data.id})`;
      formSuccess.style.display = 'block';
      contactForm.reset();
      clearCart();
    } else {
      throw new Error(data.message || 'Something went wrong.');
    }
  } catch (err) {
    console.error('Submission failed:', err.message);
    formSuccess.textContent   = isOrderSubmission
      ? 'We could not place your order right now. Please try again in a moment.'
      : 'We could not send your request right now. Please try again in a moment.';
    formSuccess.style.display = 'block';
  } finally {
    submitEnquiry.textContent = isOrderSubmission ? 'Place Order' : 'Send Enquiry';
    submitEnquiry.disabled    = false;
  }
});

/* ─── B2B QUOTE CART SYSTEM ─────────────────────── */
let cart = [];
try {
  const savedCart = JSON.parse(localStorage.getItem('sk_cart'));
  cart = Array.isArray(savedCart) ? savedCart : [];
} catch {
  localStorage.removeItem('sk_cart');
}

const cartDrawer       = document.getElementById('cartDrawer');
const cartOverlay      = document.getElementById('cartOverlay');
const cartClose        = document.getElementById('cartClose');
const floatingCartBtn  = document.getElementById('floatingCartBtn');
const cartCount        = document.getElementById('cartCount');
const cartItemsList    = document.getElementById('cartItemsList');
const cartEmptyMsg     = document.getElementById('cartEmptyMsg');
const checkoutBtn      = document.getElementById('checkoutBtn');
const whatsAppQuoteBtn = document.getElementById('whatsAppQuoteBtn');

const cartSummaryBox   = document.getElementById('cartSummaryBox');
const cartSummaryList  = document.getElementById('cartSummaryList');
const fproductGroup    = document.getElementById('fproductGroup');

const quoteModal         = document.getElementById('quoteModal');
const quoteOverlay       = document.getElementById('quoteOverlay');
const modalItemName      = document.getElementById('modalItemName');
const modalItemCategory  = document.getElementById('modalItemCategory');
const modalQuantity      = document.getElementById('modalQuantity');
const modalFabric        = document.getElementById('modalFabric');
const modalSize          = document.getElementById('modalSize');
const modalNotes         = document.getElementById('modalNotes');
const modalAddQuote      = document.getElementById('modalAddQuote');
const modalCloseQuote    = document.getElementById('modalCloseQuote');
const modalCancelQuote   = document.getElementById('modalCancelQuote');
let pendingQuoteItem     = null;

function saveCart() {
  localStorage.setItem('sk_cart', JSON.stringify(cart));
  updateCartUI();
}

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = String(value || '');
  return element.innerHTML;
}

function getCartItems() {
  return cart;
}

function clearCart() {
  cart = [];
  saveCart();
}

function updateCartUI() {
  // Update badge count
  const totalCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  cartCount.textContent = totalCount > 1000 ? (totalCount / 1000).toFixed(1) + 'k' : totalCount;
  floatingCartBtn.classList.toggle('has-items', cart.length > 0);

  // Render list items
  cartItemsList.innerHTML = '';
  if (cart.length === 0) {
    cartEmptyMsg.style.display = 'block';
    checkoutBtn.style.display = 'none';
    whatsAppQuoteBtn.style.display = 'none';
    cartSummaryBox.style.display = 'none';
    if (fproductGroup) fproductGroup.style.display = 'block';
  } else {
    cartEmptyMsg.style.display = 'none';
    checkoutBtn.style.display = 'block';
    whatsAppQuoteBtn.style.display = 'block';
    if (fproductGroup) fproductGroup.style.display = 'none';
    cartSummaryBox.style.display = 'block';
    
    cartSummaryList.innerHTML = '';

    cart.forEach((item, index) => {
      // For cart drawer
      const li = document.createElement('li');
      li.className = 'cart-item';
      const customizationText = item.customization ? `
          <div class="cart-item__meta">
            ${item.customization.fabric ? `<span>Fabric: ${escapeHtml(item.customization.fabric)}</span>` : ''}
            ${item.customization.size ? `<span>Size: ${escapeHtml(item.customization.size)}</span>` : ''}
            ${item.customization.notes ? `<span>${escapeHtml(item.customization.notes)}</span>` : ''}
          </div>` : '';
      li.innerHTML = `
        <div class="cart-item__info">
          <span class="cart-item__name">${escapeHtml(item.name)}</span>
          <span class="cart-item__cat">${escapeHtml(item.category)}</span>
          ${customizationText}
        </div>
        <div class="cart-item__actions">
          <button type="button" class="qty-btn" onclick="adjustQty(${index}, -100)">-</button>
          <span class="qty-val">${item.quantity}</span>
          <button type="button" class="qty-btn" onclick="adjustQty(${index}, 100)">+</button>
          <button type="button" class="remove-item-btn" onclick="removeFromCart(${index})" title="Remove">✕</button>
        </div>
      `;
      cartItemsList.appendChild(li);

      // For checkout summary
      const summaryLi = document.createElement('li');
      summaryLi.innerHTML = `<strong>${escapeHtml(item.name)}</strong> (${item.quantity} units)`;
      cartSummaryList.appendChild(summaryLi);
    });
  }
}

// Global functions for inline event handlers
window.adjustQty = (index, amount) => {
  cart[index].quantity = Math.max(100, cart[index].quantity + amount);
  saveCart();
};

window.removeFromCart = (index) => {
  cart.splice(index, 1);
  saveCart();
};

/* ─── LOOKUP PRODUCT BY NAME + CATEGORY ─────── */
function findProductByNameCategory(name, category) {
  return Object.values(PRODUCTS).find(p => p.name === name && p.category === category) || null;
}

// Add to Cart handler
document.querySelectorAll('.btn--add-quote').forEach(btn => {
  btn.addEventListener('click', () => {
    const product = findProductByNameCategory(btn.dataset.name, btn.dataset.category);
    const item = {
      productId: product ? product.productId : null,
      name: btn.dataset.name,
      category: btn.dataset.category,
      quantity: 100,
      customization: {
        fabric: '',
        size: '',
        notes: '',
      },
    };
    openQuoteModal(item);
  });
});

function openQuoteModal(item) {
  pendingQuoteItem = item;
  modalItemName.textContent     = item.name;
  modalItemCategory.textContent = item.category;
  modalQuantity.value           = item.quantity;
  modalFabric.value             = '';
  modalSize.value               = '';
  modalNotes.value              = '';
  quoteModal.classList.add('open');
  quoteModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
  modalQuantity.focus();
}

function closeQuoteModal() {
  quoteModal.classList.remove('open');
  quoteModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  pendingQuoteItem = null;
}

modalCloseQuote.addEventListener('click', closeQuoteModal);
modalCancelQuote.addEventListener('click', closeQuoteModal);
quoteOverlay.addEventListener('click', closeQuoteModal);

modalAddQuote.addEventListener('click', () => {
  if (!pendingQuoteItem) return;
  const quantity = Number(modalQuantity.value) || 0;
  if (quantity < 100) {
    modalQuantity.focus();
    return;
  }

  const customization = {
    fabric: modalFabric.value.trim(),
    size: modalSize.value.trim(),
    notes: modalNotes.value.trim(),
  };

  cart.push({
    productId: pendingQuoteItem.productId,
    name: pendingQuoteItem.name,
    category: pendingQuoteItem.category,
    quantity,
    customization,
  });

  const productName = pendingQuoteItem.name;
  saveCart();
  closeQuoteModal();

  const btn = document.querySelector(`.btn--add-quote[data-name="${CSS.escape(productName)}"]`);
  if (btn) {
    const originalText = btn.textContent;
    btn.textContent = '✓ Added';
    btn.style.backgroundColor = '#10b981';
    btn.style.borderColor = '#10b981';
    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.backgroundColor = '';
      btn.style.borderColor = '';
    }, 1000);
  }

  openCart();
});

function openCart() {
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
}

floatingCartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

checkoutBtn.addEventListener('click', () => {
  closeCart();
  const contactSec = document.getElementById('contact');
  const top = contactSec.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({ top, behavior: 'smooth' });
});

whatsAppQuoteBtn.addEventListener('click', () => {
  if (!cart.length) return;
  const items = cart.map(item => {
    const details = [
      item.customization?.fabric && `Fabric: ${item.customization.fabric}`,
      item.customization?.size && `Size: ${item.customization.size}`,
      item.customization?.notes && `Notes: ${item.customization.notes}`,
    ].filter(Boolean);
    return `- ${item.name} (${item.category}): ${item.quantity} units${details.length ? ` [${details.join('; ')}]` : ''}`;
  }).join('\n');
  const message = `Hello SK Enterprises, I would like a bulk quote for:\n\n${items}\n\nPlease contact me with pricing and availability.`;
  window.open(`https://wa.me/919891101357?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (productModal?.classList.contains('open')) closeProductModal();
  if (quoteModal.classList.contains('open')) closeQuoteModal();
  if (cartDrawer.classList.contains('open')) closeCart();
  if (reviewModal?.classList.contains('open')) closeReviewModal();
});

/* ─── TESTIMONIALS SLIDER & REVIEWS ──────────────── */
const btnWriteReview = document.getElementById('btnWriteReview');
const reviewModal    = document.getElementById('reviewModal');
const reviewOverlay  = document.getElementById('reviewOverlay');
const reviewClose    = document.getElementById('reviewClose');
const reviewForm     = document.getElementById('reviewForm');
const reviewSuccess  = document.getElementById('reviewSuccess');
const testimonialSlider = document.getElementById('testimonialSlider');

function openReviewModal() {
  reviewModal.classList.add('open');
  reviewModal.setAttribute('aria-hidden', 'false');
}

function closeReviewModal() {
  reviewModal.classList.remove('open');
  reviewModal.setAttribute('aria-hidden', 'true');
  reviewSuccess.style.display = 'none';
  reviewForm.reset();
}

if (btnWriteReview) btnWriteReview.addEventListener('click', openReviewModal);
if (reviewClose) reviewClose.addEventListener('click', closeReviewModal);
if (reviewOverlay) reviewOverlay.addEventListener('click', closeReviewModal);

if (reviewForm) {
  reviewForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name     = document.getElementById('revName').value.trim();
    const email    = document.getElementById('revEmail').value.trim();
    const rating   = document.querySelector('input[name="rating"]:checked').value;
    const category = document.getElementById('revCategory').value;
    const feedback = document.getElementById('revFeedback').value.trim();

    if (!name || !feedback) return;

    const submitBtn = document.getElementById('submitReview');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting…';

    try {
      const res = await fetch(`${API_BASE}/api/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, rating, category, feedback }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        reviewSuccess.textContent = '✔ Review submitted! Thank you for your feedback.';
        reviewSuccess.style.display = 'block';
        setTimeout(closeReviewModal, 2500);
      } else {
        throw new Error(data.message || 'Submission failed.');
      }
    } catch (err) {
      console.error(err);
      reviewSuccess.textContent = '❌ Submission failed. Please try again.';
      reviewSuccess.style.display = 'block';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Review';
    }
  });
}

// Load testimonials from server
async function loadTestimonials() {
  try {
    const res = await fetch(`${API_BASE}/api/testimonials`);
    const data = await res.json();
    if (res.ok && data.success && data.data.length > 0) {
      testimonialSlider.innerHTML = '';
      data.data.forEach(item => {
        const stars = '⭐'.repeat(item.rating);
        const card = document.createElement('div');
        card.className = 'testimonial-card';
        card.innerHTML = `
          <div class="testimonial-stars">${stars}</div>
          <p class="testimonial-text">"${item.feedback}"</p>
          <span class="testimonial-author">${item.name} (${item.category})</span>
        `;
        testimonialSlider.appendChild(card);
      });
      startTestimonialSlider();
    } else {
      // Fallback already in HTML
      startTestimonialSlider();
    }
  } catch (err) {
    console.warn('Could not fetch testimonials, using fallback values.', err.message);
    startTestimonialSlider();
  }
}

// Slider cycling logic
let activeSlide = 0;
let slideInterval = null;

function startTestimonialSlider() {
  const cards = testimonialSlider.querySelectorAll('.testimonial-card');
  if (cards.length <= 1) return;
  
  // Clean up any old intervals
  if (slideInterval) clearInterval(slideInterval);
  
  // Set initial state
  cards.forEach((c, idx) => {
    c.style.display = idx === 0 ? 'block' : 'none';
    c.style.opacity = idx === 0 ? '1' : '0';
  });

  slideInterval = setInterval(() => {
    const nextSlide = (activeSlide + 1) % cards.length;
    
    // Fade out current slide
    cards[activeSlide].style.transition = 'opacity 0.6s ease';
    cards[activeSlide].style.opacity = '0';
    
    setTimeout(() => {
      cards[activeSlide].style.display = 'none';
      
      // Fade in next slide
      cards[nextSlide].style.display = 'block';
      cards[nextSlide].offsetHeight; // Trigger reflow
      cards[nextSlide].style.transition = 'opacity 0.6s ease';
      cards[nextSlide].style.opacity = '1';
      
      activeSlide = nextSlide;
    }, 600);
  }, 6000); // cycle every 6s
}

// Load testimonials on load
window.addEventListener('DOMContentLoaded', () => {
  loadTestimonials();
  updateCartUI();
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
