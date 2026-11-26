// NestEgg views: every page of the site, rendered as HTML strings and wired
// up with real event handlers. Each view is a function of (state, actions).

import {
  categoryOf, monthLabel, monthsIn, monthTotals,
  transactionsFor, spendingByCategory, budgetStatus, money, moneySigned,
} from './store.js';
import { CATEGORIES } from './data.js';
import { drawCashFlow, drawDonut } from './charts.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function monthPicker(state) {
  const months = monthsIn(state);
  const options = months.map(m =>
    `<option value="${m}"${m === state.month ? ' selected' : ''}>${monthLabel(m)}</option>`).join('');
  return `<label class="month-picker">Month
    <select id="month-select" aria-label="Choose month">${options}</select>
  </label>`;
}

function transactionRows(txs, editable) {
  if (!txs.length) return `<tr><td colspan="5" class="empty-note">No transactions here yet — add your first one below.</td></tr>`;
  return txs.map(t => {
    const cat = categoryOf(t.category);
    const cls = t.amount < 0 ? 'pos' : 'neg';
    const actions = editable
      ? `<td class="row-actions">
           <button class="link-btn" data-edit="${t.id}">Edit</button>
           <button class="link-btn danger" data-del="${t.id}">Delete</button>
         </td>`
      : '';
    return `<tr>
      <td>${esc(t.date)}</td>
      <td>${esc(t.description)}</td>
      <td><span class="tag ${cat.css}">${esc(cat.label)}</span></td>
      <td class="amount ${cls}">${moneySigned(t.amount)}</td>
      ${actions}
    </tr>`;
  }).join('');
}

function transactionTable(txs, editable) {
  return `<div class="table-scroll"><table>
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amount">Amount</th>${editable ? '<th></th>' : ''}</tr></thead>
    <tbody>${transactionRows(txs, editable)}</tbody>
  </table></div>`;
}

function addForm(state) {
  const cats = CATEGORIES.map(c =>
    `<option value="${c.id}">${esc(c.label)}</option>`).join('');
  return `<form id="add-form" class="card">
    <h2>Add a transaction</h2>
    <p class="hint">Money in or money out — it lands in ${esc(monthLabel(state.month))} and saves straight away.</p>
    <div class="form-row">
      <div class="field"><label for="f-date">Date</label>
        <input id="f-date" name="date" type="date" value="${state.month}-15" required></div>
      <div class="field"><label for="f-desc">Description</label>
        <input id="f-desc" name="description" type="text" placeholder="e.g. Weekly shop — GreenMart" required maxlength="80"></div>
      <div class="field"><label for="f-cat">Category</label>
        <select id="f-cat" name="category">${cats}</select></div>
      <div class="field"><label for="f-kind">Type</label>
        <select id="f-kind" name="kind"><option value="expense">Expense</option><option value="income">Income</option></select></div>
    </div>
    <div class="form-row" style="margin-top:12px;grid-template-columns:200px auto;">
      <div class="field"><label for="f-amount">Amount (USD)</label>
        <input id="f-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <div class="field"><button class="btn amber" type="submit">Add transaction</button></div>
    </div>
  </form>`;
}

function editDialog(tx) {
  const cats = CATEGORIES.map(c =>
    `<option value="${c.id}"${c.id === tx.category ? ' selected' : ''}>${esc(c.label)}</option>`).join('');
  return `<form id="edit-form" class="card" data-id="${tx.id}">
    <h2>Edit transaction</h2>
    <div class="form-row">
      <div class="field"><label for="e-date">Date</label>
        <input id="e-date" name="date" type="date" value="${esc(tx.date)}" required></div>
      <div class="field"><label for="e-desc">Description</label>
        <input id="e-desc" name="description" type="text" value="${esc(tx.description)}" required maxlength="80"></div>
      <div class="field"><label for="e-cat">Category</label>
        <select id="e-cat" name="category">${cats}</select></div>
      <div class="field"><label for="e-amount">Amount (USD)</label>
        <input id="e-amount" name="amount" type="number" min="0.01" step="0.01" value="${Math.abs(tx.amount).toFixed(2)}" required></div>
    </div>
    <div class="form-row" style="margin-top:12px;grid-template-columns:auto auto;">
      <div class="field"><button class="btn" type="submit">Save changes</button></div>
      <div class="field"><button class="btn ghost" type="button" id="edit-cancel">Cancel</button></div>
    </div>
  </form>`;
}

