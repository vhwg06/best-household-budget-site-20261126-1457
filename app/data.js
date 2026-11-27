// data.js — the household's money: seed data, month helpers, and the store.
// One clear job: hold the numbers and answer questions about them. Views never
// touch raw seed data; they ask this module. Everything is deterministic: the
// "current" month is fixed to November 2026 so every load shows the same books.

export const CURRENT_MONTH = '2026-11';
export const MONTHS = ['2026-09', '2026-10', '2026-11'];

export const HOUSEHOLD = {
  name: 'The Hart Household',
  members: [
    { name: 'Maya Hart', role: 'Teacher', income: 4800 },
    { name: 'Tom Hart', role: 'Electrician', income: 4200 },
  ],
  sideIncome: 350,
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6b4f', budget: 2200 },
  { id: 'groceries', label: 'Groceries', color: '#7a9e3f', budget: 850 },
  { id: 'transport', label: 'Transport', color: '#3f7d8c', budget: 420 },
  { id: 'utilities', label: 'Utilities', color: '#c98a2e', budget: 310 },
  { id: 'dining', label: 'Dining out', color: '#b4552d', budget: 300 },
  { id: 'entertainment', label: 'Entertainment', color: '#7b5ea7', budget: 220 },
  { id: 'health', label: 'Health', color: '#4a7fb5', budget: 280 },
  { id: 'clothing', label: 'Clothing', color: '#a06a8b', budget: 150 },
  { id: 'school', label: 'Kids & school', color: '#5b8c5a', budget: 400 },
  { id: 'savings', label: 'Savings', color: '#2f6b4f', budget: 1500 },
  { id: 'misc', label: 'Miscellaneous', color: '#8a8a7a', budget: 200 },
];

