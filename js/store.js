/* ============================================================
   store.js — localStorage data layer for Coffee House Manager
   ============================================================ */

const DB_KEY = 'chm_data_v1';

function uid(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function seedData() {
  const ingredients = [
    { id: uid('ing'), name: 'Cà phê hạt Robusta', unit: 'g', quantity: 5000, minThreshold: 1000, costPerUnit: 280 },
    { id: uid('ing'), name: 'Sữa đặc', unit: 'ml', quantity: 3000, minThreshold: 500, costPerUnit: 45 },
    { id: uid('ing'), name: 'Sữa tươi', unit: 'ml', quantity: 4000, minThreshold: 1000, costPerUnit: 30 },
    { id: uid('ing'), name: 'Đường', unit: 'g', quantity: 2000, minThreshold: 300, costPerUnit: 20 },
    { id: uid('ing'), name: 'Đá viên', unit: 'g', quantity: 20000, minThreshold: 3000, costPerUnit: 3 },
    { id: uid('ing'), name: 'Trà đen', unit: 'g', quantity: 800, minThreshold: 200, costPerUnit: 180 },
    { id: uid('ing'), name: 'Bột cacao', unit: 'g', quantity: 500, minThreshold: 150, costPerUnit: 220 },
    { id: uid('ing'), name: 'Ly nhựa 500ml', unit: 'cái', quantity: 300, minThreshold: 50, costPerUnit: 800 },
  ];
  const byName = Object.fromEntries(ingredients.map(i => [i.name, i.id]));

  const recipes = [
    {
      id: uid('rcp'), name: 'Cà phê sữa đá', category: 'Cà phê', price: 25000,
      ingredients: [
        { ingredientId: byName['Cà phê hạt Robusta'], amount: 20 },
        { ingredientId: byName['Sữa đặc'], amount: 30 },
        { ingredientId: byName['Đá viên'], amount: 150 },
        { ingredientId: byName['Ly nhựa 500ml'], amount: 1 },
      ],
    },
    {
      id: uid('rcp'), name: 'Cà phê đen đá', category: 'Cà phê', price: 20000,
      ingredients: [
        { ingredientId: byName['Cà phê hạt Robusta'], amount: 20 },
        { ingredientId: byName['Đường'], amount: 10 },
        { ingredientId: byName['Đá viên'], amount: 150 },
        { ingredientId: byName['Ly nhựa 500ml'], amount: 1 },
      ],
    },
    {
      id: uid('rcp'), name: 'Trà đào', category: 'Trà', price: 30000,
      ingredients: [
        { ingredientId: byName['Trà đen'], amount: 8 },
        { ingredientId: byName['Đường'], amount: 20 },
        { ingredientId: byName['Đá viên'], amount: 150 },
        { ingredientId: byName['Ly nhựa 500ml'], amount: 1 },
      ],
    },
    {
      id: uid('rcp'), name: 'Bạc xỉu', category: 'Cà phê', price: 28000,
      ingredients: [
        { ingredientId: byName['Cà phê hạt Robusta'], amount: 15 },
        { ingredientId: byName['Sữa đặc'], amount: 20 },
        { ingredientId: byName['Sữa tươi'], amount: 60 },
        { ingredientId: byName['Đá viên'], amount: 150 },
        { ingredientId: byName['Ly nhựa 500ml'], amount: 1 },
      ],
    },
    {
      id: uid('rcp'), name: 'Cacao đá xay', category: 'Đá xay', price: 35000,
      ingredients: [
        { ingredientId: byName['Bột cacao'], amount: 25 },
        { ingredientId: byName['Sữa tươi'], amount: 100 },
        { ingredientId: byName['Đá viên'], amount: 200 },
        { ingredientId: byName['Ly nhựa 500ml'], amount: 1 },
      ],
    },
  ];

  const employees = [
    { id: uid('emp'), name: 'Nguyễn Văn A', role: 'Pha chế' },
    { id: uid('emp'), name: 'Trần Thị B', role: 'Thu ngân' },
  ];

  const taskTemplates = [
    { id: uid('tpl'), text: 'Bật máy pha, kiểm tra áp suất', shift: 'Sáng', order: 1 },
    { id: uid('tpl'), text: 'Kiểm tra & bổ sung đá viên', shift: 'Sáng', order: 2 },
    { id: uid('tpl'), text: 'Vệ sinh quầy pha chế', shift: 'Sáng', order: 3 },
    { id: uid('tpl'), text: 'Kiểm kê nguyên liệu sắp hết', shift: 'Chung', order: 4 },
    { id: uid('tpl'), text: 'Đối chiếu doanh thu trong ca', shift: 'Chung', order: 5 },
    { id: uid('tpl'), text: 'Tắt máy pha, vệ sinh cuối ngày', shift: 'Tối', order: 6 },
    { id: uid('tpl'), text: 'Khóa cửa, kiểm tra an ninh', shift: 'Tối', order: 7 },
  ];

  return {
    ingredients,
    recipes,
    orders: [],
    employees,
    taskTemplates,
    taskLog: {},   // { '2026-08-25': { [taskId]: { done: true, by: 'Name', at: iso } } }
    adhocTasks: {}, // { '2026-08-25': [{ id, text }] }
  };
}

const Store = {
  data: null,

  load() {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      try {
        this.data = JSON.parse(raw);
        return;
      } catch (e) {
        console.error('Dữ liệu lỗi, khởi tạo lại.', e);
      }
    }
    this.data = seedData();
    this.save();
  },

  save() {
    localStorage.setItem(DB_KEY, JSON.stringify(this.data));
  },

  // ---------- Ingredients ----------
  addIngredient(ing) {
    ing.id = uid('ing');
    this.data.ingredients.push(ing);
    this.save();
    return ing;
  },
  updateIngredient(id, patch) {
    const i = this.data.ingredients.find(x => x.id === id);
    if (i) Object.assign(i, patch);
    this.save();
  },
  deleteIngredient(id) {
    this.data.ingredients = this.data.ingredients.filter(x => x.id !== id);
    this.save();
  },
  restock(id, amount) {
    const i = this.data.ingredients.find(x => x.id === id);
    if (i) i.quantity += amount;
    this.save();
  },

  // ---------- Recipes ----------
  addRecipe(rcp) {
    rcp.id = uid('rcp');
    this.data.recipes.push(rcp);
    this.save();
    return rcp;
  },
  updateRecipe(id, patch) {
    const r = this.data.recipes.find(x => x.id === id);
    if (r) Object.assign(r, patch);
    this.save();
  },
  deleteRecipe(id) {
    this.data.recipes = this.data.recipes.filter(x => x.id !== id);
    this.save();
  },

  // ---------- Orders ----------
  createOrder(items, note) {
    // items: [{ recipeId, qty }]
    const shortages = [];
    let total = 0;
    const lines = [];

    items.forEach(({ recipeId, qty }) => {
      const recipe = this.data.recipes.find(r => r.id === recipeId);
      if (!recipe) return;
      total += recipe.price * qty;
      lines.push({ recipeId, name: recipe.name, price: recipe.price, qty });

      recipe.ingredients.forEach(ri => {
        const ing = this.data.ingredients.find(i => i.id === ri.ingredientId);
        if (!ing) return;
        const need = ri.amount * qty;
        if (ing.quantity < need) {
          shortages.push(`${ing.name} (thiếu ${(need - ing.quantity).toFixed(0)}${ing.unit})`);
        }
        ing.quantity = Math.max(0, ing.quantity - need);
      });
    });

    const order = {
      id: uid('ord'),
      date: todayStr(),
      time: new Date().toISOString(),
      items: lines,
      total,
      note: note || '',
    };
    this.data.orders.unshift(order);
    this.save();
    return { order, shortages };
  },
  deleteOrder(id) {
    this.data.orders = this.data.orders.filter(o => o.id !== id);
    this.save();
  },

  // ---------- Employees ----------
  addEmployee(emp) {
    emp.id = uid('emp');
    this.data.employees.push(emp);
    this.save();
    return emp;
  },
  updateEmployee(id, patch) {
    const e = this.data.employees.find(x => x.id === id);
    if (e) Object.assign(e, patch);
    this.save();
  },
  deleteEmployee(id) {
    this.data.employees = this.data.employees.filter(x => x.id !== id);
    this.save();
  },

  // ---------- Task templates & daily log ----------
  addTaskTemplate(tpl) {
    tpl.id = uid('tpl');
    tpl.order = this.data.taskTemplates.length + 1;
    this.data.taskTemplates.push(tpl);
    this.save();
    return tpl;
  },
  updateTaskTemplate(id, patch) {
    const t = this.data.taskTemplates.find(x => x.id === id);
    if (t) Object.assign(t, patch);
    this.save();
  },
  deleteTaskTemplate(id) {
    this.data.taskTemplates = this.data.taskTemplates.filter(x => x.id !== id);
    this.save();
  },
  addAdhocTask(date, text) {
    if (!this.data.adhocTasks[date]) this.data.adhocTasks[date] = [];
    const task = { id: uid('adh'), text };
    this.data.adhocTasks[date].push(task);
    this.save();
    return task;
  },
  deleteAdhocTask(date, id) {
    if (this.data.adhocTasks[date]) {
      this.data.adhocTasks[date] = this.data.adhocTasks[date].filter(t => t.id !== id);
      this.save();
    }
  },
  setTaskDone(date, taskId, done, by) {
    if (!this.data.taskLog[date]) this.data.taskLog[date] = {};
    this.data.taskLog[date][taskId] = done
      ? { done: true, by: by || '', at: new Date().toISOString() }
      : { done: false, by: '', at: null };
    this.save();
  },

  // ---------- Derived / queries ----------
  ordersForDate(date) {
    return this.data.orders.filter(o => o.date === date);
  },
  lowStockIngredients() {
    return this.data.ingredients.filter(i => i.quantity <= i.minThreshold);
  },

  // ---------- Backup ----------
  exportJSON() {
    return JSON.stringify(this.data, null, 2);
  },
  importJSON(json) {
    const parsed = JSON.parse(json);
    this.data = parsed;
    this.save();
  },
  resetToSeed() {
    this.data = seedData();
    this.save();
  },
  clearAll() {
    this.data = { ingredients: [], recipes: [], orders: [], employees: [], taskTemplates: [], taskLog: {}, adhocTasks: {} };
    this.save();
  },
};