// ---------- Overview ----------
export function renderOverview(state) {
  const ym = state.month;
  const totals = monthTotals(state, ym);
  const spent = spendingByCategory(state, ym);
  const budgets = budgetStatus(state, ym);
  const over = budgets.filter(b => b.pct > 1).length;
  const recent = transactionsFor(state, ym).slice(0, 8);
  const months = monthsIn(state).map(m => {
    const t = monthTotals(state, m);
    return { label: monthLabel(m).split(' ')[0].slice(0, 3), income: Math.round(t.income), spending: Math.round(t.spending) };
  });
  const donut = Object.entries(spent)
    .map(([cat, value]) => ({ label: categoryOf(cat).label, value, color: categoryOf(cat).color }))
    .sort((a, b) => b.value - a.value);
  const goalsTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalsTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const topBudgets = budgets.filter(b => b.limit > 0).sort((a, b) => b.pct - a.pct).slice(0, 3);

  return `
  <section class="page-head">
    <h1>Your household at a glance</h1>
    <p>The Alvarez family budget for ${esc(monthLabel(ym))} — income, spending, budgets and savings, all in one place.</p>
    <div class="month-row">${monthPicker(state)}</div>
  </section>

  <section class="grid-3" aria-label="Month summary">
    <div class="card stat"><div class="label">Money in</div><div class="value income">${money(totals.income)}</div><div class="sub">Paychecks and other income</div></div>
    <div class="card stat"><div class="label">Money out</div><div class="value expense">${money(totals.spending)}</div><div class="sub">${over ? over + ' budget' + (over > 1 ? 's' : '') + ' over the limit' : 'Every budget on track'}</div></div>
    <div class="card stat"><div class="label">Left over</div><div class="value saved">${money(totals.net)}</div><div class="sub">${totals.net > 0 ? 'Saved this month — nice work' : 'Spending ran past income'}</div></div>
  </section>

  <section class="grid-2-wide">
    <div class="card">
      <h2>Cash flow — income vs spending</h2>
      <p class="hint">Four months side by side. Green is money in, rust is money out.</p>
      <div class="chart-wrap"><canvas id="cashflow-chart" aria-label="Bar chart of monthly income and spending" role="img"></canvas></div>
      <div class="legend"><span><span class="swatch" style="background:#1e5c46"></span>Income</span><span><span class="swatch" style="background:#c65a35"></span>Spending</span></div>
    </div>
    <div class="card">
      <h2>Where the money went</h2>
      <p class="hint">Spending by category in ${esc(monthLabel(ym))}.</p>
      <div class="chart-wrap"><canvas id="donut-chart" aria-label="Donut chart of spending by category" role="img"></canvas></div>
      <div class="legend">${donut.map(d => `<span><span class="swatch" style="background:${d.color}"></span>${esc(d.label)} — ${money(d.value)}</span>`).join('')}</div>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Budgets this month</h2>
      <p class="hint">The three closest to their limit.</p>
      ${topBudgets.map(b => `
        <div class="budget-row">
          <div class="budget-top"><span class="budget-name">${esc(b.label)}</span>
            <span class="budget-nums"><b>${money(b.used)}</b> of ${money(b.limit)}</span></div>
          <div class="bar"><span class="${b.pct > 1 ? 'over' : b.pct > 0.8 ? 'warn' : ''}" style="width:${Math.min(100, b.pct * 100)}%"></span></div>
          <div class="budget-foot"><span class="left">${Math.round(b.pct * 100)}% used</span>
            <span>${b.left >= 0 ? money(b.left) + ' left' : '<span class="over-text">' + money(-b.left) + ' over</span>'}</span></div>
        </div>`).join('')}
      <p style="margin:12px 0 0"><a class="btn ghost small" href="#/budgets">Manage all budgets</a></p>
    </div>
    <div class="card">
      <h2>Savings goals</h2>
      <p class="hint">${money(goalsTotal)} saved toward ${money(goalsTarget)} across ${state.goals.length} goals.</p>
      ${state.goals.map(g => {
        const pct = g.target > 0 ? g.saved / g.target : 0;
        return `<div class="budget-row">
          <div class="budget-top"><span class="budget-name">${esc(g.name)}</span>
            <span class="budget-nums"><b>${money(g.saved)}</b> of ${money(g.target)}</span></div>
          <div class="bar"><span style="width:${Math.min(100, pct * 100)}%"></span></div>
          <div class="budget-foot"><span class="left">${Math.round(pct * 100)}% there</span>
          <span>${g.saved >= g.target ? '<span class="goal-done">Goal reached!</span>' : money(g.target - g.saved) + ' to go'}</span></div>
        </div>`;
      }).join('')}
      <p style="margin:12px 0 0"><a class="btn ghost small" href="#/goals">Add money to a goal</a></p>
    </div>
  </section>

  <section class="card">
    <h2>Latest transactions — ${esc(monthLabel(ym))}</h2>
    <p class="hint">The eight most recent. <a href="#/transactions">See them all, add or edit.</a></p>
    ${transactionTable(recent, false)}
  </section>`;
}