export const GOALS_SEED = [
  { id: 'emergency', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials, for the month nobody plans.' },
  { id: 'holiday', name: 'Summer holiday', target: 3000, saved: 1150, note: 'Two weeks by the coast next July.' },
  { id: 'car', name: 'Next car', target: 12000, saved: 2300, note: 'Replace the 2011 hatchback before it gives up.' },
  { id: 'renovation', name: 'Kitchen refresh', target: 5000, saved: 800, note: 'New worktops and a proper pantry.' },
];

// type: 'expense' | 'income'. amount is always positive; the type says the sign.
const SEED_TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 'n01', date: '2026-11-01', desc: 'Maya salary — Riverside School', cat: 'income', type: 'income', amount: 4800 },
  { id: 'n02', date: '2026-11-01', desc: 'Tom salary — Hart Electrical', cat: 'income', type: 'income', amount: 4200 },
  { id: 'n03', date: '2026-11-01', desc: 'Mortgage — Willow Bank', cat: 'housing', type: 'expense', amount: 1980 },
  { id: 'n04', date: '2026-11-02', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 186 },
  { id: 'n05', date: '2026-11-02', desc: 'City Electric — October bill', cat: 'utilities', type: 'expense', amount: 142 },
  { id: 'n06', date: '2026-11-03', desc: 'Metro transit pass — Tom', cat: 'transport', type: 'expense', amount: 96 },
  { id: 'n07', date: '2026-11-04', desc: 'Weekend tutoring — Maya', cat: 'income', type: 'income', amount: 180 },
  { id: 'n08', date: '2026-11-05', desc: 'Corner Cafe — lunch with Priya', cat: 'dining', type: 'expense', amount: 34 },
  { id: 'n09', date: '2026-11-06', desc: 'Petrol — Shell Station', cat: 'transport', type: 'expense', amount: 58 },
  { id: 'n10', date: '2026-11-07', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 164 },
  { id: 'n11', date: '2026-11-08', desc: 'StreamFlix monthly', cat: 'entertainment', type: 'expense', amount: 16 },
  { id: 'n12', date: '2026-11-09', desc: 'Dr. Patel clinic — Leo checkup', cat: 'health', type: 'expense', amount: 85 },
  { id: 'n13', date: '2026-11-10', desc: 'Maple Elementary — school lunches', cat: 'school', type: 'expense', amount: 120 },
  { id: 'n14', date: '2026-11-11', desc: 'Water & sewer — City Utilities', cat: 'utilities', type: 'expense', amount: 74 },
  { id: 'n15', date: '2026-11-12', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 203 },
  { id: 'n16', date: '2026-11-13', desc: 'Olive Garden — family dinner', cat: 'dining', type: 'expense', amount: 86 },
  { id: 'n17', date: '2026-11-14', desc: 'Kids winter coats — Thread & Co', cat: 'clothing', type: 'expense', amount: 142 },
  { id: 'n18', date: '2026-11-15', desc: 'Transfer to emergency fund', cat: 'savings', type: 'expense', amount: 900 },
  { id: 'n19', date: '2026-11-16', desc: 'Pharmacy — prescriptions', cat: 'health', type: 'expense', amount: 46 },
  { id: 'n20', date: '2026-11-17', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 171 },
  { id: 'n21', date: '2026-11-18', desc: 'Cinema — family film night', cat: 'entertainment', type: 'expense', amount: 48 },
  { id: 'n22', date: '2026-11-19', desc: 'Car service — brake pads', cat: 'transport', type: 'expense', amount: 210 },
  { id: 'n23', date: '2026-11-20', desc: 'Internet — NorthLink Broadband', cat: 'utilities', type: 'expense', amount: 65 },
  { id: 'n24', date: '2026-11-21', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 158 },
  { id: 'n25', date: '2026-11-22', desc: 'Pizza night — delivery', cat: 'dining', type: 'expense', amount: 42 },
  { id: 'n26', date: '2026-11-23', desc: 'School trip — science museum', cat: 'school', type: 'expense', amount: 68 },
  { id: 'n27', date: '2026-11-24', desc: 'Weekend tutoring — Maya', cat: 'income', type: 'income', amount: 170 },
  { id: 'n28', date: '2026-11-25', desc: 'Transfer to holiday fund', cat: 'savings', type: 'expense', amount: 600 },
  { id: 'n29', date: '2026-11-26', desc: 'FreshMart — Thanksgiving shop', cat: 'groceries', type: 'expense', amount: 224 },
  { id: 'n30', date: '2026-11-27', desc: 'Home insurance — quarterly', cat: 'housing', type: 'expense', amount: 220 },
  // ---- October 2026 ----
  { id: 'o01', date: '2026-10-01', desc: 'Maya salary — Riverside School', cat: 'income', type: 'income', amount: 4800 },
  { id: 'o02', date: '2026-10-01', desc: 'Tom salary — Hart Electrical', cat: 'income', type: 'income', amount: 4200 },
  { id: 'o03', date: '2026-10-01', desc: 'Mortgage — Willow Bank', cat: 'housing', type: 'expense', amount: 1980 },
  { id: 'o04', date: '2026-10-03', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 178 },
  { id: 'o05', date: '2026-10-05', desc: 'City Electric — September bill', cat: 'utilities', type: 'expense', amount: 138 },
  { id: 'o06', date: '2026-10-07', desc: 'Metro transit pass — Tom', cat: 'transport', type: 'expense', amount: 96 },
  { id: 'o07', date: '2026-10-09', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 192 },
  { id: 'o08', date: '2026-10-11', desc: 'Dentist — Maya cleaning', cat: 'health', type: 'expense', amount: 110 },
  { id: 'o09', date: '2026-10-13', desc: 'Birthday dinner — Tom', cat: 'dining', type: 'expense', amount: 124 },
  { id: 'o10', date: '2026-10-15', desc: 'Transfer to emergency fund', cat: 'savings', type: 'expense', amount: 900 },
  { id: 'o11', date: '2026-10-17', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 167 },
  { id: 'o12', date: '2026-10-19', desc: 'School books — Leo & June', cat: 'school', type: 'expense', amount: 96 },
  { id: 'o13', date: '2026-10-21', desc: 'Petrol — Shell Station', cat: 'transport', type: 'expense', amount: 62 },
  { id: 'o14', date: '2026-10-23', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 185 },
  { id: 'o15', date: '2026-10-25', desc: 'StreamFlix + music bundle', cat: 'entertainment', type: 'expense', amount: 29 },
  { id: 'o16', date: '2026-10-27', desc: 'Weekend tutoring — Maya', cat: 'income', type: 'income', amount: 175 },
  { id: 'o17', date: '2026-10-28', desc: 'Winter boots — June', cat: 'clothing', type: 'expense', amount: 89 },
  { id: 'o18', date: '2026-10-30', desc: 'Halloween costumes & sweets', cat: 'misc', type: 'expense', amount: 74 },
  // ---- September 2026 ----
  { id: 's01', date: '2026-09-01', desc: 'Maya salary — Riverside School', cat: 'income', type: 'income', amount: 4800 },
  { id: 's02', date: '2026-09-01', desc: 'Tom salary — Hart Electrical', cat: 'income', type: 'income', amount: 4200 },
  { id: 's03', date: '2026-09-01', desc: 'Mortgage — Willow Bank', cat: 'housing', type: 'expense', amount: 1980 },
  { id: 's04', date: '2026-09-04', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 171 },
  { id: 's05', date: '2026-09-06', desc: 'City Electric — August bill', cat: 'utilities', type: 'expense', amount: 151 },
  { id: 's06', date: '2026-09-08', desc: 'Back-to-school supplies', cat: 'school', type: 'expense', amount: 143 },
  { id: 's07', date: '2026-09-10', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 188 },
  { id: 's08', date: '2026-09-12', desc: 'Petrol — Shell Station', cat: 'transport', type: 'expense', amount: 66 },
  { id: 's09', date: '2026-09-15', desc: 'Transfer to emergency fund', cat: 'savings', type: 'expense', amount: 900 },
  { id: 's10', date: '2026-09-17', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 159 },
  { id: 's11', date: '2026-09-19', desc: 'Family dinner — Olive Garden', cat: 'dining', type: 'expense', amount: 92 },
  { id: 's12', date: '2026-09-21', desc: 'Gym membership — Maya & Tom', cat: 'health', type: 'expense', amount: 78 },
  { id: 's13', date: '2026-09-24', desc: 'FreshMart weekly shop', cat: 'groceries', type: 'expense', amount: 176 },
  { id: 's14', date: '2026-09-26', desc: 'Weekend tutoring — Maya', cat: 'income', type: 'income', amount: 160 },
  { id: 's15', date: '2026-09-28', desc: 'New school shoes — Leo', cat: 'clothing', type: 'expense', amount: 64 },
  { id: 's16', date: '2026-09-30', desc: 'Transfer to car fund', cat: 'savings', type: 'expense', amount: 600 },
];

