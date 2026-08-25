/* ============================================================
   ui.js — shared UI helpers: toast, modal, formatting, confirm
   ============================================================ */

function fmtMoney(n) {
  return Number(n || 0).toLocaleString('vi-VN') + '₫';
}

function fmtDateVN(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function fmtTime(iso) {
  const d = new Date(iso);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function toast(msg, type = 'info') {
  const wrap = document.getElementById('toast-wrap');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  wrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 250);
  }, 3200);
}

function openModal(title, bodyHtml, { wide = false } = {}) {
  const overlay = document.getElementById('modal-overlay');
  const box = document.getElementById('modal-box');
  box.classList.toggle('modal-wide', wide);
  box.innerHTML = `
    <div class="modal-head">
      <h3>${title}</h3>
      <button class="icon-btn" id="modal-close" aria-label="Đóng">✕</button>
    </div>
    <div class="modal-body">${bodyHtml}</div>
  `;
  overlay.classList.add('open');
  document.getElementById('modal-close').onclick = closeModal;
  overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
}

function confirmAction(message, onYes) {
  openModal('Xác nhận', `
    <p style="margin-bottom:20px;color:var(--text-2)">${escapeHtml(message)}</p>
    <div class="form-actions">
      <button class="btn btn-ghost" id="confirm-no">Hủy</button>
      <button class="btn btn-danger" id="confirm-yes">Xác nhận</button>
    </div>
  `);
  document.getElementById('confirm-no').onclick = closeModal;
  document.getElementById('confirm-yes').onclick = () => { closeModal(); onYes(); };
}
