/* ============================================================
   utils.js — Shared utilities for the Student Info System
   ============================================================ */

const API_BASE = 'http://localhost:5000/api';

// ─── Token Management ─────────────────────────────────────
function getToken() { return localStorage.getItem('sis_token'); }
function getUser()  { try { return JSON.parse(localStorage.getItem('sis_user')); } catch { return null; } }

function saveAuth(token, user) {
  localStorage.setItem('sis_token', token);
  localStorage.setItem('sis_user', JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem('sis_token');
  localStorage.removeItem('sis_user');
}

// ─── Auth Guard ───────────────────────────────────────────
function requireAuth() {
  if (!getToken()) {
    window.location.href = 'index.html';
    return false;
  }
  return true;
}

function requireAdmin() {
  const user = getUser();
  if (!user || user.role !== 'admin') {
    showToast('Admin access required', 'error');
    return false;
  }
  return true;
}

// ─── API Request Helper ───────────────────────────────────
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  };

  showSpinner();
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await res.json();

    if (res.status === 401 || res.status === 403) {
      clearAuth();
      window.location.href = 'index.html';
      return null;
    }

    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.error('API Error:', err);
    showToast('Network error. Is the server running?', 'error');
    return null;
  } finally {
    hideSpinner();
  }
}

// ─── Toast Notifications ──────────────────────────────────
function showToast(message, type = 'info', duration = 3500) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-msg">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ─── Spinner ──────────────────────────────────────────────
function showSpinner() {
  let overlay = document.querySelector('.spinner-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'spinner-overlay';
    overlay.innerHTML = '<div class="spinner"></div>';
    document.body.appendChild(overlay);
  }
  overlay.classList.add('active');
}

function hideSpinner() {
  const overlay = document.querySelector('.spinner-overlay');
  if (overlay) overlay.classList.remove('active');
}

// ─── Modal ────────────────────────────────────────────────
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }
}

// Close modal on overlay click
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
    document.body.style.overflow = '';
  }
});

// ─── Grade Badge ──────────────────────────────────────────
function gradeBadge(grade) {
  const map = {
    'O':  'badge-purple',
    'A+': 'badge-green',
    'A':  'badge-cyan',
    'B+': 'badge-blue',
    'B':  'badge-yellow',
    'C':  'badge-orange',
    'F':  'badge-red',
  };
  return `<span class="badge ${map[grade] || 'badge-gray'}">${grade}</span>`;
}

// ─── Date Formatter ───────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  });
}

// ─── Debounce ─────────────────────────────────────────────
function debounce(fn, delay = 350) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ─── Confirm Dialog ───────────────────────────────────────
function confirmAction(message, onConfirm) {
  if (window.confirm(message)) onConfirm();
}

// ─── Set Active Nav ───────────────────────────────────────
function setActiveNav(page) {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.toggle('active', item.dataset.page === page);
  });
}

// ─── Render User Info in Sidebar ─────────────────────────
function renderUserInfo() {
  const user = getUser();
  if (!user) return;
  const el = document.getElementById('sidebar-user');
  if (el) {
    el.textContent = user.username;
  }
  const roleEl = document.getElementById('sidebar-role');
  if (roleEl) {
    roleEl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
  }
}

// ─── Logout Handler ───────────────────────────────────────
function logout() {
  clearAuth();
  window.location.href = 'index.html';
}