const STORAGE_KEY = 'hart-household-budget-v1';

function freshState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    goals: GOALS_SEED.map((g) => ({ ...g })),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object') return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export const store = {
  state: loadState(),
  save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch { /* private mode: keep in memory */ }
  },
  reset() {
    this.state = freshState();
    this.save();
  },
  addTransaction(t) {
    this.state.transactions.push(t);
    this.save();
  },
  removeTransaction(id) {
    this.state.transactions = this.state.transactions.filter((t) => t.id !== id);
    this.save();
  },
  setBudget(catId, amount) {
    this.state.budgets[catId] = amount;
    this.save();
  },
  addToGoal(goalId, amount) {
    const goal = this.state.goals.find((g) => g.id === goalId);
    if (goal) goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
    this.save();
  },
};

// ---------- queries ----------

export function monthLabel(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function monthShort(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
}

export function monthTx(month) {
  return store.state.transactions.filter((t) => t.date.startsWith(month));
}

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, label: id, color: '#888', budget: 0 };
}

export function money(n) {
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(Math.round(n * 100) / 100);
  return sign + '$' + abs.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function moneyExact(n) {
  return (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Income, spending (excl. savings transfers) and savings for one month. */
export function monthSummary(month) {
  const tx = monthTx(month);
  let income = 0, spending = 0, savings = 0;
  for (const t of tx) {
    if (t.type === 'income') income += t.amount;
    else if (t.cat === 'savings') savings += t.amount;
    else spending += t.amount;
  }
  const budgetTotal = CATEGORIES.reduce((s, c) => s + (store.state.budgets[c.id] ?? c.budget), 0);
  return { income, spending, savings, remaining: income - spending - savings, budgetTotal, txCount: tx.length };
}

export function spendByCategory(month) {
  const totals = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of monthTx(month)) {
    if (t.type === 'expense' && t.cat !== 'savings' && totals.has(t.cat)) {
      totals.set(t.cat, totals.get(t.cat) + t.amount);
    }
  }
  return CATEGORIES.map((c) => ({
    ...c,
    spent: totals.get(c.id),
    budget: store.state.budgets[c.id] ?? c.budget,
  })).sort((a, b) => b.spent - a.spent);
}

export function budgetStatus(month) {
  const rows = spendByCategory(month);
  const over = rows.filter((r) => r.spent > r.budget);
  const near = rows.filter((r) => r.spent <= r.budget && r.spent >= r.budget * 0.85);
  return { rows, over, near };
}

export function insights(month) {
  const s = monthSummary(month);
  const rows = spendByCategory(month);
  const out = [];
  const top = rows[0];
  if (top && top.spent > 0) out.push(`Biggest cost is ${top.label} at ${money(top.spent)} — ${Math.round((top.spent / Math.max(s.spending, 1)) * 100)}% of all spending.`);
  const over = rows.filter((r) => r.spent > r.budget);
  if (over.length) {
    out.push(`Over budget in ${over.map((r) => `${r.label} (${money(r.spent - r.budget)} over)`).join(', ')}.`);
  } else {
    out.push('Every category is inside its budget this month. Nice work.');
  }
  const rate = s.income > 0 ? Math.round(((s.savings) / s.income) * 100) : 0;
  out.push(`Savings rate is ${rate}% of income (${money(s.savings)} set aside).`);
  const prev = MONTHS[MONTHS.indexOf(month) - 1];
  if (prev) {
    const ps = monthSummary(prev);
    const diff = s.spending - ps.spending;
    out.push(diff <= 0
      ? `Spending is ${money(-diff)} lower than ${monthShort(prev)}.`
      : `Spending is ${money(diff)} higher than ${monthShort(prev)} — check ${rows.filter((r) => r.spent > 0).slice(0, 2).map((r) => r.label).join(' and ')}.`);
  }
  return out;
}
