// data.js — every figure on the Wijaya household blueprint, November 2026.
// All rupiah figures are exact: planned sums to 10.200.000, spent to 9.830.000,
// saved to 2.670.000 (21,4% of the 12.500.000 payday). Nothing here is fetched.

export const INCOME = 12500000;
export const MONTHS = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
export const MONTH_NAMES = { Jun: 'June 2026', Jul: 'July 2026', Aug: 'August 2026', Sep: 'September 2026', Oct: 'October 2026', Nov: 'November 2026' };

// Rooms of the house. Each room IS a spending category.
export const CATEGORIES = [
  { key: 'housing', room: 'Master Bedroom', cat: 'Housing', planned: 3200000, spent: 3200000, type: 'Need', note: 'Rent + upkeep' },
  { key: 'utilities', room: 'Utility Room', cat: 'Utilities', planned: 800000, spent: 760000, type: 'Need', note: 'PLN, PDAM, internet' },
  { key: 'groceries', room: 'Living Room', cat: 'Groceries', planned: 2500000, spent: 2400000, type: 'Need', note: 'Weekly market runs' },
  { key: 'transport', room: 'Garage', cat: 'Transport', planned: 700000, spent: 690000, type: 'Need', note: 'Fuel, toll, parking' },
  { key: 'dining', room: 'Kitchen', cat: 'Dining Out', planned: 600000, spent: 560000, type: 'Want', note: 'Weekend meals out' },
  { key: 'entertainment', room: 'Garden', cat: 'Entertainment', planned: 500000, spent: 550000, type: 'Want', note: 'Streaming, cinema, games' },
  { key: 'health', room: 'Bathroom', cat: 'Health', planned: 400000, spent: 280000, type: 'Need', note: 'Clinic, pharmacy, BPJS' },
  { key: 'kids', room: "Kids' Room", cat: 'Kids', planned: 600000, spent: 540000, type: 'Need', note: 'School, books, snacks' },
  { key: 'clothing', room: 'Pantry', cat: 'Clothing', planned: 300000, spent: 250000, type: 'Want', note: 'School uniforms, shoes' },
  { key: 'misc', room: 'Study', cat: 'Misc', planned: 600000, spent: 600000, type: 'Other', note: 'Household odds & ends' },
];

// Spent per category for the earlier months (thousands of rupiah scale kept exact).
// Each row sums to that month's spent total: Jun 10.400.000, Jul 10.900.000,
// Aug 10.200.000, Sep 10.500.000, Oct 10.100.000, Nov 9.830.000.
export const MONTH_SPENT = {
  Jun: { housing: 3200000, utilities: 780000, groceries: 2450000, transport: 720000, dining: 640000, entertainment: 520000, health: 350000, kids: 580000, clothing: 420000, misc: 740000 },
  Jul: { housing: 3200000, utilities: 820000, groceries: 2600000, transport: 760000, dining: 700000, entertainment: 680000, health: 420000, kids: 620000, clothing: 380000, misc: 720000 },
  Aug: { housing: 3200000, utilities: 790000, groceries: 2500000, transport: 710000, dining: 620000, entertainment: 540000, health: 380000, kids: 560000, clothing: 300000, misc: 600000 },
  Sep: { housing: 3200000, utilities: 810000, groceries: 2550000, transport: 730000, dining: 660000, entertainment: 580000, health: 400000, kids: 590000, clothing: 340000, misc: 640000 },
  Oct: { housing: 3200000, utilities: 770000, groceries: 2480000, transport: 700000, dining: 590000, entertainment: 520000, health: 360000, kids: 550000, clothing: 310000, misc: 620000 },
  Nov: { housing: 3200000, utilities: 760000, groceries: 2400000, transport: 690000, dining: 560000, entertainment: 550000, health: 280000, kids: 540000, clothing: 250000, misc: 600000 },
};

