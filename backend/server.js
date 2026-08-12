/**
 * SK Enterprises — Backend API Server
 * =====================================
 * Handles:
 *   POST /api/enquiry   → Customer enquiry / contact form
 *   POST /api/feedback  → Customer feedback / review
 *   GET  /api/enquiries → View all enquiries (admin)
 *   GET  /api/feedback  → View all feedback (admin)
 *   GET  /api/health    → Server health check
 *
 * Data is saved locally to /data/*.json
 * AND emailed to the business via Gmail SMTP (Nodemailer)
 */

'use strict';

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const nodemailer = require('nodemailer');
const rateLimit  = require('express-rate-limit');
const fs         = require('fs');
const path       = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app  = express();
const PORT = process.env.PORT || 3001;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

if (!process.env.ADMIN_TOKEN) {
  console.warn('⚠️ ADMIN_TOKEN not set. Admin routes are disabled until it is configured.');
}

/* ── DATA DIRECTORY ─────────────────────────────── */
const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');
const FEEDBACK_FILE  = path.join(DATA_DIR, 'feedback.json');
const ORDERS_FILE    = path.join(DATA_DIR, 'orders.json');

// Initialise files if they don't exist
[ENQUIRIES_FILE, FEEDBACK_FILE, ORDERS_FILE].forEach(f => {
  if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify([], null, 2));
});

/* ── HELPERS ─────────────────────────────────────── */
function readJSON(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return [];
  }
}

function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function saveRecord(filePath, record) {
  const data = readJSON(filePath);
  data.push(record);
  writeJSON(filePath, data);
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function requireAdmin(req, res, next) {
  if (!ADMIN_TOKEN) {
    return res.status(503).json({ success: false, message: 'Admin access has not been configured.' });
  }
  if (req.headers['x-admin-token'] !== ADMIN_TOKEN) {
    return res.status(401).json({ success: false, message: 'Unauthorised.' });
  }
  next();
}

/* ── EMAIL TRANSPORTER ───────────────────────────── */
let transporter = null;
let emailStatus = process.env.EMAIL_USER && process.env.EMAIL_PASS ? 'checking' : 'not_configured';

if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,   // Gmail App Password
    },
  });
  console.log('✅ Email transporter configured');
  transporter.verify()
    .then(() => {
      emailStatus = 'ready';
      console.log('✅ Email SMTP connection verified');
    })
    .catch(err => {
      emailStatus = 'error';
      console.error(`⚠️  Email SMTP verification failed: ${err.message}`);
    });
} else {
  console.warn('⚠️  EMAIL_USER / EMAIL_PASS not set — emails will be skipped (data still saved)');
}

async function sendEmail(toEmail, subject, htmlBody, replyTo) {
  if (!transporter || !isValidEmail(toEmail)) {
    console.error('Email was not sent: SMTP or a valid recipient email is not configured.');
    return false;
  }
  try {
    await transporter.sendMail({
      from:    `"SK Enterprises Website" <${process.env.EMAIL_USER}>`,
      to:      toEmail,
      replyTo: replyTo && isValidEmail(replyTo) ? replyTo : undefined,
      subject,
      html:    htmlBody,
    });
    console.log(`📧 Email sent to ${toEmail}: ${subject}`);
    return true;
  } catch (err) {
    console.error('Email error:', err.message);
    emailStatus = 'error';
    return false;
  }
}

/* ── MIDDLEWARE ──────────────────────────────────── */
app.use(helmet());
app.disable('x-powered-by');

// CORS — allow requests from your frontend
const allowedOrigins = [
  'http://localhost:8080',
  'http://127.0.0.1:8080',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow direct file:// page loads, curl, Postman, and localhost origins.
    if (!origin || origin === 'null' || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));

// Rate limiter — max 10 requests per 15 min per IP (per route)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many requests — please try again later.' },
});

/* ── VALIDATION HELPERS ──────────────────────────── */
const isValidEmail = e => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e));
const isValidPhone = p => !p || /^[\d\s\+\-()]{7,15}$/.test(String(p));
const sanitise     = s => String(s || '').trim().slice(0, 500).replace(/[<>]/g, '');
const getSupportEmail = () => process.env.SUPPORT_EMAIL || process.env.QUOTES_EMAIL || process.env.NOTIFY_EMAIL || process.env.EMAIL_USER;

/* ══════════════════════════════════════════════════
   ROUTES
══════════════════════════════════════════════════ */

