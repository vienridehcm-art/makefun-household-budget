// Pantry Ledger — the household's saved state.
//
// The first visit loads the sample month from data.js. Every change the
// family makes — a new entry, an edited budget, a bill marked paid, money
// added to a goal — is saved in this browser (localStorage) and survives a
// reload. "Reset to the sample month" puts the original figures back.
// Nothing leaves the browser: there is no account and no server.

import { BILLS, CATEGORIES, GOALS, TRANSACTIONS } from './data.js';

const KEY = 'pantry-ledger-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function defaultState() {
  return {
    transactions: clone(TRANSACTIONS),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: clone(GOALS),
    bills: clone(BILLS),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved.transactions) || !saved.budgets) return defaultState();
    return saved;
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(KEY);
  return defaultState();
}

// --- Transactions ---------------------------------------------------------

export function nextId(state) {
  let n = 0;
  for (const row of state.transactions) {
    const m = /^t(\d+)$/.exec(row.id);
    if (m) n = Math.max(n, Number(m[1]));
  }
  return `t${String(n + 1).padStart(2, '0')}`;
}

export function addTransaction(state, row) {
  const amount = Number(row.amount);
  if (!row.date || !row.note.trim() || !(amount > 0)) return null;
  const entry = {
    id: nextId(state),
    date: row.date,
    type: row.type,
    category: row.category,
    note: row.note.trim(),
    amount: Math.round(amount * 100) / 100,
  };
  state.transactions.push(entry);
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  saveState(state);
  return entry;
}

export function updateTransaction(state, id, row) {
  const at = state.transactions.findIndex((r) => r.id === id);
  if (at === -1) return false;
  const amount = Number(row.amount);
  if (!row.date || !row.note.trim() || !(amount > 0)) return false;
  state.transactions[at] = {
    id,
    date: row.date,
    type: row.type,
    category: row.category,
    note: row.note.trim(),
    amount: Math.round(amount * 100) / 100,
  };
  state.transactions.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  saveState(state);
  return true;
}

export function deleteTransaction(state, id) {
  const at = state.transactions.findIndex((row) => row.id === id);
  if (at === -1) return false;
  state.transactions.splice(at, 1);
  saveState(state);
  return true;
}

// --- Budgets --------------------------------------------------------------

export function setBudget(state, categoryId, amount) {
  const value = Number(amount);
  if (!(value >= 0)) return false;
  state.budgets[categoryId] = Math.round(value * 100) / 100;
  saveState(state);
  return true;
}

// --- Goals ----------------------------------------------------------------

export function addToGoal(state, goalId, amount) {
  const value = Number(amount);
  if (!(value > 0)) return false;
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.round((goal.saved + value) * 100) / 100;
  saveState(state);
  return true;
}

// --- Bills ----------------------------------------------------------------

export function toggleBill(state, billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return false;
  bill.status = bill.status === 'paid' ? 'upcoming' : 'paid';
  bill.paidDate = bill.status === 'paid' ? '2026-11-28' : null;
  saveState(state);
  return true;
}
