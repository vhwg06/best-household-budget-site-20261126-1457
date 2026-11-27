// main.js — wiring only: the router, the forms, and the buttons. Rendering lives
// in views.js, numbers in data.js, charts in charts.js. No network calls here;
// the only storage is localStorage, via the store.

import { CURRENT_MONTH, MONTHS, categoryOf, moneyExact, monthTx, store } from './data.js';
import { VIEWS } from './views.js';

const viewEl = document.getElementById('view');

let state = { route: 'dashboard', month: CURRENT_MONTH, filter: 'all', query: '' };

function parseHash() {
  const hash = location.hash.replace(/^#\/?/, '');
  const parts = hash.split('/').filter(Boolean);
  if (parts[0] === 'month' && MONTHS.includes(parts[1])) {
    return { route: state.route, month: parts[1], filter: state.filter, query: state.query };
  }
  const route = ['dashboard', 'transactions', 'budgets', 'goals', 'reports'].includes(parts[0]) ? parts[0] : 'dashboard';
  return { route, month: state.month, filter: state.filter, query: state.query };
}

function render() {
  state = parseHash();
  const fn = VIEWS[state.route] || VIEWS.dashboard;
  viewEl.innerHTML = fn(state.month, state.filter, state.query);
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === state.route);
  });
  window.scrollTo(0, 0);
}

function rerenderKeepScroll() {
  const y = window.scrollY;
  render();
  window.scrollTo(0, y);
}

function download(filename, text) {
  const blob = new Blob([text], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function toCSV(rows) {
  const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const head = 'date,description,category,type,amount';
  const lines = rows.map((t) => [t.date, q(t.desc), categoryOf(t.cat).label, t.type, t.amount.toFixed(2)].join(','));
  return [head, ...lines].join('\n');
}

viewEl.addEventListener('submit', (ev) => {
  const form = ev.target;
  ev.preventDefault();
  if (form.id === 'add-tx') {
    const data = new FormData(form);
    const amount = Number(data.get('amount'));
    const date = String(data.get('date') || '');
    const desc = String(data.get('desc') || '').trim();
    const note = document.getElementById('add-tx-note');
    if (!desc || !(amount > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      if (note) note.textContent = 'Fill in a date, a description and an amount over $0.';
      return;
    }
    const type = String(data.get('type'));
    const cat = type === 'income' ? 'income' : String(data.get('cat'));
    store.addTransaction({
      id: 'u' + Date.now().toString(36),
      date, desc, cat, type, amount: Math.round(amount * 100) / 100,
    });
    const noteText = `Added ${moneyExact(amount)} — ${desc}.`;
    form.reset();
    form.querySelector('[name="date"]').value = state.month + '-26';
    rerenderKeepScroll();
    const noteAfter = document.getElementById('add-tx-note');
    if (noteAfter) noteAfter.textContent = noteText;
    return;
  }
  if (form.id === 'filter-tx') {
    const data = new FormData(form);
    state.filter = String(data.get('filter') || 'all');
    state.query = String(data.get('query') || '');
    render();
    return;
  }
  if (form.classList.contains('goal-form')) {
    const amount = Number(new FormData(form).get('amount'));
    if (amount > 0) {
      store.addToGoal(form.dataset.goal, amount);
      rerenderKeepScroll();
    }
  }
});

viewEl.addEventListener('click', (ev) => {
  const del = ev.target.closest('[data-delete-tx]');
  if (del) {
    store.removeTransaction(del.dataset.deleteTx);
    rerenderKeepScroll();
    return;
  }
  if (ev.target.id === 'export-csv') {
    const rows = monthTx(state.month).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    download(`hart-budget-${state.month}.csv`, toCSV(rows));
  }
});

viewEl.addEventListener('change', (ev) => {
  const input = ev.target.closest('[data-budget-for]');
  if (!input) return;
  const amount = Number(input.value);
  if (Number.isFinite(amount) && amount >= 0) {
    store.setBudget(input.dataset.budgetFor, Math.round(amount));
    rerenderKeepScroll();
  }
});

document.getElementById('reset-demo').addEventListener('click', () => {
  if (window.confirm('Restore the original example figures? Your added transactions and budget changes will be lost.')) {
    store.reset();
    state = { route: 'dashboard', month: CURRENT_MONTH, filter: 'all', query: '' };
    location.hash = '#/';
    render();
  }
});

window.addEventListener('hashchange', render);
render();
