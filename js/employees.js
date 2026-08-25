/* ============================================================
   employees.js — Nhân viên
   ============================================================ */

function renderEmployees() {
  const employees = Store.data.employees.slice().sort((a, b) => a.name.localeCompare(b.name));
  return `
    <div class="view-head">
      <div>
        <h2>Nhân viên</h2>
        <p class="muted">${employees.length} nhân viên</p>
      </div>
      <button class="btn btn-primary" id="btn-add-emp">+ Thêm nhân viên</button>
    </div>

    <div class="card">
      <table class="table">
        <thead><tr><th>Tên</th><th>Vai trò</th><th></th></tr></thead>
        <tbody>
          ${employees.length === 0 ? `<tr><td colspan="3" class="muted pad">Chưa có nhân viên nào.</td></tr>` : employees.map(e => `
            <tr>
              <td>${escapeHtml(e.name)}</td>
              <td>${escapeHtml(e.role)}</td>
              <td class="row-actions">
                <button class="icon-btn" data-edit-emp="${e.id}" title="Sửa">✏️</button>
                <button class="icon-btn" data-del-emp="${e.id}" title="Xóa">🗑️</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function employeeFormHtml(emp) {
  return `
    <form id="emp-form" class="form">
      <label>Họ tên
        <input name="name" required value="${emp ? escapeHtml(emp.name) : ''}" placeholder="VD: Nguyễn Văn A">
      </label>
      <label>Vai trò
        <input name="role" required value="${emp ? escapeHtml(emp.role) : ''}" placeholder="VD: Pha chế, Thu ngân">
      </label>
      <div class="form-actions">
        <button type="button" class="btn btn-ghost" id="emp-cancel">Hủy</button>
        <button type="submit" class="btn btn-primary">${emp ? 'Lưu thay đổi' : 'Thêm nhân viên'}</button>
      </div>
    </form>
  `;
}

function bindEmployeesEvents(root) {
  root.querySelector('#btn-add-emp')?.addEventListener('click', () => {
    openModal('Thêm nhân viên', employeeFormHtml(null));
    document.getElementById('emp-cancel').onclick = closeModal;
    document.getElementById('emp-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.addEmployee({ name: fd.get('name').trim(), role: fd.get('role').trim() });
      toast('Đã thêm nhân viên.', 'success');
      closeModal();
      rerender();
    };
  });

  root.querySelectorAll('[data-edit-emp]').forEach(btn => btn.addEventListener('click', () => {
    const emp = Store.data.employees.find(x => x.id === btn.dataset.editEmp);
    openModal('Sửa nhân viên', employeeFormHtml(emp));
    document.getElementById('emp-cancel').onclick = closeModal;
    document.getElementById('emp-form').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      Store.updateEmployee(emp.id, { name: fd.get('name').trim(), role: fd.get('role').trim() });
      toast('Đã cập nhật nhân viên.', 'success');
      closeModal();
      rerender();
    };
  }));

  root.querySelectorAll('[data-del-emp]').forEach(btn => btn.addEventListener('click', () => {
    const emp = Store.data.employees.find(x => x.id === btn.dataset.delEmp);
    confirmAction(`Xóa nhân viên "${emp.name}"?`, () => {
      Store.deleteEmployee(emp.id);
      toast('Đã xóa nhân viên.', 'success');
      rerender();
    });
  }));
}
