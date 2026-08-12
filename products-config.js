/**
 * SK Enterprises — Centralized Product Configuration
 * ================================================
 * Single source of truth for all products.
 * Used by cart, product display, admin portal, and future ERP integration.
 */

'use strict';

const PRODUCTS = {
  /* ══════════════════════════════════════════════
     SHOULDER PADS (SP-xxx)
  ══════════════════════════════════════════════ */

  'SP-001': {
    productId: 'SP-001',
    name: 'SW-12 Hilson',
    category: 'Shoulder Pads',
    type: 'Manufacturing',
    description: 'Classic structured shoulder pad. Ideal for blazers & formal coats.',
    images: ['images/products/shoulderpad/SW-12-HILSON/1.jpeg'],
    htmlId: 'prod-sw12hilson',
    customizationFields: ['size', 'density', 'material', 'notes'],
  },

  'SP-002': {
    productId: 'SP-002',
    name: 'SW-OR-TF-6',
    category: 'Shoulder Pads',
    type: 'Manufacturing',
    description: 'Semi-circular precision pad for tailored garments & formal suiting.',
    images: [
      'images/products/shoulderpad/SW-OR-TF-6/1.jpeg',
      'images/products/shoulderpad/SW-OR-TF-6/2.jpeg',
      'images/products/shoulderpad/SW-OR-TF-6/3.jpeg',
    ],
    htmlId: 'prod-swortf6',
    customizationFields: ['size', 'density', 'material', 'notes'],
  },

  'SP-003': {
    productId: 'SP-003',
    name: 'LM-10',
    category: 'Shoulder Pads',
    type: 'Manufacturing',
    description: 'Lightweight moulded shoulder pad with premium finish.',
    images: [
      'images/products/shoulderpad/lm-10/LM-10.jpeg',
      'images/products/shoulderpad/lm-10/WhatsApp Image 2026-08-09 at 4.59.39 PM.jpeg',
      'images/products/shoulderpad/lm-10/3.jpeg',
      'images/products/shoulderpad/lm-10/4.jpeg',
    ],
    htmlId: 'prod-lm10',
    customizationFields: ['size', 'density', 'material', 'notes'],
  },

  'SP-004': {
    productId: 'SP-004',
    name: 'LM-12',
    category: 'Shoulder Pads',
    type: 'Manufacturing',
    description: 'Extended-size shoulder pad for executive suiting collections.',
    images: [
      'images/products/shoulderpad/lm-12/1.jpeg',
      'images/products/shoulderpad/lm-12/2.jpeg',
      'images/products/shoulderpad/lm-12/3.jpeg',
    ],
    htmlId: 'prod-lm12',
    customizationFields: ['size', 'density', 'material', 'notes'],
  },

  'SP-005': {
    productId: 'SP-005',
    name: 'LM-8',
    category: 'Shoulder Pads',
    type: 'Manufacturing',
    description: 'Slim-profile pad for jackets requiring subtle structure.',
    images: [
      'images/products/shoulderpad/lm-8/1.jpeg',
      'images/products/shoulderpad/lm-8/2.jpeg',
    ],
    htmlId: 'prod-lm8',
    customizationFields: ['size', 'density', 'material', 'notes'],
  },

  'SP-006': {
    productId: 'SP-006',
    name: 'NW-8',
    category: 'Shoulder Pads',
    type: 'Manufacturing',
    description: 'Natural-feel woven pad for fashion-forward garments.',
    images: [
      'images/products/shoulderpad/nw-8/1.jpeg',
      'images/products/shoulderpad/nw-8/2.jpeg',
    ],
    htmlId: 'prod-nw8',
    customizationFields: ['size', 'density', 'material', 'notes'],
  },

  'SP-007': {
    productId: 'SP-007',
    name: 'SF-12 Hilson',
    category: 'Shoulder Pads',
    type: 'Manufacturing',
    description: 'Soft-foam variant of the Hilson series for comfortable wear.',
    images: [
      'images/products/shoulderpad/sf-12-hilson/1.jpeg',
      'images/products/shoulderpad/sf-12-hilson/2.jpeg',
      'images/products/shoulderpad/sf-12-hilson/3.jpeg',
      'images/products/shoulderpad/sf-12-hilson/4.jpeg',
    ],
    htmlId: 'prod-sf12hilson',
    customizationFields: ['size', 'density', 'material', 'notes'],
  },

  'SP-008': {
    productId: 'SP-008',
    name: 'SW-12',
    category: 'Shoulder Pads',
    type: 'Manufacturing',
    description: 'Standard-width structured pad. Best-selling model across collections.',
    images: [
      'images/products/shoulderpad/sw-12/1.jpeg',
      'images/products/shoulderpad/sw-12/2.jpeg',
      'images/products/shoulderpad/sw-12/3.jpeg',
      'images/products/shoulderpad/sw-12/4.jpeg',
    ],
    htmlId: 'prod-sw12',
    customizationFields: ['size', 'density', 'material', 'notes'],
  },

  /* ══════════════════════════════════════════════
     COAT HANGERS (HG-xxx)
  ══════════════════════════════════════════════ */

  'HG-001': {
    productId: 'HG-001',
    name: 'Plastic Coat Hanger',
    category: 'Coat Hangers',
    type: 'Trading',
    description: 'Premium black ABS plastic coat hanger with gold chrome hook. Durable and elegant.',
    images: ['images/products/hangers/Plastic-Coat-Hanger.jpg'],
    htmlId: 'prod-plastic-hanger',
    customizationFields: ['color', 'size', 'notes'],
  },

  'HG-002': {
    productId: 'HG-002',
    name: 'H1 Premium Hanger',
    category: 'Coat Hangers',
    type: 'Trading',
    description: 'Multi-purpose coat hanger for retail display and garment storage. Available in bulk.',
    images: ['images/products/hangers/H1.avif'],
    htmlId: 'prod-hanger-h1',
    customizationFields: ['color', 'size', 'notes'],
  },

  /* ══════════════════════════════════════════════
     BRA CUPS (BC-xxx)
  ══════════════════════════════════════════════ */

  'BC-001': {
    productId: 'BC-001',
    name: 'Foam Bra Cups',
    category: 'Bra Cups',
    type: 'Trading',
    description: 'Soft, skin-friendly foam bra cups. Available in multiple sizes. Ideal for innerwear manufacturers.',
    images: ['images/products/bracups/foam-bra-cups.jpg'],
    htmlId: 'prod-foam-bracup',
    customizationFields: ['size', 'color', 'density', 'notes'],
  },

  'BC-002': {
    productId: 'BC-002',
    name: 'Moulded Bra Cups',
    category: 'Bra Cups',
    type: 'Trading',
    description: 'Pre-shaped moulded cups for structured innerwear and swimwear applications.',
    images: ['images/products/bracups/514VqJf05ZS._AC_UY1100_.jpg'],
    htmlId: 'prod-moulded-bracup',
    customizationFields: ['size', 'color', 'material', 'notes'],
  },

  /* ══════════════════════════════════════════════
     CHEST PIECES (CP-xxx)
  ══════════════════════════════════════════════ */

  'CP-001': {
    productId: 'CP-001',
    name: 'Standard Chest Piece',
    category: 'Chest Pieces',
    type: 'Trading',
    description: 'Premium chest piece for structured bodice support. Used in formal wear and professional attire.',
    images: ['images/products/chest piece/chest-piece.jpg'],
    htmlId: 'prod-chest-standard',
    customizationFields: ['size', 'material', 'density', 'notes'],
  },

  'CP-002': {
    productId: 'CP-002',
    name: 'Premium Chest Piece',
    category: 'Chest Pieces',
    type: 'Trading',
    description: 'Enhanced chest piece with reinforced construction. Ideal for high-performance garments and business wear.',
    images: ['images/products/chest piece/images.jpeg'],
    htmlId: 'prod-chest-premium',
    customizationFields: ['size', 'material', 'density', 'notes'],
  },
};

/**
 * Get a product by productId
 * @param {string} productId - The product ID (e.g., 'SP-001')
 * @returns {object|null} The product object or null if not found
 */
function getProductById(productId) {
  return PRODUCTS[productId] || null;
}

/**
 * Get all products for a category
 * @param {string} category - The category name
 * @returns {array} Array of products in that category
 */
function getProductsByCategory(category) {
  return Object.values(PRODUCTS).filter(p => p.category === category);
}

/**
 * Get product by HTML element ID
 * @param {string} htmlId - The HTML ID (e.g., 'prod-sw12hilson')
 * @returns {object|null} The product object or null if not found
 */
function getProductByHtmlId(htmlId) {
  return Object.values(PRODUCTS).find(p => p.htmlId === htmlId) || null;
}

/**
 * Get all products
 * @returns {array} Array of all products
 */
function getAllProducts() {
  return Object.values(PRODUCTS);
}

/**
 * Get all categories
 * @returns {array} Array of unique categories
 */
function getAllCategories() {
  const categories = new Set();
  Object.values(PRODUCTS).forEach(p => categories.add(p.category));
  return Array.from(categories);
}
