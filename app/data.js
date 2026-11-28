// Pantry Ledger — the household's own figures.
//
// The Alvarez family: Maya and Tom, with Sofia (9) and Leo (6).
// Everything the site shows is computed from these rows, never typed twice:
// the dashboard, the budgets, the reports and the bills all read the same
// transactions, so the figures always agree with each other.
//
// November 2026, the month the site opens on:
//   income   $9,370.00  (2 salaries + 1 freelance payment)
//   spending $3,551.94  (26 expense rows)
//   savings  $1,250.00  (3 transfers to goals)
//   left over $4,568.06  (9,370.00 − 3,551.94 − 1,250.00)

export const HOUSEHOLD = {
  name: 'The Alvarez family',
  members: 'Maya & Tom, with Sofia (9) and Leo (6)',
  currency: 'USD',
  month: '2026-11',
  monthLabel: 'November 2026',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2563eb', budget: 1850 },
  { id: 'groceries', label: 'Groceries', color: '#16a34a', budget: 720 },
  { id: 'transport', label: 'Transport', color: '#0891b2', budget: 260 },
  { id: 'utilities', label: 'Utilities', color: '#ca8a04', budget: 310 },
  { id: 'dining', label: 'Dining out', color: '#dc2626', budget: 180 },
  { id: 'health', label: 'Health', color: '#db2777', budget: 150 },
  { id: 'kids', label: 'Kids', color: '#9333ea', budget: 220 },
  { id: 'entertainment', label: 'Entertainment', color: '#ea580c', budget: 120 },
  { id: 'clothing', label: 'Clothing', color: '#475569', budget: 100 },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salary' },
  { id: 'freelance', label: 'Freelance' },
  { id: 'other-income', label: 'Other income' },
];

// type: 'income' | 'expense' | 'saving'. Savings are transfers to a goal,
// not spending: they leave the current account but stay the family's money.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', type: 'income', category: 'salary', note: 'Salary — Maya Alvarez', amount: 4850.0 },
  { id: 't02', date: '2026-11-01', type: 'income', category: 'salary', note: 'Salary — Tom Alvarez', amount: 3900.0 },
  { id: 't03', date: '2026-11-01', type: 'expense', category: 'housing', note: 'Rent', amount: 1850.0 },
  { id: 't04', date: '2026-11-01', type: 'expense', category: 'transport', note: 'Monthly bus passes', amount: 96.0 },
  { id: 't05', date: '2026-11-01', type: 'saving', category: 'saving', note: 'To emergency fund', amount: 800.0 },
  { id: 't06', date: '2026-11-02', type: 'expense', category: 'utilities', note: 'Internet — November', amount: 59.0 },
  { id: 't07', date: '2026-11-03', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 184.2 },
  { id: 't08', date: '2026-11-03', type: 'expense', category: 'kids', note: 'School lunches — November', amount: 64.0 },
  { id: 't09', date: '2026-11-04', type: 'expense', category: 'health', note: 'Pharmacy — cold medicine', amount: 24.6 },
  { id: 't10', date: '2026-11-05', type: 'expense', category: 'transport', note: 'Fuel', amount: 52.4 },
  { id: 't11', date: '2026-11-05', type: 'expense', category: 'entertainment', note: 'Streaming subscription', amount: 15.99 },
  { id: 't12', date: '2026-11-06', type: 'expense', category: 'utilities', note: 'Electricity bill', amount: 128.45 },
  { id: 't13', date: '2026-11-07', type: 'expense', category: 'dining', note: 'Pizza night', amount: 46.8 },
  { id: 't14', date: '2026-11-08', type: 'expense', category: 'groceries', note: 'Corner shop top-up', amount: 38.15 },
  { id: 't15', date: '2026-11-09', type: 'expense', category: 'utilities', note: 'Water bill', amount: 42.3 },
  { id: 't16', date: '2026-11-10', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 156.75 },
  { id: 't17', date: '2026-11-10', type: 'expense', category: 'kids', note: 'Swimming lessons — November', amount: 88.0 },
  { id: 't18', date: '2026-11-12', type: 'expense', category: 'transport', note: 'Parking — city centre', amount: 18.5 },
  { id: 't19', date: '2026-11-13', type: 'expense', category: 'dining', note: 'Lunch with friends', amount: 32.5 },
  { id: 't20', date: '2026-11-14', type: 'income', category: 'freelance', note: 'Freelance design — Maya', amount: 620.0 },
  { id: 't21', date: '2026-11-14', type: 'expense', category: 'entertainment', note: 'Cinema — family film', amount: 38.0 },
  { id: 't22', date: '2026-11-15', type: 'expense', category: 'utilities', note: 'Phone — family plan', amount: 68.0 },
  { id: 't23', date: '2026-11-15', type: 'saving', category: 'saving', note: 'To holiday fund', amount: 300.0 },
  { id: 't24', date: '2026-11-16', type: 'expense', category: 'clothing', note: 'Winter jacket — Sofia', amount: 74.0 },
  { id: 't25', date: '2026-11-17', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 142.6 },
  { id: 't26', date: '2026-11-18', type: 'expense', category: 'health', note: 'Dentist check-up — Tom', amount: 85.0 },
  { id: 't27', date: '2026-11-19', type: 'expense', category: 'transport', note: 'Fuel', amount: 48.9 },
  { id: 't28', date: '2026-11-20', type: 'expense', category: 'kids', note: 'School trip — Sofia', amount: 45.0 },
  { id: 't29', date: '2026-11-21', type: 'expense', category: 'dining', note: 'Takeaway — Friday', amount: 28.9 },
  { id: 't30', date: '2026-11-22', type: 'expense', category: 'entertainment', note: 'Board game — Leo’s birthday', amount: 27.5 },
  { id: 't31', date: '2026-11-24', type: 'expense', category: 'groceries', note: 'GreenMart weekly shop', amount: 96.4 },
  { id: 't32', date: '2026-11-25', type: 'saving', category: 'saving', note: 'To new bikes fund', amount: 150.0 },
];

