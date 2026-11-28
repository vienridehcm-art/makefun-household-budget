// Pantry Ledger — the wiring: hash routes, and every control on the pages.
//
//   #/                Dashboard
//   #/transactions    the ledger: add, edit, delete, filter, search
//   #/budgets         monthly limits, editable
//   #/goals           savings goals and the bills
//   #/reports         six-month trend and the category breakdown
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, INCOME_CATEGORIES } from './data.js';
import { addToGoal, addTransaction, deleteTransaction, loadState, resetState, setBudget, toggleBill, updateTransaction } from './store.js';
import { budgets, dashboard, goalsAndBills, notFound, reports, transactions } from './views.js';

const app = document.getElementById('app');
let state = loadState();
let editingId = null;

function categoryOptions(type, selected) {
  if (type === 'income') {
    return INCOME_CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.label}</option>`).join('');
  }
  if (type === 'saving') return '<option value="saving">Saving transfer</option>';
  return CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.label}</option>`).join('');
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const filter = {};
  if (hash.startsWith('#/transactions')) {
    const params = new URLSearchParams(location.hash.split('?')[1] ?? '');
    if (params.get('category')) filter.category = params.get('category');
    if (params.get('type')) filter.type = params.get('type');
    if (params.get('q')) filter.q = params.get('q');
  }
  let html;
  let title;
  if (hash === '#/' || hash === '#') {
    html = dashboard(state);
    title = 'Pantry Ledger — Household budget';
  } else if (hash.startsWith('#/transactions')) {
    html = transactions(state, filter);
    title = 'Transactions | Pantry Ledger';
  } else if (hash.startsWith('#/budgets')) {
    html = budgets(state);
    title = 'Budgets | Pantry Ledger';
  } else if (hash.startsWith('#/goals')) {
    html = goalsAndBills(state);
    title = 'Goals & bills | Pantry Ledger';
  } else if (hash.startsWith('#/reports')) {
    html = reports(state);
    title = 'Reports | Pantry Ledger';
  } else {
    html = notFound();
    title = 'Not found | Pantry Ledger';
  }
  document.title = title;
  app.innerHTML = html;
  wirePage(hash);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function showError(message) {
  const el = document.getElementById('form-error');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
}

function wirePage(hash) {
  const reset = document.getElementById('reset-sample');
  if (reset) {
    reset.addEventListener('click', () => {
      if (window.confirm('Reset to the sample month? Your own entries will be replaced.')) {
        state = resetState();
        editingId = null;
        render();
      }
    });
  }
  if (!hash.startsWith('#/transactions') && !hash.startsWith('#/budgets') && !hash.startsWith('#/goals')) return;

  if (hash.startsWith('#/transactions')) {
    const typeSel = document.getElementById('f-type');
    const catSel = document.getElementById('f-category');
    const refreshCats = () => {
      catSel.innerHTML = categoryOptions(typeSel.value, '');
    };
    typeSel.addEventListener('change', refreshCats);
    refreshCats();

    const form = document.getElementById('add-form');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const row = {
        date: document.getElementById('f-date').value,
        type: typeSel.value,
        category: catSel.value,
        note: document.getElementById('f-note').value,
        amount: document.getElementById('f-amount').value,
      };
      const ok = editingId
        ? updateTransaction(state, editingId, row)
        : addTransaction(state, row);
      if (!ok) {
        showError('Check the entry: a date, a description and an amount above $0 are needed.');
        return;
      }
      editingId = null;
      render();
    });
    document.getElementById('cancel-edit').addEventListener('click', () => {
      editingId = null;
      render();
    });

    document.getElementById('filter-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const params = new URLSearchParams();
      const c = document.getElementById('filter-category').value;
      const t = document.getElementById('filter-type').value;
      const q = document.getElementById('filter-q').value.trim();
      if (c) params.set('category', c);
      if (t) params.set('type', t);
      if (q) params.set('q', q);
      const query = params.toString();
      location.hash = query ? `#/transactions?${query}` : '#/transactions';
      if (location.hash === '#/transactions') render();
    });

    app.querySelectorAll('[data-delete]').forEach((button) => {
      button.addEventListener('click', () => {
        if (window.confirm('Delete this entry?')) {
          deleteTransaction(state, button.dataset.delete);
          render();
        }
      });
    });
    app.querySelectorAll('[data-edit]').forEach((button) => {
      button.addEventListener('click', () => {
        const row = state.transactions.find((r) => r.id === button.dataset.edit);
        if (!row) return;
        editingId = row.id;
        document.getElementById('f-date').value = row.date;
        typeSel.value = row.type;
        refreshCats();
        catSel.value = row.category;
        document.getElementById('f-note').value = row.note;
        document.getElementById('f-amount').value = row.amount;
        document.getElementById('form-title').textContent = 'Edit entry';
        document.getElementById('cancel-edit').hidden = false;
        document.getElementById('add-form').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  if (hash.startsWith('#/budgets')) {
    app.querySelectorAll('.budget-form').forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = form.querySelector('input');
        setBudget(state, form.dataset.category, input.value);
        render();
      });
    });
  }

  if (hash.startsWith('#/goals')) {
    app.querySelectorAll('.goal-form').forEach((form) => {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = form.querySelector('input');
        if (!addToGoal(state, form.dataset.goal, input.value)) {
          window.alert('Enter an amount above $0.');
          return;
        }
        render();
      });
    });
    app.querySelectorAll('[data-bill]').forEach((button) => {
      button.addEventListener('click', () => {
        toggleBill(state, button.dataset.bill);
        render();
      });
    });
  }
}

window.addEventListener('hashchange', render);
render();