/* ── Health check ── */
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    status:  'SK Enterprises API is running 🚀',
    time:    new Date().toISOString(),
    email: {
      configured: Boolean(transporter && getSupportEmail()),
      status: emailStatus,
    },
  });
});

/* ── POST /api/enquiry — Contact / Enquiry Form / B2B Quote Cart ── */
app.post('/api/enquiry', limiter, async (req, res) => {
  const { name, email, phone, product, message, items } = req.body;

  // Validation
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'Name, email and message are required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  if (!isValidPhone(phone)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' });
  }

  // Build record
  const record = {
    id:        `ENQ-${Date.now()}`,
    timestamp: new Date().toISOString(),
    name:      sanitise(name),
    email:     sanitise(email),
    phone:     sanitise(phone),
    product:   sanitise(product),
    message:   sanitise(message),
    items:     Array.isArray(items) ? items.slice(0, 30).map(i => ({
      name: sanitise(i.name),
      category: sanitise(i.category),
      quantity: Math.min(1000000, Math.max(1, parseInt(i.quantity, 10) || 1)),
      customization: {
        fabric: sanitise(i.customization?.fabric),
        size: sanitise(i.customization?.size),
        notes: sanitise(i.customization?.notes),
      },
    })).filter(i => i.name) : [],
    status:    'new',
  };

  // Save locally
  saveRecord(ENQUIRIES_FILE, record);
  console.log(`📥 New enquiry from: ${record.name} <${record.email}> (${record.items.length} items in cart)`);

  // Build cart items HTML for the email
  let itemsHtml = '';
  if (record.items.length > 0) {
    itemsHtml = `
      <div style="margin: 24px 0; background: #161622; padding: 20px; border-radius: 8px; border: 1px solid #c9a84c30;">
        <h3 style="color: #c9a84c; font-size: 16px; border-bottom: 1px solid #c9a84c40; padding-bottom: 8px; margin: 0 0 16px 0; text-transform: uppercase; letter-spacing: 1px;">Requested Items</h3>
        <table style="width:100%; border-collapse: collapse; text-align: left; font-size: 14px;">
          <thead>
            <tr style="border-bottom: 1px solid #c9a84c30;">
              <th style="padding: 8px 0; color: #c9a84c; width: 50%;">Item Name</th>
              <th style="padding: 8px 0; color: #c9a84c; width: 30%;">Category</th>
              <th style="padding: 8px 0; color: #c9a84c; text-align: right; width: 20%;">Qty</th>
            </tr>
          </thead>
          <tbody>
    `;
    record.items.forEach(item => {
      itemsHtml += `
        <tr style="border-bottom: 1px solid #c9a84c10;">
          <td style="padding: 8px 0; color: #f4f0e8;">${escapeHtml(item.name)}${item.customization.fabric ? `<br><small>Fabric: ${escapeHtml(item.customization.fabric)}</small>` : ''}${item.customization.size ? `<br><small>Size: ${escapeHtml(item.customization.size)}</small>` : ''}${item.customization.notes ? `<br><small>Notes: ${escapeHtml(item.customization.notes)}</small>` : ''}</td>
          <td style="padding: 8px 0; color: #c9a84c99; text-transform: capitalize;">${escapeHtml(item.category)}</td>
          <td style="padding: 8px 0; text-align: right; font-weight: bold; color: #c9a84c;">${item.quantity}</td>
        </tr>
      `;
    });
    itemsHtml += `
          </tbody>
        </table>
      </div>
    `;
  }

  // Send email notification
  const recipient = getSupportEmail();
  const businessEmailSent = await sendEmail(
    recipient,
    `🎩 New Enquiry — ${record.name} | SK Enterprises Website`,
    `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0e0e14; color: #f4f0e8; padding: 32px; border-radius: 12px; border: 1px solid #c9a84c40;">
      <div style="text-align:center; margin-bottom: 24px;">
        <h1 style="color: #c9a84c; font-size: 24px; margin: 0;">SK Enterprises</h1>
        <p style="color: #c9a84c99; font-size: 12px; letter-spacing: 2px; text-transform: uppercase;">New Website Enquiry</p>
      </div>
      <table style="width:100%; border-collapse: collapse;">
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; width: 30%; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">ID</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${record.id}</td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Name</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${record.name}</td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Email</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;"><a href="mailto:${record.email}" style="color:#c9a84c;">${record.email}</a></td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Phone</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${record.phone || '—'}</td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Product</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${record.product || '—'}</td></tr>
        <tr><td style="padding: 10px 0; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; vertical-align: top;">Message</td>
            <td style="padding: 10px 0; font-size: 14px; line-height: 1.7;">${record.message}</td></tr>
      </table>
      
      ${itemsHtml}

      <div style="margin-top: 28px; text-align: center;">
        <a href="mailto:${record.email}" style="background: linear-gradient(135deg,#c9a84c,#e2c677); color: #07070a; padding: 12px 28px; border-radius: 100px; font-size: 13px; font-weight: bold; text-decoration: none; letter-spacing: 1px;">Reply to ${record.name}</a>
      </div>
      <p style="text-align:center; font-size: 11px; color: #ffffff40; margin-top: 28px;">SK Enterprises · B-106, DSIDC Bawana, New Delhi</p>
    </div>
    `,
    record.email
  );

  // A confirmation is helpful but must never prevent the business from receiving the enquiry.
  await sendEmail(
    record.email,
    `We received your enquiry (${record.id}) | SK Enterprises`,
    `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:28px;color:#222;">
      <h1 style="color:#8c6c1d;">Thank you, ${escapeHtml(record.name)}</h1>
      <p>We have received your enquiry and will contact you within 24 hours.</p>
      <p><strong>Reference:</strong> ${escapeHtml(record.id)}</p>
      ${record.items.length ? `<p><strong>Requested items:</strong></p><ul>${record.items.map(item => `<li>${escapeHtml(item.name)} — ${item.quantity} units</li>`).join('')}</ul>` : ''}
      <p>SK Enterprises<br>B-106, DSIDC Bawana, New Delhi</p>
    </div>`
  );

  if (!businessEmailSent) {
    return res.status(503).json({
      success: false,
      message: 'Your request was recorded, but our email service is unavailable. Please try again shortly.',
      id: record.id,
    });
  }

  res.status(201).json({
    success: true,
    message: "Thank you! We've received your enquiry and will contact you within 24 hours.",
    id:      record.id,
  });
});

