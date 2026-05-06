/* ============================================
   APP.JS - Core Application Logic v2
   Component loading, Modal, Toast, Utils,
   Pagination, Skeleton loader
   ============================================ */

// ============ COMPONENT LOADER ============
/**
 * Load HTML component into a target element.
 * @param {string} targetSelector - CSS selector of target element
 * @param {string} componentPath  - Relative path to component HTML file
 */
async function loadComponent(targetSelector, componentPath) {
  try {
    const res = await fetch(componentPath);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    const target = document.querySelector(targetSelector);
    if (!target) return;
    target.innerHTML = html;
    // Re-execute any inline <script> tags inside the component
    target.querySelectorAll('script').forEach(oldScript => {
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
      newScript.textContent = oldScript.textContent;
      oldScript.replaceWith(newScript);
    });
  } catch (err) {
    console.warn(`[loadComponent] Could not load: ${componentPath}`, err.message);
  }
}

// ============ ACTIVE SIDEBAR ============
function setActiveSidebarItem() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-item[data-page], .nav-item[href]').forEach(item => {
    item.classList.remove('active');
    const href = item.getAttribute('href') || '';
    const dataPg = item.dataset.page || '';
    if (href.includes(page) || dataPg === page) {
      item.classList.add('active');
    }
  });
}

// ============ CLOCK ============
function startClock() {
  const update = () => {
    const el = document.getElementById('navbar-clock');
    if (!el) return;
    const now = new Date();
    const d = now.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const t = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    el.textContent = `${d} - ${t}`;
  };
  update();
  setInterval(update, 1000);
}

// ============ MODAL ============
const Modal = {
  _stack: [],
  open(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.style.display = 'flex';
    requestAnimationFrame(() => modal.classList.add('visible'));
    document.body.style.overflow = 'hidden';
    this._stack.push(modalId);
    // Focus first input inside modal
    setTimeout(() => modal.querySelector('input, select, textarea')?.focus(), 100);
  },
  close(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('visible');
    setTimeout(() => {
      modal.style.display = 'none';
      this._stack = this._stack.filter(id => id !== modalId);
      if (this._stack.length === 0) document.body.style.overflow = '';
    }, 200);
  },
  closeAll() {
    document.querySelectorAll('.modal').forEach(m => {
      m.classList.remove('visible');
      setTimeout(() => { m.style.display = 'none'; }, 200);
    });
    this._stack = [];
    document.body.style.overflow = '';
  }
};

// Close modal on backdrop click or [data-close-modal] button
document.addEventListener('click', e => {
  if (e.target.classList.contains('modal')) Modal.closeAll();
  const closeBtn = e.target.closest('[data-close-modal]');
  if (closeBtn) Modal.close(closeBtn.dataset.closeModal);
});

// ESC key closes top modal
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && Modal._stack.length > 0) {
    Modal.close(Modal._stack[Modal._stack.length - 1]);
  }
});

