// NestEgg seed data: a realistic example household, the Alvarez family.
// Four months (Aug–Nov 2026) of income and spending, category budgets and
// three savings goals. All amounts are dollars. This data only seeds a fresh
// browser; every change the user makes is saved to localStorage instead.

export const CATEGORIES = [
  { id: 'groceries',   label: 'Groceries',    color: '#2a7f6f', css: '' },
  { id: 'dining',      label: 'Dining out',   color: '#c77f0a', css: 'cat-dining' },
  { id: 'transport',   label: 'Transport',    color: '#3b6ea5', css: 'cat-transport' },
  { id: 'housing',     label: 'Housing',      color: '#6b4fa1', css: 'cat-housing' },
  { id: 'utilities',   label: 'Utilities',    color: '#c65a35', css: 'cat-utilities' },
  { id: 'fun',         label: 'Entertainment', color: '#b83a7a', css: 'cat-fun' },
  { id: 'health',      label: 'Health',       color: '#3d8a4f', css: 'cat-health' },
  { id: 'kids',        label: 'Kids & school', color: '#8a6d00', css: 'cat-kids' },
  { id: 'income',      label: 'Income',       color: '#2c5c1d', css: 'cat-income' },
];

export const DEFAULT_BUDGETS = {
  groceries: 650, dining: 180, transport: 240, housing: 1850,
  utilities: 260, fun: 120, health: 150, kids: 200,
};

// Monthly income, in dollars, for the months that carry transactions.
export const SEED_MONTHS = ['2026-08', '2026-09', '2026-10', '2026-11'];

