# makefun-household-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/vienridehcm-art/makefun-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/vienridehcm-art/makefun-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Pantry Ledger — a working household budget site for one household, running offline in a web browser on desktop and phone, from its own static files.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=vckb6aay&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>

# Pantry Ledger — a household budget site

A working budget site for one household, the Alvarez family (Maya & Tom,
with Sofia, 9, and Leo, 6), for November 2026. Everything it shows is
computed from one ledger of 32 entries, so the pages can never disagree
with each other. No account, no tracking, no network: the figures live in
the browser (localStorage) and the site is plain static files.

## The month, in brief

- Income **$9,370.00** — two salaries ($4,850 + $3,900) and $620 freelance
- Spending **$3,551.94** — 26 expense entries across 9 categories
- Saved **$1,250.00** — a 13.34% savings rate
- Left over **$4,568.06** — income − spending − savings
- Budgets total $3,910.00; $358.06 of it unspent; no category overspent

## Pages (all reached from the top navigation)

- **Dashboard** — the month at a glance: income, spending, saved, left
  over; the five biggest categories against their budgets; the latest
  entries; savings goals; the next bill; plain-language tips computed
  from the real figures.
- **Transactions** — the full ledger, newest first. Add an entry, edit
  one, delete one; filter by category or type; search by description.
  The totals everywhere update at once.
- **Budgets** — a monthly limit per category, each editable, with a
  progress bar and what is left. Overspending shows in red.
- **Goals & bills** — three savings goals with progress and an
  add-money control each; nine recurring bills with paid/upcoming
  status and a mark-paid/reopen control.
- **Reports** — income vs spending for June–November 2026 (November is
  computed live from the ledger, the earlier months are stored
  summaries) and a spending-by-category donut with shares.

## How to run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

Open it in a desktop browser or on a phone. "Reset to the sample month"
in the footer restores the original figures.

## How it is built

- `app/index.html` — the shell; `app/style.css` — the whole look
  (system fonts only, warm paper with deep green and amber)
- `app/data.js` — the household's figures: categories, budgets, the 32
  transactions, six-month history, goals, bills, tips
- `app/calc.js` — the arithmetic alone, so it can be checked on its own
- `app/store.js` — saved state: localStorage, add/edit/delete, budgets,
  goals, bills, reset
- `app/charts.js` — the trend bars and the donut, drawn as plain SVG
- `app/views.js` — the five pages; `app/main.js` — hash routes and wiring
- `main.ts` — the entry program: copies `app/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's vendored library
- `vendor/makefun-frontend.ts` — the kit's copy, unchanged

## Checks run

- `node tests/test-calc.mjs` — **all checks passed**: every total above
  recomputed by hand and a second time in whole cents (income $9,370.00;
  spending $3,551.94; savings $1,250.00; left over $4,568.06; groceries
  $618.10 of $720; housing exactly on budget; bills paid $2,347.74,
  upcoming $94.00; goals 72.5% / 47.92% / 59.62%).
- `node shot/interact.mjs` — **all interaction checks passed** in headless
  Chrome: add an entry (+$10 groceries → spending $3,561.94), edit it to
  $20 ($3,571.94), delete it (back to $3,551.94), raise the groceries
  budget to $800 ($181.90 left), add $50 to the emergency fund
  ($4,400.00), mark the home-insurance bill paid and reopen it, reload
  (the $800 budget persists), reset to the sample month. Zero page
  errors.
- Screenshots are real renders of the site's own code in headless Chrome
  (Puppeteer over the sandbox pipe), one per page plus a 390×844 phone
  view of Budgets. No console errors on any page.
- First load is the shell, one stylesheet and the modules — no framework,
  no fonts, no images, no network requests at all.
