/* ============================================================
   recipes.js — Công thức pha chế
   ============================================================ */

function recipeCost(recipe) {
  return recipe.ingredients.reduce((sum, ri) => {
    const ing = Store.data.ingredients.find(i => i.id === ri.ingredientId);
    return sum + (ing ? ing.costPerUnit * ri.amount : 0);
  }, 0);
}

function renderRecipes() {
  const recipes = Store.data.recipes.slice().sort((a, b) => a.name.localeCompare(b.name));
  return `
    <div class="view-head">
      <div>
        <h2>Công thức pha chế</h2>
        <p class="muted">${recipes.length} món trong menu</p>
      </div>
      <button class="btn btn-primary" id="btn-add-recipe">+ Thêm công thức</button>
    </div>

    <div class="recipe-grid">
      ${recipes.length === 0 ? `<p class="muted pad">Chưa có công thức nào.</p>` : recipes.map(r => {
        const cost = recipeCost(r);
        const margin = r.price - cost;
        return `
        <div class="recipe-card">
          <div class="recipe-card-head">
            <span class="tag">${escapeHtml(r.category || 'Khác')}</span>
            <div class="row-actions">
              <button class="icon-btn" data-edit-recipe="${r.id}" title="Sửa">✏️</button>
              <button class="icon-btn" data-del-recipe="${r.id}" title="Xóa">🗑️</button>
            </div>
          </div>
          <h3>${escapeHtml(r.name)}</h3>
          <p class="recipe-price">${fmtMoney(r.price)}</p>
          <ul class="recipe-ing-list">
            ${r.ingredients.map(ri => {
              const ing = Store.data.ingredients.find(i => i.id === ri.ingredientId);
              return `<li>${ing ? escapeHtml(ing.name) : '(đã xóa)'} — ${ri.amount}${ing ? ing.unit : ''}</li>`;
            }).join('')}
          </ul>
          <div class="recipe-footer">
            <span class="muted">Giá vốn: ${fmtMoney(cost)}</span>
            <span class="${margin >= 0 ? 'ok-text' : 'danger-text'}">Lãi gộp: ${fmtMoney(margin)}</span>
          </div>
        </div>
      `;}).join('')}
    </div>
  `;
}

function recipeFormHtml(recipe) {
  const rows = (recipe ? recipe.ingredients : [{ ingredientId: '', amount: '' }]);
  const ingOptions = Store.data.ingredients.map(i => `<option value="${i.id}">${escapeHtml(i.name)} (${i.unit})</option>`).join('');

  const rowHtml = (ri, idx) => `
    <div class="ing-row" data-row="${idx}">
      <select name="ingredientId">
        <option value="">— chọn nguyên liệu —</option>
        ${ingOptions}
      </select>
      <input name="amount" type="number" step="any" placeholder="Định lượng" value="${ri.amount ?? ''}">
      <button type="button" class="icon-btn btn-remove-row" title="Xóa dòng">✕</button>
    </div>
  `;

  return `
    <form id="recipe-form" class="form">
      <label>Tên món
        <input name="name" required value="${recipe ? escapeHtml(recipe.name) : ''}" placeholder="VD: Cà phê sữa đá">
      </label>
      <div class="form-row">
        <label>Danh mục
          <input name="category" value="${recipe ? escapeHtml(recipe.category || '') : ''}" placeholder="Cà phê / Trà / Đá xay...">
        </label>
        <label>Giá bán (₫)
          <input name="price" type="number" step="any" required value="${recipe ? recipe.price : ''}">
        </label>
      </div>

      <div class="ing-rows-label">Thành phần nguyên liệu</div>
      <div id="ing-rows">${rows.map(rowHtml).join('')}</div>
      <button type="button" class="btn btn-ghost btn-sm" id="add-ing-row">+ Thêm nguyên liệu</button>

      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="recipe-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary">${recipe ? 'Lưu thay đổi' : 'Thêm công thức'}</button>
      </div>
    </form>
  `;
}

function selectRowValues(recipe, idx) {
  return recipe && recipe.ingredients[idx] ? recipe.ingredients[idx] : { ingredientId: '', amount: '' };
}

function openRecipeForm(recipe) {
  openModal(recipe ? 'Sửa công thức' : 'Thêm công thức', recipeFormHtml(recipe), { wide: true });
  const rowsWrap = document.getElementById('ing-rows');

  // preset select values (can't set selected in string template easily for dynamic option list)
  if (recipe) {
    [...rowsWrap.querySelectorAll('.ing-row')].forEach((row, idx) => {
      const sel = row.querySelector('select');
      sel.value = recipe.ingredients[idx]?.ingredientId || '';
    });
  }

  document.getElementById('recipe-cancel').onclick = closeModal;
  document.getElementById('add-ing-row').onclick = () => {
    const idx = rowsWrap.children.length;
    rowsWrap.insertAdjacentHTML('beforeend', `
      <div class="ing-row" data-row="${idx}">
        <select name="ingredientId">
          <option value="">— chọn nguyên liệu —</option>
          ${Store.data.ingredients.map(i => `<option value="${i.id}">${escapeHtml(i.name)} (${i.unit})</option>`).join('')}
        </select>
        <input name="amount" type="number" step="any" placeholder="Định lượng">
        <button type="button" class="icon-btn btn-remove-row" title="Xóa dòng">✕</button>
      </div>
    `);
    bindRemoveRowButtons(rowsWrap);
  };
  bindRemoveRowButtons(rowsWrap);

  document.getElementById('recipe-form').onsubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const ingredientIds = fd.getAll('ingredientId');
    const amounts = fd.getAll('amount');
    const ingredients = ingredientIds.map((id, i) => ({ ingredientId: id, amount: parseFloat(amounts[i]) }))
      .filter(ri => ri.ingredientId && !isNaN(ri.amount) && ri.amount > 0);

    const payload = {
      name: fd.get('name').trim(),
      category: fd.get('category').trim(),
      price: parseFloat(fd.get('price')),
      ingredients,
    };

    if (recipe) {
      Store.updateRecipe(recipe.id, payload);
      toast('Đã cập nhật công thức.', 'success');
    } else {
      Store.addRecipe(payload);
      toast('Đã thêm công thức.', 'success');
    }
    closeModal();
    rerender();
  };
}

function bindRemoveRowButtons(wrap) {
  wrap.querySelectorAll('.btn-remove-row').forEach(btn => {
    btn.onclick = () => {
      if (wrap.children.length > 1) btn.closest('.ing-row').remove();
      else btn.closest('.ing-row').querySelectorAll('select,input').forEach(el => el.value = '');
    };
  });
}

function bindRecipesEvents(root) {
  root.querySelector('#btn-add-recipe')?.addEventListener('click', () => {
    if (Store.data.ingredients.length === 0) {
      toast('Hãy thêm nguyên liệu trong Kho hàng trước.', 'warn');
      return;
    }
    openRecipeForm(null);
  });
  root.querySelectorAll('[data-edit-recipe]').forEach(btn => btn.addEventListener('click', () => {
    const r = Store.data.recipes.find(x => x.id === btn.dataset.editRecipe);
    openRecipeForm(r);
  }));
  root.querySelectorAll('[data-del-recipe]').forEach(btn => btn.addEventListener('click', () => {
    const r = Store.data.recipes.find(x => x.id === btn.dataset.delRecipe);
    confirmAction(`Xóa công thức "${r.name}"?`, () => {
      Store.deleteRecipe(r.id);
      toast('Đã xóa công thức.', 'success');
      rerender();
    });
  }));
}
