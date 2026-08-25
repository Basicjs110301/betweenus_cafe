/* ============================================================
   settings.js — Sao lưu / khôi phục / đặt lại dữ liệu
   ============================================================ */

function renderSettings() {
  return `
    <div class="view-head">
      <div>
        <h2>Cài đặt &amp; dữ liệu</h2>
        <p class="muted">Toàn bộ dữ liệu được lưu ngay trên trình duyệt này (localStorage)</p>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Sao lưu dữ liệu</h3></div>
      <p class="muted pad-sm">Vì dữ liệu chỉ lưu trên trình duyệt hiện tại, hãy tải file sao lưu định kỳ để tránh mất dữ liệu khi xóa cache trình duyệt.</p>
      <div class="row-actions">
        <button class="btn btn-primary" id="btn-export">⬇️ Tải file sao lưu (.json)</button>
        <label class="btn btn-ghost" style="cursor:pointer">
          ⬆️ Khôi phục từ file
          <input type="file" id="import-file" accept="application/json" style="display:none">
        </label>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>Vùng nguy hiểm</h3></div>
      <div class="row-actions">
        <button class="btn btn-danger" id="btn-reset-seed">Đặt lại dữ liệu mẫu</button>
        <button class="btn btn-danger" id="btn-clear-all">Xóa toàn bộ dữ liệu</button>
      </div>
    </div>
  `;
}

function bindSettingsEvents(root) {
  root.querySelector('#btn-export')?.addEventListener('click', () => {
    const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coffee-house-backup-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Đã tải file sao lưu.', 'success');
  });

  root.querySelector('#import-file')?.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      confirmAction('Khôi phục sẽ ghi đè toàn bộ dữ liệu hiện tại. Tiếp tục?', () => {
        try {
          Store.importJSON(reader.result);
          toast('Đã khôi phục dữ liệu.', 'success');
          rerender();
        } catch (err) {
          toast('File không hợp lệ.', 'error');
        }
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  root.querySelector('#btn-reset-seed')?.addEventListener('click', () => {
    confirmAction('Đặt lại toàn bộ dữ liệu về dữ liệu mẫu ban đầu? Dữ liệu hiện tại sẽ mất.', () => {
      Store.resetToSeed();
      toast('Đã đặt lại dữ liệu mẫu.', 'success');
      rerender();
    });
  });

  root.querySelector('#btn-clear-all')?.addEventListener('click', () => {
    confirmAction('Xóa TOÀN BỘ dữ liệu (kho, công thức, đơn hàng, nhân viên...)? Không thể hoàn tác.', () => {
      Store.clearAll();
      toast('Đã xóa toàn bộ dữ liệu.', 'success');
      rerender();
    });
  });
}
