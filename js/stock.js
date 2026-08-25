/* ============================================================
   stock.js — Kho hàng (ingredient inventory)
   ============================================================ */

function renderStock() {
  const items = Store.data.ingredients.slice().sort((a, b) => a.name.localeCompare(b.name));
  return `
    <div class="view-head">
      <div>
        <h2>Kho hàng</h2>
        <p class="muted">${items.length} nguyên liệu</p>
      </div>
      <button class="btn btn-primary" id="btn-add-ing">+ Thêm nguyên liệu</button>
    </div>

    <div class="card">
      <table class="table">
        <thead>
          <tr><th>Tên nguyên liệu</th><th>Tồn kho</th><th>Ngưỡng tối thiểu</th><th>Giá vốn/đơn vị</th><th></th></tr>
        </thead>
        <tbody>
          ${items.length === 0 ? `<tr><td colspan="5" class="muted pad">Chưa có nguyên liệu nào.</td></tr>` : items.map(i => `
            <tr class="${i.quantity <= i.minThreshold ? 'row-danger' : ''}">
              <td>${escapeHtml(i.name)}</td>
              <td>${i.quantity}${i.unit}</td>
              <td>${i.minThreshold}${i.unit}</td>
              <td>${fmtMoney(i.costPerUnit)}</td>
              <td class="row-actions">
                <button class="icon-btn" data-restock="${i.id}" title="Nhập thêm">➕</button>
                <button class="icon-btn" data-edit-ing="${i.id}" title="Sửa">✏️</button>
                <button class="icon-btn" data-del-ing="${i.id}" title="Xóa">🗑️</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function ingredientFormHtml(ing) {
  return `
    <form id="ing-form" class="form">
      <label>Tên nguyên liệu
        <input name="name" required value="${ing ? escapeHtml(ing.name) : ''}" placeholder="VD: Sữa tươi">
      </label>
      <div class="form-row">
        <label>Đơn vị
          <input name="unit" required value="${ing ? escapeHtml(ing.unit) : ''}" placeholder="g / ml / cái">
        </label>
        <label>Tồn kho hiện tại
          <input name="quantity" type="number" step="any" required value="${ing ? ing.quantity : 0}">
        </label>
      </div>
      <div class="form-row">
        <label>Ngưỡng cảnh báo tối thiểu
          <input name="minThreshold" type="number" step="any" required value="${ing ? ing.minThreshold : 0}">
        </label>
        <label>Giá vốn / đơn vị (₫)
          <input name="costPerUnit" type="number" step="any" required value="${ing ? ing.costPerUnit : 0}">
        </label>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="ing-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary">${ing ? 'Lưu thay đổi' : 'Thêm nguyên liệu'}</button>
      </div>
    </form>
  `;
}

function openIngredientForm(ing) {
  openModal(ing ? 'Sửa nguyên liệu' : 'Thêm nguyên liệu', ingredientFormHtml(ing));
  document.getElementById('ing-cancel').onclick = closeModal;
  document.getElementById('ing-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      name: fd.get('name').trim(),
      unit: fd.get('unit').trim(),
      quantity: parseFloat(fd.get('quantity')),
      minThreshold: parseFloat(fd.get('minThreshold')),
      costPerUnit: parseFloat(fd.get('costPerUnit')),
    };
    if (ing) {
      Store.updateIngredient(ing.id, payload);
      toast('Đã cập nhật nguyên liệu.', 'success');
    } else {
      Store.addIngredient(payload);
      toast('Đã thêm nguyên liệu.', 'success');
    }
    closeModal();
    rerender();
  };
}

function openRestockForm(ing) {
  openModal(`Nhập thêm: ${escapeHtml(ing.name)}`, `
    <form id="restock-form" class="form">
      <p class="muted">Tồn kho hiện tại: <strong>${ing.quantity}${ing.unit}</strong></p>
      <label>Số lượng nhập thêm
        <input name="amount" type="number" step="any" required autofocus placeholder="VD: 1000">
      </label>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="restock-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary">Nhập kho</button>
      </div>
    </form>
  `);
  document.getElementById('restock-cancel').onclick = closeModal;
  document.getElementById('restock-form').onsubmit = (e) => {
    e.preventDefault();
    const amount = parseFloat(new FormData(e.target).get('amount'));
    if (!isNaN(amount)) {
      Store.restock(ing.id, amount);
      toast(`Đã nhập thêm ${amount}${ing.unit} ${ing.name}.`, 'success');
    }
    closeModal();
    rerender();
  };
}

function bindStockEvents(root) {
  root.querySelector('#btn-add-ing')?.addEventListener('click', () => openIngredientForm(null));
  root.querySelectorAll('[data-edit-ing]').forEach(btn => btn.addEventListener('click', () => {
    const ing = Store.data.ingredients.find(i => i.id === btn.dataset.editIng);
    openIngredientForm(ing);
  }));
  root.querySelectorAll('[data-restock]').forEach(btn => btn.addEventListener('click', () => {
    const ing = Store.data.ingredients.find(i => i.id === btn.dataset.restock);
    openRestockForm(ing);
  }));
  root.querySelectorAll('[data-del-ing]').forEach(btn => btn.addEventListener('click', () => {
    const ing = Store.data.ingredients.find(i => i.id === btn.dataset.delIng);
    confirmAction(`Xóa nguyên liệu "${ing.name}"? Các công thức dùng nguyên liệu này sẽ bị ảnh hưởng.`, () => {
      Store.deleteIngredient(ing.id);
      toast('Đã xóa nguyên liệu.', 'success');
      rerender();
    });
  }));
}
