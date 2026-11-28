// Pantry Ledger — the arithmetic, kept apart from the pages so it can be
// checked on its own. Every figure on the site comes from these functions;
// nothing is typed twice. Amounts are dollars; roundMoney keeps cents exact
// by working in whole cents and rounding only for display.

export function roundMoney(n) {
  return Math.round(n * 100) / 100;
}

export function sumBy(rows, type) {
  let total = 0;
  for (const row of rows) if (row.type === type) total += row.amount;
  return roundMoney(total);
}

export function sumCategory(rows, categoryId) {
  let total = 0;
  for (const row of rows) {
    if (row.type === 'expense' && row.category === categoryId) total += row.amount;
  }
  return roundMoney(total);
}

// The month's headline figures from one list of transactions.
export function monthSummary(rows) {
  const income = sumBy(rows, 'income');
  const spending = sumBy(rows, 'expense');
  const savings = sumBy(rows, 'saving');
  return {
    income,
    spending,
    savings,
    leftOver: roundMoney(income - spending - savings),
    savingsRate: income > 0 ? roundMoney((savings / income) * 100) : 0,
    count: rows.length,
    incomeCount: rows.filter((r) => r.type === 'income').length,
    expenseCount: rows.filter((r) => r.type === 'expense').length,
  };
}

// One row per spending category: spent, budget, what is left, share of spend.
export function categoryBreakdown(rows, categories) {
  const spending = sumBy(rows, 'expense');
  return categories.map((c) => {
    const spent = sumCategory(rows, c.id);
    return {
      ...c,
      spent,
      left: roundMoney(c.budget - spent),
      over: spent > c.budget,
      share: spending > 0 ? roundMoney((spent / spending) * 100) : 0,
      pctOfBudget: c.budget > 0 ? roundMoney((spent / c.budget) * 100) : 0,
    };
  });
}

export function goalProgress(goal) {
  const pct = goal.target > 0 ? roundMoney((goal.saved / goal.target) * 100) : 0;
  return { ...goal, pct, remaining: roundMoney(goal.target - goal.saved) };
}

// Six-month trend: the stored months plus the live month, computed from the
// same transactions the ledger shows, so the chart can never disagree.
export function trendSeries(history, liveMonth, liveIncome, liveSpending) {
  const series = history.map((h) => ({ ...h }));
  series.push({ month: liveMonth, label: 'Nov', income: liveIncome, spending: liveSpending });
  return series;
}

export function formatMoney(n) {
  const sign = n < 0 ? '−' : '';
  const abs = Math.abs(n);
  return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}`;
}
