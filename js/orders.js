/* ============================================================
   orders.js — Đơn hàng (order entry + history)
   ============================================================ */

let cart = []; // [{ recipeId, qty }]
let ordersFilterDate = todayStr();

function renderOrders() {
  const dayOrders = Store.ordersForDate(ordersFilterDate).slice().sort((a, b) => b.time.localeCompare(a.time));
  const dayRevenue = dayOrders.reduce((s, o) => s + o.total, 0);
  const recipes = Store.data.recipes.slice().sort((a, b) => a.name.localeCompare(b.name));

  const cartTotal = cart.reduce((s, c) => {
    const r = recipes.find(x => x.id === c.recipeId);
    return s + (r ? r.price * c.qty : 0);
  }, 0);

  return `
    <div class="view-head">
      <div>
        <h2>Đơn hàng</h2>
        <p class="muted">Tạo đơn mới &amp; xem lịch sử đơn hàng</p>
      </div>
    </div>

    <div class="grid-order">
      <div class="card">
        <div class="card-head"><h3>Tạo đơn mới</h3></div>
        <div class="recipe-pick-grid">
          ${recipes.length === 0 ? `<p class="muted pad">Chưa có công thức nào, hãy thêm ở mục Công thức.</p>` : recipes.map(r => `
            <button type="button" class="pick-card" data-pick="${r.id}">
              <span class="pick-name">${escapeHtml(r.name)}</span>
              <span class="pick-price">${fmtMoney(r.price)}</span>
            </button>
          `).join('')}
        </div>

        <div class="cart-box">
          <div class="ing-rows-label">Giỏ đơn hàng</div>
          ${cart.length === 0 ? `<p class="muted pad-sm">Chưa chọn món nào.</p>` : `
            <table class="table table-compact">
              <tbody>
                ${cart.map((c, idx) => {
                  const r = recipes.find(x => x.id === c.recipeId);
                  if (!r) return '';
                  return `
                  <tr>
                    <td>${escapeHtml(r.name)}</td>
                    <td class="qty-cell">
                      <button type="button" class="icon-btn" data-qty-dec="${idx}">−</button>
                      <span>${c.qty}</span>
                      <button type="button" class="icon-btn" data-qty-inc="${idx}">+</button>
                    </td>
                    <td>${fmtMoney(r.price * c.qty)}</td>
                    <td><button type="button" class="icon-btn" data-cart-remove="${idx}">🗑️</button></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          `}
          <div class="cart-total">Tổng: <strong>${fmtMoney(cartTotal)}</strong></div>
          <div class="form-row">
            <input id="order-note" placeholder="Ghi chú (tùy chọn)" style="flex:1">
          </div>
          <button class="btn btn-primary btn-block" id="btn-submit-order" ${cart.length === 0 ? 'disabled' : ''}>Tạo đơn hàng</button>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <h3>Lịch sử đơn hàng</h3>
          <input type="date" id="orders-date" value="${ordersFilterDate}">
        </div>
        <p class="muted pad-sm">${dayOrders.length} đơn · Doanh thu ${fmtMoney(dayRevenue)}</p>
        <table class="table">
          <thead><tr><th>Giờ</th><th>Món</th><th>Tổng</th><th></th></tr></thead>
          <tbody>
            ${dayOrders.length === 0 ? `<tr><td colspan="4" class="muted pad">Không có đơn nào ngày này.</td></tr>` : dayOrders.map(o => `
              <tr>
                <td>${fmtTime(o.time)}</td>
                <td>${o.items.map(it => `${escapeHtml(it.name)} x${it.qty}`).join(', ')}${o.note ? `<div class="muted small">${escapeHtml(o.note)}</div>` : ''}</td>
                <td>${fmtMoney(o.total)}</td>
                <td><button class="icon-btn" data-del-order="${o.id}" title="Xóa">🗑️</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function bindOrdersEvents(root) {
  root.querySelectorAll('[data-pick]').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.pick;
    const existing = cart.find(c => c.recipeId === id);
    if (existing) existing.qty += 1;
    else cart.push({ recipeId: id, qty: 1 });
    rerender();
  }));

  root.querySelectorAll('[data-qty-inc]').forEach(btn => btn.addEventListener('click', () => {
    cart[btn.dataset.qtyInc].qty += 1;
    rerender();
  }));
  root.querySelectorAll('[data-qty-dec]').forEach(btn => btn.addEventListener('click', () => {
    const idx = btn.dataset.qtyDec;
    cart[idx].qty -= 1;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    rerender();
  }));
  root.querySelectorAll('[data-cart-remove]').forEach(btn => btn.addEventListener('click', () => {
    cart.splice(btn.dataset.cartRemove, 1);
    rerender();
  }));

  root.querySelector('#btn-submit-order')?.addEventListener('click', () => {
    if (cart.length === 0) return;
    const note = document.getElementById('order-note').value.trim();
    const { shortages } = Store.createOrder(cart, note);
    cart = [];
    if (shortages.length) {
      toast(`Đã tạo đơn — thiếu hàng: ${shortages.join(', ')}`, 'warn');
    } else {
      toast('Đã tạo đơn hàng thành công.', 'success');
    }
    ordersFilterDate = todayStr();
    rerender();
  });

  root.querySelector('#orders-date')?.addEventListener('change', (e) => {
    ordersFilterDate = e.target.value;
    rerender();
  });

  root.querySelectorAll('[data-del-order]').forEach(btn => btn.addEventListener('click', () => {
    confirmAction('Xóa đơn hàng này? (Số lượng nguyên liệu đã trừ sẽ không được hoàn lại tự động)', () => {
      Store.deleteOrder(btn.dataset.delOrder);
      toast('Đã xóa đơn hàng.', 'success');
      rerender();
    });
  }));
}
