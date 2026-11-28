// Pantry Ledger — checks for the arithmetic and the pages.
//
// Run:  node tests/test-calc.mjs        (from the entry's root)
// Every expected figure below was worked out by hand from app/data.js
// (see the header of data.js), and the test recomputes the sums a second
// way, in whole cents, so a float slip in calc.js cannot hide behind the
// same code it is meant to check.

import { BILLS, CATEGORIES, GOALS, MONTHLY_HISTORY, TRANSACTIONS } from '../app/data.js';
import { categoryBreakdown, goalProgress, monthSummary, trendSeries } from '../app/calc.js';
import { dashboard, reports } from '../app/views.js';

let failures = 0;
function check(name, actual, expected) {
  const ok = Object.is(actual, expected);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}: got ${actual}, expected ${expected}`);
  if (!ok) failures += 1;
}

// Independent recomputation in whole cents.
function cents(rows, type) {
  let total = 0;
  for (const row of rows) if (row.type === type) total += Math.round(row.amount * 100);
  return total / 100;
}
function centsCat(rows, id) {
  let total = 0;
  for (const row of rows) {
    if (row.type === 'expense' && row.category === id) total += Math.round(row.amount * 100);
  }
  return total / 100;
}

const s = monthSummary(TRANSACTIONS);
check('rows in the ledger', TRANSACTIONS.length, 32);
check('income rows', TRANSACTIONS.filter((r) => r.type === 'income').length, 3);
check('expense rows', TRANSACTIONS.filter((r) => r.type === 'expense').length, 26);
check('saving rows', TRANSACTIONS.filter((r) => r.type === 'saving').length, 3);
check('income total', s.income, 9370);
check('income total (cents)', cents(TRANSACTIONS, 'income'), 9370);
check('spending total', s.spending, 3551.94);
check('spending total (cents)', cents(TRANSACTIONS, 'expense'), 3551.94);
check('savings total', s.savings, 1250);
check('savings total (cents)', cents(TRANSACTIONS, 'saving'), 1250);
check('left over', s.leftOver, 4568.06);
check('savings rate %', s.savingsRate, 13.34);

const cats = categoryBreakdown(TRANSACTIONS, CATEGORIES);
const byId = Object.fromEntries(cats.map((c) => [c.id, c]));
check('housing spent', byId.housing.spent, 1850);
check('groceries spent', byId.groceries.spent, 618.1);
check('groceries spent (cents)', centsCat(TRANSACTIONS, 'groceries'), 618.1);
check('transport spent', byId.transport.spent, 215.8);
check('utilities spent', byId.utilities.spent, 297.75);
check('dining spent', byId.dining.spent, 108.2);
check('health spent', byId.health.spent, 109.6);
check('kids spent', byId.kids.spent, 197);
check('entertainment spent', byId.entertainment.spent, 81.49);
check('clothing spent', byId.clothing.spent, 74);
check('category spend adds to total', Math.round(cats.reduce((n, c) => n + c.spent, 0) * 100) / 100, 3551.94);
check('total budget', cats.reduce((n, c) => n + c.budget, 0), 3910);
check('budget left overall', Math.round(cats.reduce((n, c) => n + c.left, 0) * 100) / 100, 358.06);
check('groceries left', byId.groceries.left, 101.9);
check('housing exactly on budget', byId.housing.left, 0);
check('no category over budget', cats.filter((c) => c.over).length, 0);
check('housing share of spending %', byId.housing.share, 52.08);

const goals = GOALS.map(goalProgress);
check('emergency fund %', goals[0].pct, 72.5);
check('emergency fund remaining', goals[0].remaining, 1650);
check('holiday fund %', goals[1].pct, 47.92);
check('bikes fund %', goals[2].pct, 59.62);
check('total saved in goals', goals.reduce((n, g) => n + g.saved, 0), 5810);

const series = trendSeries(MONTHLY_HISTORY, '2026-11', s.income, s.spending);
check('trend has 6 months', series.length, 6);
check('trend November income', series[5].income, 9370);
check('trend November spending', series[5].spending, 3551.94);
check('trend November kept', Math.round((series[5].income - series[5].spending) * 100) / 100, 5818.06);

const paidTotal = Math.round(BILLS.filter((b) => b.status === 'paid').reduce((n, b) => n + b.amount, 0) * 100) / 100;
check('bills paid total', paidTotal, 2347.74);
check('bills upcoming total', BILLS.filter((b) => b.status !== 'paid').reduce((n, b) => n + b.amount, 0), 94);
check('bills count', BILLS.length, 9);

// The pages must show the same figures the arithmetic produced.
const dash = dashboard({ transactions: TRANSACTIONS, budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])), goals: GOALS, bills: BILLS });
for (const needle of ['$9,370.00', '$3,551.94', '$1,250.00', '$4,568.06', 'November 2026', 'GreenMart weekly shop', 'Emergency fund']) {
  const ok = dash.includes(needle);
  console.log(`${ok ? 'PASS' : 'FAIL'}  dashboard shows ${JSON.stringify(needle)}`);
  if (!ok) failures += 1;
}
const rep = reports({ transactions: TRANSACTIONS, budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])), goals: GOALS, bills: BILLS });
for (const needle of ['June to November 2026', '$5,130.00', 'Housing is more than half']) {
  const ok = rep.includes(needle);
  console.log(`${ok ? 'PASS' : 'FAIL'}  reports shows ${JSON.stringify(needle)}`);
  if (!ok) failures += 1;
}

if (failures) {
  console.log(`\n${failures} check(s) FAILED`);
  process.exit(1);
}
console.log('\nAll checks passed.');