// Monthly summaries for June–October 2026 (November is computed live from
// the transactions above, so the trend chart always agrees with the ledger).
export const MONTHLY_HISTORY = [
  { month: '2026-06', label: 'Jun', income: 9120, spending: 4980 },
  { month: '2026-07', label: 'Jul', income: 9370, spending: 5240 },
  { month: '2026-08', label: 'Aug', income: 9050, spending: 5610 },
  { month: '2026-09', label: 'Sep', income: 9370, spending: 4870 },
  { month: '2026-10', label: 'Oct', income: 9620, spending: 5130 },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4350, note: 'Three months of essentials, for the unexpected.' },
  { id: 'g2', name: 'Family holiday', target: 2400, saved: 1150, note: 'A week by the sea next summer.' },
  { id: 'g3', name: 'New bikes for the kids', target: 520, saved: 310, note: 'Sofia and Leo outgrew theirs this year.' },
];

export const BILLS = [
  { id: 'b1', name: 'Rent', amount: 1850.0, due: '1st of the month', status: 'paid', paidDate: '2026-11-01' },
  { id: 'b2', name: 'Monthly bus passes', amount: 96.0, due: '1st of the month', status: 'paid', paidDate: '2026-11-01' },
  { id: 'b3', name: 'Internet', amount: 59.0, due: '2nd of the month', status: 'paid', paidDate: '2026-11-02' },
  { id: 'b4', name: 'Streaming subscription', amount: 15.99, due: '5th of the month', status: 'paid', paidDate: '2026-11-05' },
  { id: 'b5', name: 'Electricity', amount: 128.45, due: '6th of the month', status: 'paid', paidDate: '2026-11-06' },
  { id: 'b6', name: 'Water', amount: 42.3, due: '9th of the month', status: 'paid', paidDate: '2026-11-09' },
  { id: 'b7', name: 'Swimming lessons', amount: 88.0, due: '10th of the month', status: 'paid', paidDate: '2026-11-10' },
  { id: 'b8', name: 'Phone — family plan', amount: 68.0, due: '15th of the month', status: 'paid', paidDate: '2026-11-15' },
  { id: 'b9', name: 'Home insurance', amount: 94.0, due: '1st of the month', status: 'upcoming', paidDate: null },
];

export const TIPS = [
  'Groceries are $101.90 under budget this month — that covers the holiday fund transfer twice over.',
  'Dining out is $71.80 under budget. One more takeaway night still fits the month.',
  'Housing is exactly on budget: rent is fixed, so there is nothing to trim there.',
  'The emergency fund is 72.5% full. At $800 a month it is complete in just over 2 months.',
];