// [date, description, category, amount] — positive amounts are spending,
// income rows carry a negative amount and are shown as money in.
const RAW = [
  // ---- August 2026 ----
  ['2026-08-01', 'Paycheck — Mara (teacher)', 'income', -3150.00],
  ['2026-08-01', 'Paycheck — Luis (electrician)', 'income', -2680.00],
  ['2026-08-01', 'Rent — Maple Court Apt 4B', 'housing', 1850.00],
  ['2026-08-03', 'Weekly shop — GreenMart', 'groceries', 148.20],
  ['2026-08-05', 'Electric bill — City Power', 'utilities', 132.40],
  ['2026-08-06', 'Gas — Shell, 11.2 gal', 'transport', 41.60],
  ['2026-08-08', 'Pizza night — Tony’s', 'dining', 34.50],
  ['2026-08-10', 'Weekly shop — GreenMart', 'groceries', 162.75],
  ['2026-08-12', 'Kids’ school supplies', 'kids', 86.30],
  ['2026-08-14', 'Cinema — family movie night', 'fun', 42.00],
  ['2026-08-15', 'Paycheck — Mara (teacher)', 'income', -3150.00],
  ['2026-08-17', 'Weekly shop — GreenMart', 'groceries', 139.90],
  ['2026-08-18', 'Bus passes — two kids', 'transport', 56.00],
  ['2026-08-20', 'Internet + phone', 'utilities', 118.00],
  ['2026-08-22', 'Dentist check-up — Sofia', 'health', 65.00],
  ['2026-08-24', 'Weekly shop — GreenMart', 'groceries', 171.40],
  ['2026-08-26', 'Takeaway — Thai Garden', 'dining', 46.80],
  ['2026-08-29', 'Gas — Shell, 10.4 gal', 'transport', 38.90],
  ['2026-08-31', 'Birthday gift — Grandma Rosa', 'fun', 28.00],
  // ---- September 2026 ----
  ['2026-09-01', 'Paycheck — Mara (teacher)', 'income', -3150.00],
  ['2026-09-01', 'Paycheck — Luis (electrician)', 'income', -2680.00],
  ['2026-09-01', 'Rent — Maple Court Apt 4B', 'housing', 1850.00],
  ['2026-09-02', 'Weekly shop — GreenMart', 'groceries', 155.60],
  ['2026-09-04', 'Water bill', 'utilities', 74.20],
  ['2026-09-07', 'Gas — Shell, 12.1 gal', 'transport', 44.80],
  ['2026-09-09', 'Weekly shop — GreenMart', 'groceries', 147.30],
  ['2026-09-11', 'Soccer registration — Mateo', 'kids', 95.00],
  ['2026-09-13', 'Lunch — Corner Café', 'dining', 28.40],
  ['2026-09-15', 'Paycheck — Mara (teacher)', 'income', -3150.00],
  ['2026-09-16', 'Weekly shop — GreenMart', 'groceries', 168.90],
  ['2026-09-18', 'Pharmacy — prescriptions', 'health', 42.60],
  ['2026-09-19', 'Electric bill — City Power', 'utilities', 121.10],
  ['2026-09-21', 'Streaming — movies + music', 'fun', 24.98],
  ['2026-09-23', 'Weekly shop — GreenMart', 'groceries', 159.20],
  ['2026-09-25', 'Dinner — La Mesa', 'dining', 62.30],
  ['2026-09-27', 'Gas — Shell, 11.8 gal', 'transport', 43.70],
  ['2026-09-29', 'New shoes — Sofia', 'kids', 54.99],
  ['2026-09-30', 'Weekly shop — GreenMart', 'groceries', 143.50],
  // ---- October 2026 ----
  ['2026-10-01', 'Paycheck — Mara (teacher)', 'income', -3150.00],
  ['2026-10-01', 'Paycheck — Luis (electrician)', 'income', -2680.00],
  ['2026-10-01', 'Rent — Maple Court Apt 4B', 'housing', 1850.00],
  ['2026-10-02', 'Freelance — weekend wiring job', 'income', -420.00],
  ['2026-10-03', 'Weekly shop — GreenMart', 'groceries', 161.45],
  ['2026-10-05', 'Electric bill — City Power', 'utilities', 108.60],
  ['2026-10-07', 'Gas — Shell, 12.6 gal', 'transport', 47.20],
  ['2026-10-09', 'Weekly shop — GreenMart', 'groceries', 152.80],
  ['2026-10-11', 'Halloween costumes — two kids', 'kids', 68.40],
  ['2026-10-13', 'Takeaway — Thai Garden', 'dining', 51.20],
  ['2026-10-15', 'Paycheck — Mara (teacher)', 'income', -3150.00],
  ['2026-10-16', 'Weekly shop — GreenMart', 'groceries', 174.60],
  ['2026-10-18', 'Car service — oil + filters', 'transport', 129.00],
  ['2026-10-20', 'Internet + phone', 'utilities', 118.00],
  ['2026-10-22', 'Weekly shop — GreenMart', 'groceries', 158.30],
  ['2026-10-24', 'Board games night — new game', 'fun', 34.99],
  ['2026-10-26', 'Dentist — Luis', 'health', 80.00],
  ['2026-10-28', 'Dinner — La Mesa', 'dining', 58.75],
  ['2026-10-29', 'Gas — Shell, 11.0 gal', 'transport', 40.50],
  ['2026-10-31', 'Weekly shop — GreenMart', 'groceries', 149.90],
  // ---- November 2026 (current month) ----
  ['2026-11-01', 'Paycheck — Mara (teacher)', 'income', -3150.00],
  ['2026-11-01', 'Paycheck — Luis (electrician)', 'income', -2680.00],
  ['2026-11-01', 'Rent — Maple Court Apt 4B', 'housing', 1850.00],
  ['2026-11-02', 'Weekly shop — GreenMart', 'groceries', 146.20],
  ['2026-11-04', 'Electric bill — City Power', 'utilities', 119.80],
  ['2026-11-05', 'Gas — Shell, 10.9 gal', 'transport', 39.90],
  ['2026-11-07', 'Weekly shop — GreenMart', 'groceries', 163.40],
  ['2026-11-09', 'School trip — science museum', 'kids', 45.00],
  ['2026-11-11', 'Lunch — Corner Café', 'dining', 31.60],
  ['2026-11-13', 'Weekly shop — GreenMart', 'groceries', 158.75],
  ['2026-11-14', 'Pharmacy — flu shots, two', 'health', 58.00],
  ['2026-11-15', 'Paycheck — Mara (teacher)', 'income', -3150.00],
  ['2026-11-16', 'Streaming — movies + music', 'fun', 24.98],
  ['2026-11-18', 'Weekly shop — GreenMart', 'groceries', 151.30],
  ['2026-11-20', 'Takeaway — Thai Garden', 'dining', 48.90],
  ['2026-11-21', 'Gas — Shell, 11.5 gal', 'transport', 42.30],
  ['2026-11-23', 'Weekly shop — GreenMart', 'groceries', 167.55],
  ['2026-11-25', 'Winter coats — two kids', 'kids', 119.80],
];

export const SEED_GOALS = [
  { id: 'g-emergency', name: 'Emergency fund', target: 5000, saved: 2350, note: 'Three months of rent, for real peace of mind.' },
  { id: 'g-trip', name: 'Summer road trip', target: 1800, saved: 640, note: 'Two weeks driving the coast next July.' },
  { id: 'g-laptop', name: 'New laptop for Mara', target: 1200, saved: 480, note: 'Her old one dies every time she opens grades.' },
];

let seq = 0;
export function seedTransactions() {
  return RAW.map(([date, description, category, amount]) => ({
    id: 'seed-' + (++seq),
    date, description, category, amount,
  }));
}

export function seedState() {
  return {
    version: 1,
    month: '2026-11',
    budgets: { ...DEFAULT_BUDGETS },
    transactions: seedTransactions(),
    goals: SEED_GOALS.map(g => ({ ...g })),
  };
}
