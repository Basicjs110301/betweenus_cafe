/* ============================================================
   workflow.js — Quy trình / checklist công việc nhân viên
   ============================================================ */

let workflowDate = todayStr();

function renderWorkflow() {
  const templates = Store.data.taskTemplates.slice().sort((a, b) => a.order - b.order);
  const adhoc = Store.data.adhocTasks[workflowDate] || [];
  const log = Store.data.taskLog[workflowDate] || {};
  const employees = Store.data.employees;

  const shifts = ['Sáng', 'Chung', 'Tối'];
  const grouped = shifts.map(shift => ({
    shift,
    tasks: templates.filter(t => t.shift === shift),
  })).filter(g => g.tasks.length);
  const otherTpl = templates.filter(t => !shifts.includes(t.shift));
  if (otherTpl.length) grouped.push({ shift: 'Khác', tasks: otherTpl });

  const total = templates.length + adhoc.length;
  const done = [...templates, ...adhoc].filter(t => log[t.id]?.done).length;

  const taskRow = (t, removable) => {
    const entry = log[t.id];
    const isDone = !!entry?.done;
    return `
      <li class="task-item ${isDone ? 'done' : ''}">
        <label class="task-check">
          <input type="checkbox" data-task-toggle="${t.id}" ${isDone ? 'checked' : ''}>
          <span>${escapeHtml(t.text)}</span>
        </label>
        ${isDone ? `<span class="muted small">${entry.by ? escapeHtml(entry.by) + ' · ' : ''}${fmtTime(entry.at)}</span>` : ''}
        ${removable ? `<button type="button" class="icon-btn" data-del-adhoc="${t.id}" title="Xóa">🗑️</button>` : `<button type="button" class="icon-btn" data-del-tpl="${t.id}" title="Xóa mẫu">🗑️</button>`}
      </li>`;
  };

  return `
    <div class="view-head">
      <div>
        <h2>Quy trình nhân viên</h2>
        <p class="muted">Checklist công việc theo ngày</p>
      </div>
      <div class="row-actions">
        <input type="date" id="wf-date" value="${workflowDate}">
        <button class="btn btn-primary" id="btn-add-tpl">+ Thêm mẫu công việc</button>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <h3>Nhân viên trực</h3>
      </div>
      <div class="form-row">
        <select id="wf-employee">
          <option value="">— chọn tên khi tick việc —</option>
          ${employees.map(e => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)} (${escapeHtml(e.role)})</option>`).join('')}
        </select>
        <span class="muted">Tiến độ: <strong>${done}/${total}</strong></span>
      </div>
    </div>

    ${grouped.map(g => `
      <div class="card">
        <div class="card-head"><h3>Ca ${escapeHtml(g.shift)}</h3></div>
        <ul class="task-list">${g.tasks.map(t => taskRow(t, false)).join('')}</ul>
      </div>
    `).join('')}

    <div class="card">
      <div class="card-head"><h3>Việc phát sinh trong ngày</h3></div>
      <ul class="task-list">
        ${adhoc.length === 0 ? `<li class="muted pad-sm">Không có việc phát sinh.</li>` : adhoc.map(t => taskRow(t, true)).join('')}
      </ul>
      <form id="adhoc-form" class="form-row" style="margin-top:10px">
        <input name="text" placeholder="Thêm việc phát sinh cho ngày này..." style="flex:1" required>
        <button type="submit" class="btn btn-ghost">+ Thêm</button>
      </form>
    </div>
  `;
}

function taskTemplateFormHtml() {
  return `
    <form id="tpl-form" class="form">
      <label>Nội dung công việc
        <input name="text" required placeholder="VD: Vệ sinh máy pha cà phê">
      </label>
      <label>Ca làm việc
        <select name="shift">
          <option value="Sáng">Sáng</option>
          <option value="Chung">Chung / cả ngày</option>
          <option value="Tối">Tối</option>
        </select>
      </label>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="tpl-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary">Thêm</button>
      </div>
    </form>
  `;
}

function bindWorkflowEvents(root) {
  root.querySelector('#wf-date')?.addEventListener('change', (e) => {
    workflowDate = e.target.value;
    rerender();
  });

  root.querySelector('#btn-add-tpl')?.addEventListener('click', () => {
    openModal('Thêm mẫu công việc', taskTemplateFormHtml());
    document.getElementById('tpl-cancel').onclick = closeModal;
    document.getElementById('tpl-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.addTaskTemplate({ text: fd.get('text').trim(), shift: fd.get('shift') });
      toast('Đã thêm mẫu công việc.', 'success');
      closeModal();
      rerender();
    };
  });

  root.querySelectorAll('[data-task-toggle]').forEach(cb => cb.addEventListener('change', () => {
    const empSel = document.getElementById('wf-employee');
    const by = empSel ? empSel.value : '';
    Store.setTaskDone(workflowDate, cb.dataset.taskToggle, cb.checked, by);
    rerender();
  }));

  root.querySelectorAll('[data-del-tpl]').forEach(btn => btn.addEventListener('click', () => {
    confirmAction('Xóa mẫu công việc này khỏi checklist hàng ngày?', () => {
      Store.deleteTaskTemplate(btn.dataset.delTpl);
      toast('Đã xóa mẫu công việc.', 'success');
      rerender();
    });
  }));

  root.querySelectorAll('[data-del-adhoc]').forEach(btn => btn.addEventListener('click', () => {
    Store.deleteAdhocTask(workflowDate, btn.dataset.delAdhoc);
    rerender();
  }));

  root.querySelector('#adhoc-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = new FormData(e.target).get('text').trim();
    if (text) {
      Store.addAdhocTask(workflowDate, text);
      rerender();
    }
  });
}