/* ── POST /api/feedback — Customer Feedback ── */
app.post('/api/feedback', limiter, async (req, res) => {
  const { name, email, rating, category, feedback } = req.body;

  // Validation
  if (!name || !feedback) {
    return res.status(400).json({ success: false, message: 'Name and feedback are required.' });
  }
  if (email && !isValidEmail(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  const ratingNum = parseInt(rating) || 5;
  if (ratingNum < 1 || ratingNum > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
  }

  const record = {
    id:        `FBK-${Date.now()}`,
    timestamp: new Date().toISOString(),
    name:      sanitise(name),
    email:     sanitise(email),
    rating:    ratingNum,
    category:  sanitise(category) || 'General',
    feedback:  sanitise(feedback),
    status:    'pending', // pending approval for display on homepage
  };

  saveRecord(FEEDBACK_FILE, record);
  console.log(`💬 New feedback from: ${record.name} — ⭐ ${record.rating}/5`);

  // Stars string
  const stars = '⭐'.repeat(record.rating) + '☆'.repeat(5 - record.rating);

  const recipient = process.env.FEEDBACK_EMAIL || getSupportEmail();
  await sendEmail(
    recipient,
    `💬 New Feedback ${stars} — ${record.name} | SK Enterprises`,
    `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0e0e14; color: #f4f0e8; padding: 32px; border-radius: 12px; border: 1px solid #c9a84c40;">
      <div style="text-align:center; margin-bottom: 24px;">
        <h1 style="color: #c9a84c; font-size: 24px; margin: 0;">SK Enterprises</h1>
        <p style="color: #c9a84c99; font-size: 12px; letter-spacing: 2px; text-transform: uppercase;">Customer Feedback Received</p>
      </div>
      <div style="text-align:center; font-size: 32px; margin: 16px 0;">${stars}</div>
      <table style="width:100%; border-collapse: collapse;">
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; width: 30%; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">From</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${record.name}</td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Email</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${record.email || '—'}</td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Rating</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${record.rating}/5</td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Category</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${record.category}</td></tr>
        <tr><td style="padding: 10px 0; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; vertical-align: top;">Feedback</td>
            <td style="padding: 10px 0; font-size: 14px; line-height: 1.7;">${record.feedback}</td></tr>
      </table>
      <p style="text-align:center; font-size: 11px; color: #ffffff40; margin-top: 28px;">SK Enterprises · B-106, DSIDC Bawana, New Delhi</p>
    </div>
    `
  );

  res.status(201).json({
    success: true,
    message: 'Thank you for your feedback! We appreciate it.',
    id:      record.id,
  });
});

/* ── GET /api/testimonials — Public approved testimonials ── */
app.get('/api/testimonials', (_req, res) => {
  const data = readJSON(FEEDBACK_FILE);
  // Return either approved or rating >= 4 reviews for display
  const approved = data.filter(f => f.status === 'approved' || (!f.status && f.rating >= 4));
  res.json({ success: true, count: approved.length, data: approved });
});

/* ── GET /api/enquiries — View all enquiries (Admin) ── */
app.get('/api/enquiries', requireAdmin, (_req, res) => {
  const data = readJSON(ENQUIRIES_FILE);
  res.json({ success: true, count: data.length, data });
});

/* ── POST /api/feedback/approve — Approve review (Admin) ── */
app.post('/api/feedback/approve', requireAdmin, (req, res) => {
  const { id, approve } = req.body;
  if (!id) return res.status(400).json({ success: false, message: 'Review ID is required.' });

  const data = readJSON(FEEDBACK_FILE);
  const review = data.find(r => r.id === id);
  if (!review) return res.status(404).json({ success: false, message: 'Review not found.' });

  review.status = approve ? 'approved' : 'rejected';
  writeJSON(FEEDBACK_FILE, data);
  res.json({ success: true, message: `Review is now ${review.status}.`, data: review });
});

/* ── GET /api/feedback — View all feedback (Admin) ── */
app.get('/api/feedback', requireAdmin, (_req, res) => {
  const data = readJSON(FEEDBACK_FILE);
  const avg  = data.length
    ? (data.reduce((s, r) => s + r.rating, 0) / data.length).toFixed(1)
    : 'N/A';
  res.json({ success: true, count: data.length, averageRating: avg, data });
});

/* ══════════════════════════════════════════════════
   ORDER MANAGEMENT API
══════════════════════════════════════════════════ */

/**
 * Generate a unique order ID in format: ORD-YYYYMMDD-XXXX
 */
function generateOrderId() {
  const date = new Date();
  const dateStr = date.getFullYear() + String(date.getMonth() + 1).padStart(2, '0') + String(date.getDate()).padStart(2, '0');
  const orders = readJSON(ORDERS_FILE);
  const todayOrders = orders.filter(o => o.id.startsWith(`ORD-${dateStr}`));
  const nextNum = String(todayOrders.length + 1).padStart(4, '0');
  return `ORD-${dateStr}-${nextNum}`;
}

/* ── POST /api/orders — Create a new order ── */
app.post('/api/orders', limiter, async (req, res) => {
  const { name, email, phone, items, notes } = req.body;

  // Validation
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Name and email are required.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Order must contain at least one item.' });
  }
  if (!isValidPhone(phone)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid phone number.' });
  }

  // Validate items
  const validItems = items.slice(0, 100).map(i => ({
    productId: sanitise(i.productId),
    name: sanitise(i.name),
    category: sanitise(i.category),
    quantity: Math.min(1000000, Math.max(1, parseInt(i.quantity, 10) || 1)),
    customization: {
      fabric: sanitise(i.customization?.fabric),
      size: sanitise(i.customization?.size),
      notes: sanitise(i.customization?.notes),
    },
  })).filter(i => i.name);

  if (validItems.length === 0) {
    return res.status(400).json({ success: false, message: 'Order contains no valid items.' });
  }

  // Create order
  const orderId = generateOrderId();
  const order = {
    id:        orderId,
    timestamp: new Date().toISOString(),
    source:    'WEBSITE',
    status:    'NEW',
    customer: {
      name:  sanitise(name),
      email: sanitise(email),
      phone: sanitise(phone),
    },
    items: validItems,
    notes: sanitise(notes),
    notifications: {
      email_customer: 'pending',
      email_support: 'pending',
      whatsapp: 'not_sent',
    },
    updatedAt: new Date().toISOString(),
  };

  // Save order
  saveRecord(ORDERS_FILE, order);
  console.log(`📦 New order: ${orderId} from ${order.customer.name} (${validItems.length} items)`);

  // Build items HTML for email
  let itemsHtml = '';
  if (validItems.length > 0) {
    itemsHtml = `
      <div style="margin: 24px 0; background: #161622; padding: 20px; border-radius: 8px; border: 1px solid #c9a84c30;">
        <h3 style="color: #c9a84c; font-size: 16px; border-bottom: 1px solid #c9a84c40; padding-bottom: 8px; margin: 0 0 16px 0; text-transform: uppercase; letter-spacing: 1px;">Order Items</h3>
        <table style="width:100%; border-collapse: collapse; text-align: left; font-size: 14px;">
          <thead>
            <tr style="border-bottom: 1px solid #c9a84c30;">
              <th style="padding: 8px 0; color: #c9a84c; width: 50%;">Item</th>
              <th style="padding: 8px 0; color: #c9a84c; width: 30%;">Category</th>
              <th style="padding: 8px 0; color: #c9a84c; text-align: right; width: 20%;">Qty</th>
            </tr>
          </thead>
          <tbody>
    `;
    validItems.forEach(item => {
      itemsHtml += `
        <tr style="border-bottom: 1px solid #c9a84c10;">
          <td style="padding: 8px 0; color: #f4f0e8;">${escapeHtml(item.name)}${item.customization.fabric ? `<br><small>Fabric: ${escapeHtml(item.customization.fabric)}</small>` : ''}${item.customization.size ? `<br><small>Size: ${escapeHtml(item.customization.size)}</small>` : ''}${item.customization.notes ? `<br><small>Notes: ${escapeHtml(item.customization.notes)}</small>` : ''}</td>
          <td style="padding: 8px 0; color: #c9a84c99; text-transform: capitalize;">${escapeHtml(item.category)}</td>
          <td style="padding: 8px 0; text-align: right; font-weight: bold; color: #c9a84c;">${item.quantity}</td>
        </tr>
      `;
    });
    itemsHtml += `
          </tbody>
        </table>
      </div>
    `;
  }

  // Send customer confirmation email
  const customerEmailSent = await sendEmail(
    order.customer.email,
    `Order Received — ${orderId} | SK Enterprises`,
    `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;background:#0e0e14;color:#f4f0e8;padding:32px;border-radius:12px;border:1px solid #c9a84c40;">
      <div style="text-align:center;margin-bottom:24px;">
        <h1 style="color:#c9a84c;font-size:24px;margin:0;">SK Enterprises</h1>
        <p style="color:#c9a84c99;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Order Confirmation</p>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:10px 0;border-bottom:1px solid #c9a84c20;color:#c9a84c;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Order ID</td>
            <td style="padding:10px 0;border-bottom:1px solid #c9a84c20;font-size:14px;"><strong>${orderId}</strong></td></tr>
        <tr><td style="padding:10px 0;border-bottom:1px solid #c9a84c20;color:#c9a84c;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Date</td>
            <td style="padding:10px 0;border-bottom:1px solid #c9a84c20;font-size:14px;">${new Date(order.timestamp).toLocaleString()}</td></tr>
        <tr><td style="padding:10px 0;border-bottom:1px solid #c9a84c20;color:#c9a84c;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">Status</td>
            <td style="padding:10px 0;border-bottom:1px solid #c9a84c20;font-size:14px;color:#10b981;">NEW</td></tr>
      </table>
      ${itemsHtml}
      ${order.notes ? `<div style="margin:20px 0;padding:15px;background:#161622;border-left:3px solid #c9a84c;"><p style="margin:0;color:#c9a84c99;font-size:12px;">SPECIAL REQUIREMENTS</p><p style="margin:8px 0 0 0;color:#f4f0e8;">${escapeHtml(order.notes)}</p></div>` : ''}
      <div style="margin-top:28px;text-align:center;">
        <p style="color:#c9a84c99;font-size:13px;">Our team will review your order and contact you within 24 hours.</p>
      </div>
      <p style="text-align:center;font-size:11px;color:#ffffff40;margin-top:28px;">SK Enterprises · B-106, DSIDC Bawana, New Delhi</p>
    </div>`
  );
  if (customerEmailSent) order.notifications.email_customer = 'sent';

  // Send support notification email
  const supportEmailSent = await sendEmail(
    getSupportEmail(),
    `📦 New Order — ${orderId} | ${order.customer.name}`,
    `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0e0e14; color: #f4f0e8; padding: 32px; border-radius: 12px; border: 1px solid #c9a84c40;">
      <div style="text-align:center; margin-bottom: 24px;">
        <h1 style="color: #c9a84c; font-size: 24px; margin: 0;">SK Enterprises</h1>
        <p style="color: #c9a84c99; font-size: 12px; letter-spacing: 2px; text-transform: uppercase;">New Website Order</p>
      </div>
      <table style="width:100%; border-collapse: collapse;">
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; width: 30%; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Order ID</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;"><strong>${orderId}</strong></td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Customer</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${escapeHtml(order.customer.name)}</td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Email</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;"><a href="mailto:${order.customer.email}" style="color:#c9a84c;">${order.customer.email}</a></td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Phone</td>
            <td style="padding: 10px 0; border-bottom: 1px solid #c9a84c20; font-size: 14px;">${order.customer.phone}</td></tr>
        <tr><td style="padding: 10px 0; color: #c9a84c; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Items</td>
            <td style="padding: 10px 0; font-size: 14px;"><strong>${validItems.length}</strong> product(s)</td></tr>
      </table>
      ${itemsHtml}
      ${order.notes ? `<div style="margin:20px 0;padding:15px;background:#161622;border-left:3px solid #c9a84c;"><p style="margin:0;color:#c9a84c99;font-size:12px;">SPECIAL REQUIREMENTS</p><p style="margin:8px 0 0 0;color:#f4f0e8;">${escapeHtml(order.notes)}</p></div>` : ''}
      <p style="text-align:center; font-size: 11px; color: #ffffff40; margin-top: 28px;">SK Enterprises Admin Dashboard</p>
    </div>`
  );
  if (supportEmailSent) order.notifications.email_support = 'sent';

  // Save updated notifications
  const orders = readJSON(ORDERS_FILE);
  const savedOrder = orders.find(o => o.id === orderId);
  if (savedOrder) {
    savedOrder.notifications = order.notifications;
    writeJSON(ORDERS_FILE, orders);
  }

  res.status(201).json({
    success: true,
    message: 'Order created successfully. Check your email for confirmation.',
    id: orderId,
    order,
  });
});

/* ── GET /api/orders — Get all orders (Admin only) ── */
app.get('/api/orders', requireAdmin, (_req, res) => {
  const orders = readJSON(ORDERS_FILE).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  res.json({ success: true, count: orders.length, data: orders });
});

/* ── GET /api/orders/:id — Get order details (Admin only) ── */
app.get('/api/orders/:id', requireAdmin, (req, res) => {
  const order = readJSON(ORDERS_FILE).find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  res.json({ success: true, data: order });
});

/* ── PATCH /api/orders/:id/status — Update order status (Admin only) ── */
app.patch('/api/orders/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['NEW', 'CONFIRMED', 'PROCESSING', 'READY', 'COMPLETED', 'CANCELLED'];

  if (!status) {
    return res.status(400).json({ success: false, message: 'Status is required.' });
  }
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
  }

  const orders = readJSON(ORDERS_FILE);
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const oldStatus = order.status;
  order.status = status;
  order.updatedAt = new Date().toISOString();
  writeJSON(ORDERS_FILE, orders);

  console.log(`📦 Order ${order.id}: ${oldStatus} → ${status}`);

  res.json({
    success: true,
    message: `Order status updated to ${status}.`,
    data: order,
  });
});

/* ── 404 handler ── */
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

/* ── Global error handler ── */
app.use((err, _req, res, _next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

/* ── START ── */
app.listen(PORT, () => {
  console.log('');
  console.log('  🎩 SK Enterprises API Server');
  console.log('  ─────────────────────────────');
  console.log(`  ✅ Running on http://localhost:${PORT}`);
  console.log(`  � POST /api/enquiry       — Contact form (B2B quotes)`);
  console.log(`  💬 POST /api/feedback      — Customer feedback`);
  console.log(`  📦 POST /api/orders        — Create order`);
  console.log(`  📋 GET  /api/enquiries     — View enquiries (admin)`);
  console.log(`  📦 GET  /api/orders        — View all orders (admin)`);
  console.log(`  📄 GET  /api/orders/:id    — View order details (admin)`);
  console.log(`  ✏️  PATCH /api/orders/:id/status — Update order status (admin)`);
  console.log(`  ⭐ GET  /api/feedback      — View feedback (admin)`);
  console.log(`  💚 GET  /api/health       — Health check`);
  console.log('');
});

module.exports = app;
