/* =====================================================
   SK ENTERPRISES — admin.js
   Dashboard logic and API communication
   ===================================================== */

'use strict';

const API_BASE = ['', 'localhost', '127.0.0.1'].includes(window.location.hostname)
  ? 'http://localhost:3001'
  : 'https://sk-enterprises-api.onrender.com'; // ← update after backend deploy

// Elements
const loginSec          = document.getElementById('loginSec');
const dashSec           = document.getElementById('dashSec');
const loginForm         = document.getElementById('loginForm');
const adminTokenInput   = document.getElementById('adminToken');
const loginError        = document.getElementById('loginError');

const logoutBtn         = document.getElementById('logoutBtn');
const tabBtns           = document.querySelectorAll('.nav-item');
const tabPanels         = document.querySelectorAll('.tab-content-panel');

const quotesTableBody   = document.getElementById('quotesTableBody');
const reviewsTableBody  = document.getElementById('reviewsTableBody');
const countQuotes       = document.getElementById('countQuotes');
const countFeedback     = document.getElementById('countFeedback');
const avgRatingSpan     = document.getElementById('avgRating');

const btnRefreshQuotes  = document.getElementById('btnRefreshQuotes');
const btnRefreshFeedback = document.getElementById('btnRefreshFeedback');

// Auth State
let adminToken = sessionStorage.getItem('sk_admin_token') || '';

function escapeHtml(value) {
  const element = document.createElement('div');
  element.textContent = String(value || '');
  return element.innerHTML;
}

// App Initialisation
if (adminToken) {
  testAuthAndLoad(adminToken);
}

// Login Submission
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const token = adminTokenInput.value.trim();
  if (!token) return;
  
  loginError.textContent = '';
  testAuthAndLoad(token);
});

// Logout
logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('sk_admin_token');
  window.location.reload();
});

// Test security token by hitting the endpoints
async function testAuthAndLoad(token) {
  try {
    const res = await fetch(`${API_BASE}/api/enquiries`, {
      headers: { 'x-admin-token': token }
    });
    
    if (res.ok) {
      // Successful auth
      adminToken = token;
      sessionStorage.setItem('sk_admin_token', token);
      
      loginSec.classList.add('hidden');
      dashSec.classList.remove('hidden');
      
      loadDashboardData();
    } else {
      throw new Error('Unauthorized token');
    }
  } catch (err) {
    sessionStorage.removeItem('sk_admin_token');
    loginError.textContent = '❌ Invalid security token or backend server offline.';
  }
}

// Tab Switching
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const tabName = btn.dataset.tab;
    
    tabBtns.forEach(b => b.classList.toggle('active', b === btn));
    tabPanels.forEach(p => p.classList.toggle('active', p.id === `tab-${tabName}`));
  });
});

// Data Loading
async function loadDashboardData() {
  fetchQuotes();
  fetchFeedback();
}

btnRefreshQuotes.addEventListener('click', fetchQuotes);
btnRefreshFeedback.addEventListener('click', fetchFeedback);

// Fetch Enquiries/Quotes
async function fetchQuotes() {
  quotesTableBody.innerHTML = '<tr><td colspan="5" class="table-empty">Loading enquiries...</td></tr>';
  try {
    const res = await fetch(`${API_BASE}/api/enquiries`, {
      headers: { 'x-admin-token': adminToken }
    });
    const data = await res.json();
    if (res.ok && data.success) {
      renderQuotes(data.data);
      countQuotes.textContent = data.count;
    } else {
      throw new Error(data.message || 'Could not fetch');
    }
  } catch (err) {
    quotesTableBody.innerHTML = `<tr><td colspan="5" class="table-empty" style="color:red">Error: ${err.message}</td></tr>`;
  }
}

// Fetch Feedback/Reviews
async function fetchFeedback() {
  reviewsTableBody.innerHTML = '<tr><td colspan="5" class="table-empty">Loading feedback...</td></tr>';
  try {
    const res = await fetch(`${API_BASE}/api/feedback`, {
      headers: { 'x-admin-token': adminToken }
    });
    const data = await res.json();
    if (res.ok && data.success) {
      renderReviews(data.data);
      countFeedback.textContent = data.count;
      avgRatingSpan.textContent = `${data.averageRating}/5 ⭐`;
    } else {
      throw new Error(data.message || 'Could not fetch');
    }
  } catch (err) {
    reviewsTableBody.innerHTML = `<tr><td colspan="5" class="table-empty" style="color:red">Error: ${err.message}</td></tr>`;
  }
}