// The 52 November entries, composed to the exact category sums above.
// [day, description, category key, amount]
const NOV_RAW = [
  [1, 'Rent — house, December advance', 'housing', 3000000],
  [18, 'Roof leak repair — handyman', 'housing', 200000],
  [5, 'PLN electricity bill', 'utilities', 420000],
  [8, 'PDAM water bill', 'utilities', 180000],
  [10, 'Internet — IndiHome', 'utilities', 160000],
  [2, 'Pasar Baru — weekly groceries', 'groceries', 320000],
  [4, 'Super Indo — rice, oil, eggs', 'groceries', 300000],
  [7, 'Pasar Baru — vegetables & fruit', 'groceries', 280000],
  [9, 'Super Indo — chicken & fish', 'groceries', 260000],
  [12, 'Pasar Baru — weekly groceries', 'groceries', 250000],
  [15, 'Super Indo — rice & pantry', 'groceries', 240000],
  [18, 'Pasar Baru — vegetables & fruit', 'groceries', 230000],
  [21, 'Super Indo — weekly groceries', 'groceries', 220000],
  [25, 'Pasar Baru — monthly stock-up', 'groceries', 300000],
  [3, 'Pertalite — motorbike', 'transport', 50000],
  [6, 'Pertalite — motorbike', 'transport', 55000],
  [9, 'Parking — Bandung mall', 'transport', 60000],
  [12, 'Pertalite — motorbike', 'transport', 70000],
  [15, 'Toll — Pasteur', 'transport', 75000],
  [18, 'Pertalite — motorbike', 'transport', 80000],
  [21, 'Parking — school & mall', 'transport', 85000],
  [22, 'Fuel — motorbike', 'transport', 90000],
  [26, 'Motorbike service — oil & brake', 'transport', 125000],
  [3, 'Bakso & es teh — family dinner', 'dining', 120000],
  [8, 'Nasi Padang — lunch', 'dining', 95000],
  [13, 'Soto Bandung — dinner', 'dining', 110000],
  [17, 'Mie ayam — lunch', 'dining', 85000],
  [22, 'Ayam geprek — dinner', 'dining', 90000],
  [27, 'Seblak — evening snack', 'dining', 60000],
  [2, 'Cinema — family movie', 'entertainment', 120000],
  [9, 'Netflix monthly', 'entertainment', 80000],
  [16, 'Board games — kids', 'entertainment', 150000],
  [23, 'Cinema — kids movie', 'entertainment', 120000],
  [28, 'Spotify family plan', 'entertainment', 80000],
  [5, 'Clinic — Sari check-up', 'health', 70000],
  [11, 'Pharmacy — vitamins', 'health', 50000],
  [19, 'Clinic — Budi dental', 'health', 90000],
  [26, 'Pharmacy — kids medicine', 'health', 70000],
  [4, 'School books — Dimas', 'kids', 80000],
  [7, 'School snacks — weekly', 'kids', 70000],
  [11, 'Stationery & crayons', 'kids', 120000],
  [15, 'School uniform patch', 'kids', 100000],
  [20, 'Kids shoes — Rani', 'kids', 90000],
  [27, 'School snacks — weekly', 'kids', 80000],
  [10, 'School uniform — Dimas', 'clothing', 90000],
  [17, 'Batik shirt — Budi', 'clothing', 60000],
  [24, 'Shoes — Sari', 'clothing', 100000],
  [6, 'Household tools', 'misc', 120000],
  [10, 'Cleaning supplies', 'misc', 80000],
  [14, 'Gift — neighbour wedding', 'misc', 150000],
  [21, 'Phone credit — family', 'misc', 140000],
  [28, 'Laundry & misc', 'misc', 110000],
];

export const NOV_TXNS = NOV_RAW.map(([day, desc, cat, amt], i) => ({
  id: i + 1, day, desc, cat, amt,
}));

