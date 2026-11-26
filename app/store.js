// NestEgg store: state, localStorage persistence and the calculations every
// view shares. No network, no dependencies — plain functions over one object.

import { CATEGORIES, seedState } from './data.js';

export const STORAGE_KEY = 'nestegg-budget-v1';

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return seedState();
}

// ---------- formatting ----------
export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneySigned(n) {
  // Transactions store income as negative amounts; display income with +.
  return (n < 0 ? '+' : '−') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return MONTH_NAMES[m - 1] + ' ' + y;
}

export function monthOf(dateStr) {
  return dateStr.slice(0, 7);
}

export function categoryOf(id) {
  return CATEGORIES.find(c => c.id === id) || { id, label: id, color: '#888', css: '' };
}

// ---------- queries ----------
export function monthsIn(state) {
  const set = new Set(state.transactions.map(t => monthOf(t.date)));
  return [...set].sort();
}

export function transactionsFor(state, ym) {
  return state.transactions
    .filter(t => monthOf(t.date) === ym)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

export function monthTotals(state, ym) {
  let income = 0, spending = 0;
  for (const t of state.transactions) {
    if (monthOf(t.date) !== ym) continue;
    if (t.amount < 0) income += -t.amount; else spending += t.amount;
  }
  return { income, spending, net: income - spending };
}

export function spendingByCategory(state, ym) {
  const out = {};
  for (const t of state.transactions) {
    if (monthOf(t.date) !== ym || t.amount <= 0 || t.category === 'income') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function budgetStatus(state, ym) {
  const spent = spendingByCategory(state, ym);
  return Object.entries(state.budgets).map(([cat, limit]) => {
    const used = spent[cat] || 0;
    return { cat, label: categoryOf(cat).label, limit, used, left: limit - used, pct: limit > 0 ? used / limit : 0 };
  });
}

// ---------- mutations (each returns the new state; callers save + rerender) ----------
export function addTransaction(state, { date, description, category, amount, kind }) {
  const signed = kind === 'income' ? -Math.abs(amount) : Math.abs(amount);
  const tx = {
    id: 'tx-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36),
    date, description: description.trim(), category, amount: Math.round(signed * 100) / 100,
  };
  state.transactions.push(tx);
  return tx;
}

export function updateTransaction(state, id, patch) {
  const tx = state.transactions.find(t => t.id === id);
  if (!tx) return null;
  Object.assign(tx, patch);
  if (typeof patch.amount === 'number') tx.amount = Math.round(patch.amount * 100) / 100;
  return tx;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter(t => t.id !== id);
}

export function setBudget(state, cat, limit) {
  state.budgets[cat] = Math.max(0, Math.round(limit * 100) / 100);
}

export function addGoal(state, { name, target }) {
  const goal = {
    id: 'g-' + Date.now().toString(36),
    name: name.trim(), target: Math.round(target * 100) / 100, saved: 0, note: '',
  };
  state.goals.push(goal);
  return goal;
}

export function addToGoal(state, id, amount) {
  const goal = state.goals.find(g => g.id === id);
  if (!goal) return null;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  if (goal.saved < 0) goal.saved = 0;
  return goal;
}

export function deleteGoal(state, id) {
  state.goals = state.goals.filter(g => g.id !== id);
}

// ---------- CSV export ----------
export function transactionsCsv(state, ym) {
  const rows = [['Date', 'Description', 'Category', 'Type', 'Amount (USD)']];
  for (const t of transactionsFor(state, ym)) {
    const cat = categoryOf(t.category).label;
    const type = t.amount < 0 ? 'Income' : 'Expense';
    const desc = '"' + t.description.replace(/"/g, '""') + '"';
    rows.push([t.date, desc, cat, type, Math.abs(t.amount).toFixed(2)]);
  }
  return rows.map(r => r.join(',')).join('\n') + '\n';
}

export function downloadCsv(state, ym) {
  const blob = new Blob([transactionsCsv(state, ym)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nestegg-' + ym + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
