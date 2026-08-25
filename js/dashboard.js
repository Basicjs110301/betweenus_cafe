/* ============================================================
   dashboard.js
   ============================================================ */

function renderDashboard() {
  const today = todayStr();
  const todayOrders = Store.ordersForDate(today);
  const revenue = todayOrders.reduce((s, o) => s + o.total, 0);
  const lowStock = Store.lowStockIngredients();

  const templates = Store.data.taskTemplates.slice().sort((a, b) => a.order - b.order);
  const adhoc = Store.data.adhocTasks[today] || [];
  const allTasks = [...templates, ...adhoc];
  const log = Store.data.taskLog[today] || {};
  const doneCount = allTasks.filter(t => log[t.id]?.done).length;

  const topRecipes = (() => {
    const counts = {};
    todayOrders.forEach(o => o.items.forEach(it => {
      counts[it.name] = (counts[it.name] || 0) + it.qty;
    }));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  })();

  return `
    <div class="view-head">
      <div>
        <h2>Tổng quan</h2>
        <p class="muted">Hôm nay, ${fmtDateVN(today)}</p>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon">🧾</div>
        <div><div class="stat-num">${todayOrders.length}</div><div class="stat-label">Đơn hàng hôm nay</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">💰</div>
        <div><div class="stat-num">${fmtMoney(revenue)}</div><div class="stat-label">Doanh thu hôm nay</div></div>
      </div>
      <div class="stat-card ${lowStock.length ? 'stat-warn' : ''}">
        <div class="stat-icon">📦</div>
        <div><div class="stat-num">${lowStock.length}</div><div class="stat-label">Nguyên liệu sắp hết</div></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div><div class="stat-num">${doneCount}/${allTasks.length}</div><div class="stat-label">Công việc đã xong</div></div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><h3>Nguyên liệu sắp hết</h3><a class="link" data-nav="stock">Xem kho →</a></div>
        ${lowStock.length === 0
          ? `<p class="muted pad">Không có nguyên liệu nào sắp hết. 🎉</p>`
          : `<table class="table">
              <thead><tr><th>Nguyên liệu</th><th>Còn lại</th><th>Ngưỡng tối thiểu</th></tr></thead>
              <tbody>${lowStock.map(i => `
                <tr>
                  <td>${escapeHtml(i.name)}</td>
                  <td class="danger-text">${i.quantity}${i.unit}</td>
                  <td>${i.minThreshold}${i.unit}</td>
                </tr>`).join('')}</tbody>
            </table>`}
      </div>

      <div class="card">
        <div class="card-head"><h3>Món bán chạy hôm nay</h3><a class="link" data-nav="orders">Xem đơn →</a></div>
        ${topRecipes.length === 0
          ? `<p class="muted pad">Chưa có đơn nào hôm nay.</p>`
          : `<table class="table">
              <thead><tr><th>Món</th><th>Số lượng</th></tr></thead>
              <tbody>${topRecipes.map(([name, qty]) => `
                <tr><td>${escapeHtml(name)}</td><td>${qty}</td></tr>`).join('')}</tbody>
            </table>`}
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Việc cần làm hôm nay</h3><a class="link" data-nav="workflow">Xem quy trình →</a></div>
      ${allTasks.length === 0
        ? `<p class="muted pad">Chưa có công việc nào được thiết lập.</p>`
        : `<ul class="task-preview-list">${allTasks.slice(0, 6).map(t => {
            const done = log[t.id]?.done;
            return `<li class="${done ? 'done' : ''}">${done ? '☑' : '☐'} ${escapeHtml(t.text)} ${t.shift ? `<span class="tag">${t.shift}</span>` : ''}</li>`;
          }).join('')}</ul>`}
    </div>
  `;
}