// Description pools reused (cyclically) to build the earlier months' ledgers.
const DESC_POOL = {};
for (const t of NOV_TXNS) (DESC_POOL[t.cat] ??= []).push(t.desc);

// Split a category total into n whole-thousand parts that sum exactly.
export function splitTotal(total, n) {
  const base = Math.floor(total / n / 1000) * 1000;
  let rem = total - base * n;
  const parts = Array(n).fill(base);
  let i = 0;
  while (rem > 0) { parts[i % n] += 1000; rem -= 1000; i++; }
  return parts;
}

// Build a month's 52-entry ledger. November uses the hand-written list;
// earlier months split that month's category totals into the same counts.
export function txnsForMonth(m) {
  if (m === 'Nov') return NOV_TXNS.map((t) => ({ ...t }));
  const counts = {};
  for (const t of NOV_TXNS) counts[t.cat] = (counts[t.cat] || 0) + 1;
  const out = [];
  let id = 1;
  for (const c of CATEGORIES) {
    const parts = splitTotal(MONTH_SPENT[m][c.key], counts[c.key]);
    parts.forEach((amt, i) => {
      out.push({ id: id++, day: 1 + ((i * 3 + c.planned % 7) % 28), desc: DESC_POOL[c.key][i % DESC_POOL[c.key].length], cat: c.key, amt });
    });
  }
  return out.sort((a, b) => a.day - b.day || a.id - b.id).map((t, i) => ({ ...t, id: i + 1 }));
}

export const GOALS = [
  { name: 'Emergency Fund', saved: 12500000, target: 25000000, note: '6 months of expenses' },
  { name: 'House Down Payment', saved: 8000000, target: 30000000, note: 'A house of our own' },
  { name: "Kids' Education", saved: 5200000, target: 15000000, note: 'Dimas & Rani school fund' },
  { name: 'New Motorbike', saved: 2400000, target: 8000000, note: 'Replace the 2016 bike' },
  { name: 'Family Holiday', saved: 1800000, target: 5000000, note: 'Yogyakarta by train' },
  { name: 'Umrah Savings', saved: 800000, target: 3000000, note: 'One family, one journey' },
];

export const BILLS = [
  { name: 'Rent — house', amt: 3000000, due: 'Dec 1', paid: false },
  { name: 'PLN electricity', amt: 420000, due: 'Dec 5', paid: false },
  { name: 'PDAM water', amt: 180000, due: 'Dec 6', paid: false },
  { name: 'Internet — IndiHome', amt: 160000, due: 'Dec 7', paid: false },
  { name: 'School fees — Dimas & Rani', amt: 600000, due: 'Dec 10', paid: false },
  { name: 'BPJS Health', amt: 150000, due: 'Dec 12', paid: true },
  { name: 'Motorbike insurance', amt: 250000, due: 'Dec 15', paid: false },
  { name: 'Streaming bundle', amt: 99000, due: 'Dec 20', paid: true },
];

export const ACCOUNTS = [
  { name: 'BCA Checking — daily', amt: 3720000 },
  { name: 'BCA Savings — emergency', amt: 18400000 },
  { name: 'Mandiri — goals', amt: 9235000 },
  { name: 'GoPay — pocket money', amt: 3500000 },
];

export const CHECKING_OPEN = 3720000;
export const CHECKING_FLOOR = 1000000;
export const SAVING_TRANSFER_CAP = 2300000;

export function monthTotals(m) {
  const spent = Object.values(MONTH_SPENT[m]).reduce((a, b) => a + b, 0);
  const planned = CATEGORIES.reduce((a, c) => a + c.planned, 0);
  return { income: INCOME, planned, spent, saved: INCOME - spent };
}

export function fmt(n) {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}
export function fmtShort(n) {
  if (n >= 1000000) return 'Rp ' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  return 'Rp ' + Math.round(n / 1000) + ' rb';
}
export function pct(n) {
  return (n * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%';
}