// ---------- Transactions ----------
export function renderTransactions(state, editingId) {
  const ym = state.month;
  const txs = transactionsFor(state, ym);
  const totals = monthTotals(state, ym);
  const editing = editingId ? state.transactions.find(t => t.id === editingId) : null;

  return `
  <section class="page-head">
    <h1>Transactions</h1>
    <p>Every dollar in and out for ${esc(monthLabel(ym))}. Add new ones, fix a typo, or remove a mistake — everything saves instantly.</p>
    <div class="month-row">${monthPicker(state)}</div>
  </section>

  <section class="grid-3" aria-label="Month summary">
    <div class="card stat"><div class="label">Money in</div><div class="value income">${money(totals.income)}</div><div class="sub">${txs.filter(t => t.amount < 0).length} income entries</div></div>
    <div class="card stat"><div class="label">Money out</div><div class="value expense">${money(totals.spending)}</div><div class="sub">${txs.filter(t => t.amount > 0).length} spending entries</div></div>
    <div class="card stat"><div class="label">Left over</div><div class="value saved">${money(totals.net)}</div><div class="sub">${txs.length} transactions in all</div></div>
  </section>

  ${editing ? editDialog(editing) : ''}
  ${addForm(state)}

  <section class="card">
    <h2>All transactions — ${esc(monthLabel(ym))}</h2>
    <div class="toolbar">
      <label style="display:inline-flex;align-items:center;gap:6px;">Category
        <select id="filter-cat"><option value="">All categories</option>${CATEGORIES.map(c => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select>
      </label>
      <label style="display:inline-flex;align-items:center;gap:6px;">Type
        <select id="filter-kind"><option value="">All</option><option value="income">Income</option><option value="expense">Expense</option></select>
      </label>
      <span class="spacer"></span>
      <button class="btn ghost small" id="export-csv">Export CSV</button>
    </div>
    <div id="tx-table">${transactionTable(txs, true)}</div>
  </section>`;
}

// ---------- Budgets ----------
export function renderBudgets(state) {
  const ym = state.month;
  const budgets = budgetStatus(state, ym);
  const totalLimit = budgets.reduce((s, b) => s + b.limit, 0);
  const totalUsed = budgets.reduce((s, b) => s + b.used, 0);
  const over = budgets.filter(b => b.pct > 1);

  return `
  <section class="page-head">
    <h1>Budgets</h1>
    <p>Set a monthly ceiling for each category. The bars fill as you spend — amber means you are close, red means you went over.</p>
    <div class="month-row">${monthPicker(state)}</div>
  </section>

  <section class="grid-3" aria-label="Budget summary">
    <div class="card stat"><div class="label">Total budgeted</div><div class="value">${money(totalLimit)}</div><div class="sub">Across ${budgets.length} categories</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value expense">${money(totalUsed)}</div><div class="sub">${Math.round(totalLimit ? (totalUsed / totalLimit) * 100 : 0)}% of the total plan</div></div>
    <div class="card stat"><div class="label">Remaining</div><div class="value saved">${money(totalLimit - totalUsed)}</div><div class="sub">${over.length ? over.length + ' categor' + (over.length > 1 ? 'ies' : 'y') + ' over budget' : 'Nothing over budget'}</div></div>
  </section>

  ${over.length ? `<div class="notice"><b>Heads up:</b> ${over.map(b => esc(b.label)).join(', ')} ${over.length > 1 ? 'are' : 'is'} over budget this month. Small trims there free up the most cash.</div>` : ''}

  <section class="card">
    <h2>Category budgets — ${esc(monthLabel(ym))}</h2>
    <p class="hint">Change any limit and the bar updates at once. Limits apply to every month.</p>
    ${budgets.map(b => `
      <div class="budget-row" data-cat="${b.cat}">
        <div class="budget-top"><span class="budget-name">${esc(b.label)}</span>
          <span class="budget-nums"><b>${money(b.used)}</b> of ${money(b.limit)}</span></div>
        <div class="bar"><span class="${b.pct > 1 ? 'over' : b.pct > 0.8 ? 'warn' : ''}" style="width:${Math.min(100, b.pct * 100)}%"></span></div>
        <div class="budget-foot">
          <span class="left">${Math.round(b.pct * 100)}% used · ${b.left >= 0 ? money(b.left) + ' left' : '<span class="over-text">' + money(-b.left) + ' over</span>'}</span>
          <span class="budget-edit"><label for="limit-${b.cat}" style="margin:0">Monthly limit $</label>
            <input id="limit-${b.cat}" type="number" min="0" step="5" value="${b.limit}" data-budget="${b.cat}">
            <button class="btn small" data-save-budget="${b.cat}">Save</button></span>
        </div>
      </div>`).join('')}
  </section>

  <section class="card">
    <h2>How to set a good budget</h2>
    <p class="hint">A quick rule of thumb, from the Alvarez family's own numbers.</p>
    <dl class="kv">
      <dt>Groceries</dt><dd>About $160 a week feeds a family of four here — the $650 ceiling leaves room for a big shop.</dd>
      <dt>Housing</dt><dd>Rent is fixed at $1,850, so its bar is really a reminder, not a target to beat.</dd>
      <dt>Dining out</dt><dd>Two takeaways and one restaurant meal a month fit inside $180; a third takeaway usually tips it over.</dd>
      <dt>Fun money</dt><dd>$120 covers streaming plus one family outing. Anything bigger comes out of a savings goal instead.</dd>
    </dl>
  </section>`;
}

