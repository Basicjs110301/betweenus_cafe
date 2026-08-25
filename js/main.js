/* ============================================================
   main.js — router / init
   ============================================================ */

const VIEWS = {
  dashboard: { title: 'Tổng quan', render: renderDashboard, bind: () => {} },
  stock: { title: 'Kho hàng', render: renderStock, bind: bindStockEvents },
  recipes: { title: 'Công thức', render: renderRecipes, bind: bindRecipesEvents },
  orders: { title: 'Đơn hàng', render: renderOrders, bind: bindOrdersEvents },
  workflow: { title: 'Quy trình NV', render: renderWorkflow, bind: bindWorkflowEvents },
  employees: { title: 'Nhân viên', render: renderEmployees, bind: bindEmployeesEvents },
  settings: { title: 'Cài đặt', render: renderSettings, bind: bindSettingsEvents },
};

let currentView = 'dashboard';

function rerender() {
  const view = VIEWS[currentView];
  const root = document.getElementById('view-root');
  root.innerHTML = view.render();
  view.bind(root);

  root.querySelectorAll('[data-nav]').forEach(a => a.addEventListener('click', (e) => {
    e.preventDefault();
    navigate(a.dataset.nav);
  }));

  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.view === currentView);
  });
  document.getElementById('page-title').textContent = view.title;
}

function navigate(viewName) {
  if (!VIEWS[viewName]) return;
  currentView = viewName;
  window.location.hash = viewName;
  rerender();
}

function initNav() {
  document.querySelectorAll('.nav-link').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(a.dataset.view);
    });
  });

  document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
    document.querySelector('.app-shell').classList.toggle('sidebar-open');
  });
}

window.addEventListener('DOMContentLoaded', () => {
  Store.load();
  initNav();
  const hashView = window.location.hash.replace('#', '');
  currentView = VIEWS[hashView] ? hashView : 'dashboard';
  rerender();
});