// ============ TOAST ============
const Toast = {
  _container: null,
  _getContainer() {
    if (!this._container) {
      this._container = document.createElement('div');
      this._container.className = 'toast-container';
      document.body.appendChild(this._container);
    }
    return this._container;
  },
  show(message, type = 'info', duration = 3500) {
    const icons = { success: '✓', error: '✕', info: 'ℹ', warning: '⚠' };
    const colors = { success: 'var(--success)', error: 'var(--danger)', info: 'var(--primary)', warning: 'var(--warning)' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.style.borderLeftColor = colors[type] || colors.info;
    toast.innerHTML = `
      <span style="font-size:16px;line-height:1">${icons[type] || icons.info}</span>
      <span style="flex:1">${message}</span>
      <button onclick="this.parentElement.remove()" style="background:none;color:var(--text-muted);font-size:14px;padding:0 4px;">✕</button>
    `;
    this._getContainer().appendChild(toast);
    setTimeout(() => {
      toast.style.cssText += 'opacity:0;transform:translateX(40px);transition:all 0.3s ease;';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },
  success: (msg, d) => Toast.show(msg, 'success', d),
  error:   (msg, d) => Toast.show(msg, 'error',   d),
  warning: (msg, d) => Toast.show(msg, 'warning', d),
  info:    (msg, d) => Toast.show(msg, 'info',    d),
};

// ============ TABLE RENDER ============
/**
 * Render a <tbody> from data + column config.
 * @param {string}   tbodyId  - ID of the <tbody> element
 * @param {Array}    data     - Array of row objects
 * @param {Array}    columns  - [{key, label, render}]
 */
function renderTable(tbodyId, data, columns) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  if (!data || data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="${columns.length}" style="padding:0;">
      <div class="table-empty">
        <div class="empty-icon">📭</div>
        <h4>Không có dữ liệu</h4>
        <p>Chưa có bản ghi nào được thêm vào.</p>
      </div>
    </td></tr>`;
    return;
  }
  tbody.innerHTML = data.map(row => {
    const cells = columns.map(col => {
      const val = col.render ? col.render(row) : (row[col.key] ?? '—');
      return `<td>${val}</td>`;
    }).join('');
    return `<tr class="fade-in">${cells}</tr>`;
  }).join('');
}

// ============ SKELETON LOADER ============
/**
 * Show loading skeleton rows inside a <tbody>
 */
function showTableSkeleton(tbodyId, rows = 4, cols = 5) {
  const tbody = document.getElementById(tbodyId);
  if (!tbody) return;
  tbody.innerHTML = Array(rows).fill(0).map(() => `
    <tr class="skeleton-row">
      ${Array(cols).fill(0).map((_, i) => `<td>
        <div style="display:flex;align-items:center;gap:8px;">
          ${i === 0 ? '<div class="skeleton skeleton-avatar"></div>' : ''}
          <div class="skeleton skeleton-line" style="width:${60 + Math.random()*30}%;"></div>
        </div>
      </td>`).join('')}
    </tr>
  `).join('');
}

// ============ PAGINATION ============
/**
 * Create a simple pagination UI
 * @param {string}   containerId   - ID of container to inject pagination into
 * @param {number}   total         - Total number of items
 * @param {number}   page          - Current page (1-based)
 * @param {number}   perPage       - Items per page
 * @param {Function} onChange      - Callback(newPage)
 */
function renderPagination(containerId, total, page, perPage, onChange) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const totalPages = Math.ceil(total / perPage);
  if (totalPages <= 1) { container.innerHTML = ''; return; }
  const start = (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, total);

  let pages = '';
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages += `<button class="page-btn ${i === page ? 'active' : ''}" onclick="(${onChange.toString()})(${i})">${i}</button>`;
    } else if (i === page - 2 || i === page + 2) {
      pages += `<span style="align-self:center;color:var(--text-muted);">…</span>`;
    }
  }

  container.innerHTML = `
    <div class="table-pagination">
      <span>Hiển thị ${start}–${end} trong ${total} bản ghi</span>
      <div class="pagination-pages">
        <button class="page-btn" ${page <= 1 ? 'disabled' : ''} onclick="(${onChange.toString()})(${page - 1})">‹</button>
        ${pages}
        <button class="page-btn" ${page >= totalPages ? 'disabled' : ''} onclick="(${onChange.toString()})(${page + 1})">›</button>
      </div>
    </div>
  `;
}

// ============ SEARCH FILTER ============
function filterTable(searchValue, data, searchKeys) {
  const q = (searchValue || '').toLowerCase().trim();
  if (!q) return data;
  return data.filter(item =>
    searchKeys.some(key => String(item[key] ?? '').toLowerCase().includes(q))
  );
}

// ============ FORM VALIDATION ============
/**
 * Validate required form fields, show inline errors
 * @param {Object} fields - { fieldId: 'Error message' }
 * @returns {boolean} valid
 */
function validateForm(fields) {
  let valid = true;
  // Clear previous errors
  document.querySelectorAll('.form-error').forEach(el => el.remove());
  document.querySelectorAll('.form-control.error').forEach(el => el.classList.remove('error'));

  Object.entries(fields).forEach(([id, msg]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const val = el.value?.trim();
    if (!val) {
      valid = false;
      el.classList.add('error');
      const err = document.createElement('div');
      err.className = 'form-error';
      err.style.cssText = 'color:var(--danger);font-size:11px;margin-top:3px;';
      err.textContent = msg;
      el.parentNode.insertBefore(err, el.nextSibling);
    }
  });
  return valid;
}

// Add error style to main.css dynamically
const errorStyle = document.createElement('style');
errorStyle.textContent = `.form-control.error { border-color: var(--danger) !important; box-shadow: 0 0 0 3px rgba(220,38,38,0.1); }`;
document.head.appendChild(errorStyle);

// ============ AVATAR HELPERS ============
function getInitials(name) {
  if (!name) return '?';
  return name.trim().split(/\s+/).map(w => w[0]).slice(-2).join('').toUpperCase();
}

function avatarHtml(name, src = null, size = '') {
  const colors = ['#2563eb','#16a34a','#d97706','#7c3aed','#0891b2','#dc2626'];
  const colorIdx = name ? name.charCodeAt(0) % colors.length : 0;
  const bg = colors[colorIdx];
  if (src) return `<img class="avatar ${size}" src="${src}" alt="${name}" onerror="this.style.display='none'">`;
  return `<div class="avatar ${size}" style="background:${bg};color:#fff;">${getInitials(name)}</div>`;
}

// ============ FORMAT HELPERS ============
function formatCurrency(amount) {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('vi-VN').format(amount) + ' VNĐ';
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  try {
    return new Date(dateStr).toLocaleDateString('vi-VN');
  } catch { return dateStr; }
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  return `${Math.floor(hrs / 24)} ngày trước`;
}

// ============ DARK MODE ============
function initTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.dataset.theme = saved;
}

function toggleTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem('theme', theme);
}

// ============ MOBILE SIDEBAR ============
function initMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (!sidebar) return;
  if (overlay) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    });
  }
}

// ============ CONFIRM DIALOG ============
/**
 * Promise-based confirm dialog (replaces native confirm)
 */
function confirmDialog(message, title = 'Xác nhận') {
  return new Promise((resolve) => {
    // Use native confirm as fallback — replace with custom modal if desired
    resolve(window.confirm(message));
  });
}

// ============ DEBOUNCE ============
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// ============ AUTO-INIT ON DOM READY ============
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  startClock();
  setActiveSidebarItem();
  initMobileSidebar();

  // Restore sidebar collapsed state
  if (localStorage.getItem('sidebar-collapsed') === 'true') {
    const sidebar = document.getElementById('sidebar');
    const mainArea = document.querySelector('.main-area');
    if (sidebar) sidebar.classList.add('collapsed');
    if (mainArea) mainArea.style.marginLeft = '64px';
  }
});