// ---------- Goals ----------
export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const reached = state.goals.filter(g => g.saved >= g.target).length;

  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p>Put a name and a number on what you are saving for, then add money whenever you have some to spare. Every dollar is tracked here.</p>
  </section>

  <section class="grid-3" aria-label="Goals summary">
    <div class="card stat"><div class="label">Saved so far</div><div class="value saved">${money(totalSaved)}</div><div class="sub">Across ${state.goals.length} goals</div></div>
    <div class="card stat"><div class="label">Total target</div><div class="value">${money(totalTarget)}</div><div class="sub">${Math.round(totalTarget ? (totalSaved / totalTarget) * 100 : 0)}% of the way there</div></div>
    <div class="card stat"><div class="label">Goals reached</div><div class="value">${reached} of ${state.goals.length}</div><div class="sub">${reached ? 'Time to celebrate — and set a new one' : 'Keep going, the first one is close'}</div></div>
  </section>

  <section class="grid-2">
    ${state.goals.map(g => {
      const pct = g.target > 0 ? g.saved / g.target : 0;
      return `<div class="card goal-card">
        <div class="goal-top"><span class="goal-name">${esc(g.name)}</span>
          <span class="goal-target">target ${money(g.target)}</span></div>
        <div class="goal-amount">${money(g.saved)} <small>of ${money(g.target)}</small></div>
        <div class="bar"><span style="width:${Math.min(100, pct * 100)}%"></span></div>
        <div class="budget-foot"><span class="left">${Math.round(pct * 100)}% saved</span>
          <span>${g.saved >= g.target ? '<span class="goal-done">Goal reached!</span>' : money(g.target - g.saved) + ' to go'}</span></div>
        ${g.note ? `<p class="hint" style="margin:0">${esc(g.note)}</p>` : ''}
        <form class="goal-add" data-goal="${g.id}">
          <input type="number" min="0.01" step="0.01" placeholder="Add $ amount" aria-label="Amount to add to ${esc(g.name)}" required>
          <button class="btn small" type="submit">Add money</button>
          <button class="btn danger small" type="button" data-del-goal="${g.id}">Remove</button>
        </form>
      </div>`;
    }).join('')}
  </section>

  <section class="card">
    <h2>Start a new goal</h2>
    <p class="hint">A trip, a new appliance, a buffer for the car — name it and set the price.</p>
    <form id="goal-form" class="form-row" style="grid-template-columns:1fr 200px auto;">
      <div class="field"><label for="g-name">Goal name</label>
        <input id="g-name" name="name" type="text" placeholder="e.g. Christmas presents" required maxlength="60"></div>
      <div class="field"><label for="g-target">Target amount (USD)</label>
        <input id="g-target" name="target" type="number" min="1" step="1" placeholder="500" required></div>
      <div class="field"><button class="btn amber" type="submit">Create goal</button></div>
    </form>
  </section>`;
}

// ---------- Reports ----------
export function renderReports(state) {
  const ym = state.month;
  const months = monthsIn(state);
  const rows = months.map(m => {
    const t = monthTotals(state, m);
    return { m, ...t };
  });
  const avgIncome = rows.reduce((s, r) => s + r.income, 0) / rows.length;
  const avgSpend = rows.reduce((s, r) => s + r.spending, 0) / rows.length;
  const best = rows.reduce((a, b) => (b.net > a.net ? b : a), rows[0]);
  const spent = spendingByCategory(state, ym);
  const topCats = Object.entries(spent)
    .map(([cat, value]) => ({ label: categoryOf(cat).label, value, color: categoryOf(cat).color }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);
  const biggest = topCats[0];

  return `
  <section class="page-head">
    <h1>Reports</h1>
    <p>Month by month, how the household is doing — and where the money actually goes. Export the month as a CSV for your own records.</p>
    <div class="month-row">${monthPicker(state)}</div>
  </section>

  <section class="grid-3" aria-label="Averages">
    <div class="card stat"><div class="label">Average income</div><div class="value income">${money(avgIncome)}</div><div class="sub">Per month, over ${rows.length} months</div></div>
    <div class="card stat"><div class="label">Average spending</div><div class="value expense">${money(avgSpend)}</div><div class="sub">Per month, over ${rows.length} months</div></div>
    <div class="card stat"><div class="label">Best month</div><div class="value saved">${esc(monthLabel(best.m))}</div><div class="sub">${money(best.net)} left over</div></div>
  </section>

  <section class="card">
    <h2>Month by month</h2>
    <div class="table-scroll"><table>
      <thead><tr><th>Month</th><th class="amount">Income</th><th class="amount">Spending</th><th class="amount">Left over</th></tr></thead>
      <tbody>${rows.map(r => `<tr>
        <td>${esc(monthLabel(r.m))}</td>
        <td class="amount pos">${money(r.income)}</td>
        <td class="amount neg">${money(r.spending)}</td>
        <td class="amount ${r.net >= 0 ? 'pos' : 'neg'}">${money(r.net)}</td>
      </tr>`).join('')}</tbody>
    </table></div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h2>Top spending — ${esc(monthLabel(ym))}</h2>
      <p class="hint">The five categories that took the most this month.</p>
      ${topCats.map(c => `
        <div class="budget-row">
          <div class="budget-top"><span class="budget-name">${esc(c.label)}</span>
            <span class="budget-nums"><b>${money(c.value)}</b> · ${totalSpent ? Math.round((c.value / totalSpent) * 100) : 0}% of spending</span></div>
          <div class="bar"><span style="width:${totalSpent ? Math.min(100, (c.value / totalSpent) * 100) : 0}%;background:${c.color}"></span></div>
        </div>`).join('')}
    </div>
    <div class="card">
      <h2>What the numbers say</h2>
      <p class="hint">Plain-language takeaways for ${esc(monthLabel(ym))}.</p>
      <dl class="kv">
        <dt>Biggest cost</dt><dd>${biggest ? esc(biggest.label) + ' at ' + money(biggest.value) : 'Nothing spent yet'} — ${biggest && biggest.label === 'Housing' ? 'rent is fixed, so the real lever is the next category down.' : 'worth a look if it keeps growing.'}</dd>
        <dt>Savings rate</dt><dd>${(() => { const t = monthTotals(state, ym); return t.income ? Math.round((t.net / t.income) * 100) + '% of income stayed in the household.' : 'No income recorded yet.'; })()}</dd>
        <dt>Groceries trend</dt><dd>${(() => { const g = months.map(m => spendingByCategory(state, m).groceries || 0); const first = g[0], last = g[g.length - 1]; return last > first ? 'Up from ' + money(first) + ' in ' + esc(monthLabel(months[0])) + ' to ' + money(last) + ' now — prices, not appetite, by the look of it.' : 'Steady or down versus ' + esc(monthLabel(months[0])) + ' — the weekly shop is under control.'; })()}</dd>
      </dl>
      <p style="margin-top:16px"><button class="btn" id="export-csv">Download ${esc(monthLabel(ym))} as CSV</button></p>
      <p class="hint">The CSV opens in any spreadsheet app, with one row per transaction.</p>
    </div>
  </section>`;
}

// Draw the charts for the view that is currently on screen.
export function drawChartsFor(state, route) {
  if (route === '' || route === '/') {
    const cash = document.getElementById('cashflow-chart');
    const donut = document.getElementById('donut-chart');
    if (cash) {
      const months = monthsIn(state).map(m => {
        const t = monthTotals(state, m);
        return { label: monthLabel(m).split(' ')[0].slice(0, 3), income: Math.round(t.income), spending: Math.round(t.spending) };
      });
      drawCashFlow(cash, months);
    }
    if (donut) {
      const spent = spendingByCategory(state, state.month);
      const slices = Object.entries(spent)
        .map(([cat, value]) => ({ label: categoryOf(cat).label, value, color: categoryOf(cat).color }))
        .sort((a, b) => b.value - a.value);
      drawDonut(donut, slices);
    }
  }
}