// Render Enquiries/Quotes
function renderQuotes(quotes) {
  quotesTableBody.innerHTML = '';
  if (quotes.length === 0) {
    quotesTableBody.innerHTML = '<tr><td colspan="5" class="table-empty">No enquiries received yet.</td></tr>';
    return;
  }
  
  // Sort by date descending
  quotes.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  quotes.forEach(q => {
    const tr = document.createElement('tr');
    
    // Format timestamp
    const date = new Date(q.timestamp).toLocaleString('en-IN');
    
    // Cart details
    let detailsHtml = `<p class="quote-msg">"${escapeHtml(q.message || 'No written message.')}"</p>`;
    if (q.items && q.items.length > 0) {
      let rows = q.items.map(i => `
        <tr>
          <td>${escapeHtml(i.name)}</td>
          <td>${escapeHtml(i.category)}</td>
          <td style="text-align:right; font-weight:bold; color:#c9a84c;">${i.quantity}</td>
        </tr>
      `).join('');
      
      const specifications = q.items.map(i => [
        i.customization?.fabric && `Fabric: ${i.customization.fabric}`,
        i.customization?.size && `Size: ${i.customization.size}`,
        i.customization?.notes && `Notes: ${i.customization.notes}`,
      ].filter(Boolean).join(' · ')).filter(Boolean);
      if (specifications.length) detailsHtml += `<p class="quote-specs">${escapeHtml(specifications.join(' | '))}</p>`;
      detailsHtml += `
        <table class="admin-cart-table">
          <thead>
            <tr>
              <th>Item Name</th>
              <th>Category</th>
              <th style="text-align:right">Qty</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      `;
    }

    tr.innerHTML = `
      <td>
        <span class="quote-id">${escapeHtml(q.id)}</span>
        <div class="quote-date">${date}</div>
      </td>
      <td>
        <span class="cust-name">${escapeHtml(q.name)}</span>
        <div class="cust-contact">
          📞 <a href="tel:${q.phone}">${q.phone || 'N/A'}</a><br/>
          ✉ <a href="mailto:${q.email}">${q.email}</a>
        </div>
      </td>
      <td>
        <span class="badge-prod">${escapeHtml(q.product || 'Multiple')}</span>
      </td>
      <td>
        ${detailsHtml}
      </td>
      <td>
        <a href="mailto:${q.email}?subject=Reply to Enquiry ${q.id} | SK Enterprises" class="btn btn--gold btn--sm">Reply Email</a>
      </td>
    `;
    quotesTableBody.appendChild(tr);
  });
}

// Render Reviews
function renderReviews(reviews) {
  reviewsTableBody.innerHTML = '';
  if (reviews.length === 0) {
    reviewsTableBody.innerHTML = '<tr><td colspan="5" class="table-empty">No feedback received yet.</td></tr>';
    return;
  }
  
  // Sort by date descending
  reviews.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  reviews.forEach(r => {
    const tr = document.createElement('tr');
    
    // Format timestamp
    const date = new Date(r.timestamp).toLocaleString('en-IN');
    
    const stars = '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating);
    const reviewStatus = r.status || 'pending';
    
    let actionBtn = '';
    if (reviewStatus === 'pending' || reviewStatus === 'rejected') {
      actionBtn = `<button type="button" class="btn btn--approve btn--sm" onclick="approveReview('${r.id}', true)">Approve</button>`;
    } else {
      actionBtn = `<button type="button" class="btn btn--reject btn--sm" onclick="approveReview('${r.id}', false)">Reject</button>`;
    }

    tr.innerHTML = `
      <td>
        <span class="review-stars">${stars}</span>
        <div class="quote-date">${date}</div>
      </td>
      <td>
        <span class="cust-name">${escapeHtml(r.name)}</span>
        <span class="cust-contact">${escapeHtml(r.email || 'No email provided')}</span>
      </td>
      <td>
        <span class="badge-prod">${escapeHtml(r.category)}</span>
      </td>
      <td>
        <p class="quote-msg">"${escapeHtml(r.feedback)}"</p>
      </td>
      <td>
        <div class="status-badge ${reviewStatus}">${reviewStatus}</div>
        <div class="row-actions">
          ${actionBtn}
        </div>
      </td>
    `;
    reviewsTableBody.appendChild(tr);
  });
}

// Approve / Reject reviews API call
window.approveReview = async (id, approve) => {
  try {
    const res = await fetch(`${API_BASE}/api/feedback/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': adminToken
      },
      body: JSON.stringify({ id, approve })
    });
    const data = await res.json();
    if (res.ok && data.success) {
      fetchFeedback(); // Reload feedback rows
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (err) {
    alert(`Error updating review: ${err.message}`);
  }
};
