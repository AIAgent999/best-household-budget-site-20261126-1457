// NestEgg entry point: hash routing, rendering, and every control's handler.
// One small module: it loads the store, picks a view, draws it, and wires up
// the forms and buttons that view contains.

import {
  loadState, saveState, resetState, addTransaction, updateTransaction,
  deleteTransaction, setBudget, addGoal, addToGoal, deleteGoal,
  downloadCsv, monthOf, transactionsFor, categoryOf, moneySigned,
} from './store.js';
import {
  renderOverview, renderTransactions, renderBudgets, renderGoals,
  renderReports, drawChartsFor, esc,
} from './views.js';

const app = document.getElementById('app');
let state = loadState();
let editingId = null;

function route() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || '';
}

function render() {
  const r = route();
  document.querySelectorAll('.main-nav a').forEach(a => {
    a.classList.toggle('active', a.dataset.route === r);
  });
  if (r === 'transactions') app.innerHTML = renderTransactions(state, editingId);
  else if (r === 'budgets') app.innerHTML = renderBudgets(state);
  else if (r === 'goals') app.innerHTML = renderGoals(state);
  else if (r === 'reports') app.innerHTML = renderReports(state);
  else app.innerHTML = renderOverview(state);
  drawChartsFor(state, r);
  wireCommon();
  if (r === 'transactions') wireTransactions();
  if (r === 'budgets') wireBudgets();
  if (r === 'goals') wireGoals();
  if (r === 'reports') wireReports();
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  render();
}

// Month picker appears on most pages.
function wireCommon() {
  const sel = document.getElementById('month-select');
  if (sel) sel.addEventListener('change', () => {
    state.month = sel.value;
    editingId = null;
    rerender();
  });
  const csv = document.getElementById('export-csv');
  if (csv) csv.addEventListener('click', () => downloadCsv(state, state.month));
}

function readNumber(input, fallback) {
  const v = parseFloat(input.value);
  return Number.isFinite(v) && v > 0 ? v : fallback;
}

function wireTransactions() {
  const form = document.getElementById('add-form');
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const data = new FormData(form);
    const amount = readNumber(form.querySelector('#f-amount'), 0);
    if (!amount) return;
    const tx = addTransaction(state, {
      date: data.get('date'),
      description: data.get('description'),
      category: data.get('category'),
      amount,
      kind: data.get('kind'),
    });
    state.month = monthOf(tx.date);
    editingId = null;
    rerender();
  });

  const editForm = document.getElementById('edit-form');
  if (editForm) {
    editForm.addEventListener('submit', ev => {
      ev.preventDefault();
      const data = new FormData(editForm);
      const amount = readNumber(editForm.querySelector('#e-amount'), 0);
      if (!amount) return;
      const old = state.transactions.find(t => t.id === editForm.dataset.id);
      const signed = old && old.amount < 0 ? -amount : amount;
      updateTransaction(state, editForm.dataset.id, {
        date: data.get('date'),
        description: data.get('description'),
        category: data.get('category'),
        amount: signed,
      });
      editingId = null;
      rerender();
    });
    document.getElementById('edit-cancel').addEventListener('click', () => {
      editingId = null;
      render();
    });
  }

  app.querySelectorAll('[data-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tx = state.transactions.find(t => t.id === btn.dataset.del);
      if (tx && confirm('Delete "' + tx.description + '" (' + tx.date + ')?')) {
        deleteTransaction(state, btn.dataset.del);
        editingId = null;
        rerender();
      }
    });
  });
  app.querySelectorAll('[data-edit]').forEach(btn => {
    btn.addEventListener('click', () => {
      editingId = btn.dataset.edit;
      render();
      const f = document.getElementById('edit-form');
      if (f) f.scrollIntoView({ block: 'start' });
    });
  });

  const catFilter = document.getElementById('filter-cat');
  const kindFilter = document.getElementById('filter-kind');
  const applyFilters = () => {
    const cat = catFilter.value;
    const kind = kindFilter.value;
    let txs = transactionsFor(state, state.month);
    if (cat) txs = txs.filter(t => t.category === cat);
    if (kind === 'income') txs = txs.filter(t => t.amount < 0);
    if (kind === 'expense') txs = txs.filter(t => t.amount > 0);
    document.getElementById('tx-table').innerHTML = renderTxTable(txs);
    // Re-wire the row buttons inside the freshly filtered table.
    document.getElementById('tx-table').querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tx = state.transactions.find(t => t.id === btn.dataset.del);
        if (tx && confirm('Delete "' + tx.description + '" (' + tx.date + ')?')) {
          deleteTransaction(state, btn.dataset.del);
          editingId = null;
          rerender();
        }
      });
    });
    document.getElementById('tx-table').querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => { editingId = btn.dataset.edit; render(); });
    });
  };
  catFilter.addEventListener('change', applyFilters);
  kindFilter.addEventListener('change', applyFilters);
}

function renderTxTable(txs) {
  if (!txs.length) return '<div class="table-scroll"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead><tbody><tr><td colspan="5" class="empty-note">Nothing matches these filters.</td></tr></tbody></table></div>';
  return txsTableHtml(txs);
}

// Small local table renderer for filtered results.
function txsTableHtml(txs) {
  const rows = txs.map(t => {
    const cat = categoryOf(t.category);
    const cls = t.amount < 0 ? 'pos' : 'neg';
    return `<tr>
      <td>${esc(t.date)}</td>
      <td>${esc(t.description)}</td>
      <td><span class="tag ${cat.css}">${esc(cat.label)}</span></td>
      <td class="amount ${cls}">${moneySigned(t.amount)}</td>
      <td class="row-actions">
        <button class="link-btn" data-edit="${t.id}">Edit</button>
        <button class="link-btn danger" data-del="${t.id}">Delete</button>
      </td>
    </tr>`;
  }).join('');
  return `<div class="table-scroll"><table>
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th><th></th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>`;
}

function wireBudgets() {
  app.querySelectorAll('[data-save-budget]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.saveBudget;
      const input = document.getElementById('limit-' + cat);
      const v = parseFloat(input.value);
      if (!Number.isFinite(v) || v < 0) return;
      setBudget(state, cat, v);
      rerender();
    });
  });
}

function wireGoals() {
  const form = document.getElementById('goal-form');
  form.addEventListener('submit', ev => {
    ev.preventDefault();
    const data = new FormData(form);
    const target = parseFloat(data.get('target'));
    if (!data.get('name') || !Number.isFinite(target) || target <= 0) return;
    addGoal(state, { name: data.get('name'), target });
    rerender();
  });
  app.querySelectorAll('.goal-add').forEach(f => {
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const input = f.querySelector('input[type="number"]');
      const amount = parseFloat(input.value);
      if (!Number.isFinite(amount) || amount <= 0) return;
      addToGoal(state, f.dataset.goal, amount);
      rerender();
    });
  });
  app.querySelectorAll('[data-del-goal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = state.goals.find(x => x.id === btn.dataset.delGoal);
      if (g && confirm('Remove the goal "' + g.name + '"?')) {
        deleteGoal(state, btn.dataset.delGoal);
        rerender();
      }
    });
  });
}

function wireReports() {
  // Export button is wired by wireCommon; nothing else to bind here.
}

window.addEventListener('hashchange', () => {
  editingId = null;
  render();
});

// Reset link: used by the footer? No footer link — kept for future use and tests.
window.__nestegg = { get state() { return state; }, reset() { state = resetState(); rerender(); } };

render();
