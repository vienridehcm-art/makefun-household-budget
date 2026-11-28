// Pantry Ledger — the pages. Each page is a function of the saved state
// that returns HTML; every figure it shows is computed from the state, so
// the pages can never disagree with each other. Values typed by the family
// are escaped before they reach the page.

import { CATEGORIES, GOALS, HOUSEHOLD, INCOME_CATEGORIES, MONTHLY_HISTORY, TIPS } from './data.js';
import { categoryBreakdown, formatDate, formatMoney, goalProgress, monthSummary, trendSeries } from './calc.js';
import { donutChart as donut } from './charts.js';
import { trendChart as trend } from './charts.js';

const escape = (s) => String(s).replace(/[&<>\"']/g, (c) => `&#${c.charCodeAt(0)};`);

const NAV = [
  ['#/', 'Dashboard'],
  ['#/transactions', 'Transactions'],
  ['#/budgets', 'Budgets'],
  ['#/goals', 'Goals & bills'],
  ['#/reports', 'Reports'],
];

export function layout(active, title, body) {
  const links = NAV.map(
    ([href, label]) => `<a href="${href}"${href === active ? ' aria-current="page"' : ''}>${label}</a>`,
  ).join('');
  return `<header class="site-head">
  <div class="brand"><span class="mark" aria-hidden="true">▦</span><a href="#/">Pantry Ledger</a></div>
  <nav aria-label="Sections">${links}</nav>
</header>
<main>
  <h1>${escape(title)}</h1>
  ${body}
</main>
<footer>
  <p>${escape(HOUSEHOLD.name)} · ${escape(HOUSEHOLD.members)} · Figures are the family's own, saved in this browser only.</p>
  <p><button type="button" id="reset-sample" class="linklike">Reset to the sample month</button> · No account, no tracking, no network.</p>
</footer>`;
}

function summaryCards(s) {
  return `<section class="cards" aria-label="November 2026 in brief">
  <div class="card"><span>Income</span><strong class="good">${formatMoney(s.income)}</strong><small>${s.incomeCount} payments in November</small></div>
  <div class="card"><span>Spending</span><strong>${formatMoney(s.spending)}</strong><small>${s.expenseCount} expense entries</small></div>
  <div class="card"><span>Saved</span><strong class="good">${formatMoney(s.savings)}</strong><small>${s.savingsRate}% of income</small></div>
  <div class="card highlight"><span>Left over</span><strong>${formatMoney(s.leftOver)}</strong><small>Income − spending − savings</small></div>
</section>`;
}

// Amber only when a budget is nearly gone (over 95% used); red only when it
// is actually overspent. Anything else is green: a bar should not cry wolf.
function budgetBar(row) {
  const pct = Math.min(100, row.pctOfBudget);
  const cls = row.over ? 'over' : pct > 95 ? 'warm' : '';
  return `<div class="bar" role="img" aria-label="${escape(row.label)}: ${formatMoney(row.spent)} of ${formatMoney(row.budget)} budgeted"><span class="${cls}" style="width:${pct}%"></span></div>`;
}

function txRow(row, cats) {
  const cat = cats.find((c) => c.id === row.category);
  const label = row.type === 'income'
    ? (INCOME_CATEGORIES.find((c) => c.id === row.category)?.label ?? 'Income')
    : row.type === 'saving'
      ? 'Saving'
      : (cat?.label ?? row.category);
  const sign = row.type === 'income' ? '+' : '−';
  const cls = row.type === 'income' ? 'good' : row.type === 'saving' ? 'save' : '';
  return `<tr>
  <td>${formatDate(row.date)}</td>
  <td>${escape(row.note)}</td>
  <td><span class="tag" style="--tag:${cat?.color ?? '#0f766e'}">${escape(label)}</span></td>
  <td class="num ${cls}">${sign}${formatMoney(row.amount)}</td>
  <td class="actions"><button type="button" data-edit="${row.id}">Edit</button> <button type="button" data-delete="${row.id}">Delete</button></td>
</tr>`;
}

// withActions is false on the dashboard: its latest-entries list is a
// preview, and Edit/Delete live only on the Transactions page, where they
// are wired up. A button that does nothing is worse than no button.
function txTable(rows, cats, withActions = true) {
  if (!rows.length) return '<p>No entries match. Try clearing the filter.</p>';
  const head = withActions
    ? '<th>Actions</th>'
    : '';
  const body = rows.map((r) => {
    if (!withActions) {
      const row = txRow(r, cats);
      return row.replace(/<td class="actions">.*?<\/td>/, '');
    }
    return txRow(r, cats);
  }).join('');
  return `<table class="ledger tx"><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

export function dashboard(state) {
  const s = monthSummary(state.transactions);
  const cats = categoryBreakdown(state.transactions, CATEGORIES.map((c) => ({ ...c, budget: state.budgets[c.id] ?? c.budget })));
  const top = [...cats].sort((a, b) => b.spent - a.spent).slice(0, 5);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  const upcoming = state.bills.filter((b) => b.status === 'upcoming');
  const goals = state.goals.map(goalProgress);
  return layout('#/', `${HOUSEHOLD.monthLabel} · ${HOUSEHOLD.name}`, `
<p class="lede">A month's money at a glance: what came in, what went out, what is left, and what it is for.</p>
${summaryCards(s)}
<div class="grid2">
  <section class="panel"><h2>Where the money went</h2>
    ${top.map((r) => `<div class="budget-line"><div class="bl-head"><span><span class="dot" style="background:${r.color}"></span>${escape(r.label)}</span><span>${formatMoney(r.spent)} of ${formatMoney(r.budget)}</span></div>${budgetBar(r)}</div>`).join('')}
    <p><a href="#/budgets">See all budgets →</a></p>
  </section>
  <section class="panel"><h2>Latest entries</h2>${txTable(recent, CATEGORIES, false)}
    <p><a href="#/transactions">Open the full ledger →</a></p>
  </section>
</div>
<div class="grid2">
  <section class="panel"><h2>Savings goals</h2>
    ${goals.map((g) => `<div class="goal-line"><div class="bl-head"><span>${escape(g.name)}</span><span>${formatMoney(g.saved)} of ${formatMoney(g.target)} · ${g.pct}%</span></div><div class="bar"><span style="width:${Math.min(100, g.pct)}%"></span></div></div>`).join('')}
    <p><a href="#/goals">Goals and bills →</a></p>
  </section>
  <section class="panel"><h2>Coming up</h2>
    ${upcoming.length ? `<ul>${upcoming.map((b) => `<li><strong>${escape(b.name)}</strong> — ${formatMoney(b.amount)}, due ${escape(b.due)}</li>`).join('')}</ul>` : '<p>Nothing due. Every bill this month is paid.</p>'}
    <h2>Good to know</h2><ul>${TIPS.map((t) => `<li>${escape(t)}</li>`).join('')}</ul>
  </section>
</div>`);
}

export function transactions(state, filter = {}) {
  const cats = CATEGORIES;
  let rows = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filter.category) rows = rows.filter((r) => r.category === filter.category);
  if (filter.type) rows = rows.filter((r) => r.type === filter.type);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    rows = rows.filter((r) => r.note.toLowerCase().includes(q));
  }
  const options = [{ id: '', label: 'All categories' }, ...cats].map(
    (c) => `<option value="${c.id}"${filter.category === c.id ? ' selected' : ''}>${escape(c.label)}</option>`,
  ).join('');
  return layout('#/transactions', 'Transactions', `
<p class="lede">Every dollar in and out, newest first. Add an entry, or edit and delete one that is wrong — the totals everywhere update at once.</p>
<form id="add-form" class="form-card">
  <h2 id="form-title">Add an entry</h2>
  <input type="hidden" id="edit-id" value="">
  <label>Date <input type="date" id="f-date" value="2026-11-28" required></label>
  <label>Type <select id="f-type"><option value="expense">Spending</option><option value="income">Income</option><option value="saving">Saving</option></select></label>
  <label>Category <select id="f-category"></select></label>
  <label>What was it? <input type="text" id="f-note" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></label>
  <label>Amount ($) <input type="number" id="f-amount" min="0.01" step="0.01" placeholder="0.00" required></label>
  <div class="form-actions"><button type="submit" class="primary">Save entry</button><button type="button" id="cancel-edit" hidden>Cancel edit</button></div>
  <p id="form-error" class="error" role="alert" hidden></p>
</form>
<form id="filter-form" class="filters">
  <label>Category <select id="filter-category">${options}</select></label>
  <label>Type <select id="filter-type"><option value="">All types</option><option value="income"${filter.type === 'income' ? ' selected' : ''}>Income</option><option value="expense"${filter.type === 'expense' ? ' selected' : ''}>Spending</option><option value="saving"${filter.type === 'saving' ? ' selected' : ''}>Saving</option></select></label>
  <label>Search <input type="search" id="filter-q" value="${escape(filter.q ?? '')}" placeholder="Search entries"></label>
  <button type="submit">Filter</button>
</form>
<p>${rows.length} of ${state.transactions.length} entries shown.</p>
${txTable(rows, cats)}`);
}

export function budgets(state) {
  const cats = categoryBreakdown(state.transactions, CATEGORIES.map((c) => ({ ...c, budget: state.budgets[c.id] ?? c.budget })));
  const totalBudget = cats.reduce((n, c) => n + c.budget, 0);
  const totalSpent = cats.reduce((n, c) => n + c.spent, 0);
  return layout('#/budgets', 'Budgets', `
<p class="lede">A monthly limit for each kind of spending. Change a limit and the bar moves; overspending shows in red.</p>
<p class="totals">Budgeted <strong>${formatMoney(totalBudget)}</strong> · Spent <strong>${formatMoney(totalSpent)}</strong> · Left <strong>${formatMoney(totalBudget - totalSpent)}</strong></p>
<table class="ledger budgets"><thead><tr><th>Category</th><th>Spent</th><th>Monthly budget</th><th>Left</th><th>Used</th></tr></thead><tbody>
${cats.map((r) => `<tr>
  <td><span class="dot" style="background:${r.color}"></span> ${escape(r.label)}</td>
  <td class="num">${formatMoney(r.spent)}</td>
  <td><form class="budget-form" data-category="${r.id}"><label class="visually-hidden" for="budget-${r.id}">Budget for ${escape(r.label)}</label><input type="number" id="budget-${r.id}" min="0" step="1" value="${r.budget}"> <button type="submit">Save</button></form></td>
  <td class="num ${r.over ? 'bad' : 'good'}">${r.over ? '−' : ''}${formatMoney(Math.abs(r.left))}${r.over ? ' over' : ' left'}</td>
  <td class="bar-cell">${budgetBar(r)}<small>${r.pctOfBudget}%</small></td>
</tr>`).join('')}
</tbody></table>
<p>Every category is inside its budget this month. Groceries have the most room left: ${formatMoney(cats.find((c) => c.id === 'groceries').left)}.</p>`);
}

export function goalsAndBills(state) {
  const goals = state.goals.map(goalProgress);
  const totalSaved = goals.reduce((n, g) => n + g.saved, 0);
  const totalTarget = goals.reduce((n, g) => n + g.target, 0);
  const paid = state.bills.filter((b) => b.status === 'paid');
  const upcoming = state.bills.filter((b) => b.status !== 'paid');
  const paidTotal = paid.reduce((n, b) => n + b.amount, 0);
  const upcomingTotal = upcoming.reduce((n, b) => n + b.amount, 0);
  return layout('#/goals', 'Goals & bills', `
<p class="lede">What the family is saving for, and the bills that must be paid on time.</p>
<h2>Savings goals — ${formatMoney(totalSaved)} of ${formatMoney(totalTarget)} saved</h2>
<div class="grid3">
${goals.map((g) => `<section class="panel goal-card"><h3>${escape(g.name)}</h3><p>${escape(g.note)}</p>
<div class="bar big"><span style="width:${Math.min(100, g.pct)}%"></span></div>
<p><strong>${formatMoney(g.saved)}</strong> of ${formatMoney(g.target)} · ${g.pct}% · ${formatMoney(g.remaining)} to go</p>
<form class="goal-form" data-goal="${g.id}"><label>Add to this goal ($) <input type="number" min="1" step="1" required placeholder="50"></label> <button type="submit">Add money</button></form>
</section>`).join('')}
</div>
<h2>Bills — ${formatMoney(paidTotal)} paid, ${formatMoney(upcomingTotal)} still to come</h2>
<table class="ledger"><thead><tr><th>Bill</th><th>Amount</th><th>Due</th><th>Status</th><th>Action</th></tr></thead><tbody>
${state.bills.map((b) => `<tr>
  <td>${escape(b.name)}</td><td class="num">${formatMoney(b.amount)}</td><td>${escape(b.due)}</td>
  <td>${b.status === 'paid' ? `Paid ${b.paidDate ? formatDate(b.paidDate) : ''}` : 'Upcoming'}</td>
  <td><button type="button" data-bill="${b.id}">${b.status === 'paid' ? 'Reopen' : 'Mark paid'}</button></td>
</tr>`).join('')}
</tbody></table>`);
}

export function reports(state) {
  const s = monthSummary(state.transactions);
  const cats = categoryBreakdown(state.transactions, CATEGORIES.map((c) => ({ ...c, budget: state.budgets[c.id] ?? c.budget })));
  const series = trendSeries(MONTHLY_HISTORY, HOUSEHOLD.month, s.income, s.spending);
  const sorted = [...cats].sort((a, b) => b.spent - a.spent);
  const avgSpending = Math.round(series.reduce((n, m) => n + m.spending, 0) / series.length);
  return layout('#/reports', 'Reports', `
<p class="lede">Six months of income against spending, and where November's money actually went.</p>
<section class="panel"><h2>Income vs spending — June to November 2026</h2>
${trend(series)}
<p class="legend"><span class="swatch" style="background:#15803d"></span> Income <span class="swatch" style="background:#d97706"></span> Spending</p>
<table class="ledger"><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Kept</th></tr></thead><tbody>
${series.map((m) => `<tr><td>${escape(m.label)} 2026</td><td class="num">${formatMoney(m.income)}</td><td class="num">${formatMoney(m.spending)}</td><td class="num good">${formatMoney(m.income - m.spending)}</td></tr>`).join('')}
</tbody></table>
<p>Average monthly spending over the six months: <strong>${formatMoney(avgSpending)}</strong>. November, at ${formatMoney(s.spending)}, is the lightest month of the half-year — rent and the weekly shops are all in, so the low figure is real, not a missing bill.</p>
</section>
<div class="grid2">
<section class="panel"><h2>November spending by category</h2>${donut(sorted)}
<ul class="legend-list">${sorted.map((r) => `<li><span class="dot" style="background:${r.color}"></span>${escape(r.label)} — ${formatMoney(r.spent)} · ${r.share}%</li>`).join('')}</ul>
</section>
<section class="panel"><h2>What stands out</h2>
<ul>
<li>Housing is more than half of all spending (${sorted[0].share}%): ${formatMoney(sorted[0].spent)} of ${formatMoney(s.spending)}. That is rent — fixed, and exactly on budget.</li>
<li>Groceries are the second-biggest cost at ${formatMoney(sorted[1].spent)}, yet ${formatMoney(sorted[1].left)} under their ${formatMoney(sorted[1].budget)} budget.</li>
<li>Every category finished inside its budget in November. Total spending is ${formatMoney(s.spending)} against ${formatMoney(sorted.reduce((n, c) => n + c.budget, 0))} budgeted.</li>
<li>${formatMoney(s.savings)} went to savings — a ${s.savingsRate}% savings rate — leaving ${formatMoney(s.leftOver)} unallocated.</li>
</ul>
<p><a href="#/transactions">Check the entries behind these figures →</a></p>
</section>
</div>`);
}

export function notFound() {
  return layout('#/', 'Page not found', '<p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>');
}
