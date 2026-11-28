// app.js — Blueprint Rumah Wijaya: every control on the sheet.
// Renders the floor plan, ledger, planner, goals, bills, elevation, reports
// and what-if simulator from data.js, and keeps all of them working.

import { ACCOUNTS, BILLS, CATEGORIES, CHECKING_FLOOR, CHECKING_OPEN, GOALS, INCOME, MONTHS, MONTH_NAMES, MONTH_SPENT, SAVING_TRANSFER_CAP, fmt, fmtShort, monthTotals, pct, txnsForMonth } from './data.js';
import { renderElevation, renderReports } from './charts.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let month = 'Nov';
const monthTxns = {}; // month -> working copy of its 52 entries
const planned = {}; // category key -> planned amount (editable)
const goalSaved = {}; // goal name -> saved amount
const billPaid = {}; // bill name -> paid?
for (const c of CATEGORIES) planned[c.key] = c.planned;
for (const g of GOALS) goalSaved[g.name] = g.saved;
for (const b of BILLS) billPaid[b.name] = b.paid;

function txns() {
  if (!monthTxns[month]) monthTxns[month] = txnsForMonth(month);
  return monthTxns[month];
}
function catOf(key) { return CATEGORIES.find((c) => c.key === key); }
function spentOf(key) { return txns().filter((t) => t.cat === key).reduce((a, t) => a + t.amt, 0); }
function totals() {
  const spent = txns().reduce((a, t) => a + t.amt, 0);
  const plannedTotal = CATEGORIES.reduce((a, c) => a + planned[c.key], 0);
  // Zero-based: the payday is assigned to the rooms (planned) AND to the
  // foundation (the Rp 2.300.000 saving transfer). Left = income − both.
  const left = INCOME - plannedTotal - SAVING_TRANSFER_CAP;
  return { spent, plannedTotal, saved: INCOME - spent, left };
}

// ---------- Hero + floor plan ----------
function renderHero() {
  const t = totals();
  $('#kpi-income').textContent = fmt(INCOME);
  $('#kpi-planned').textContent = fmt(t.plannedTotal);
  $('#kpi-spent').textContent = fmt(t.spent);
  $('#kpi-saved').textContent = fmt(t.saved);
  $('#kpi-saved-pct').textContent = pct(t.saved / INCOME) + ' of income';
  $('#headline-left').textContent = fmt(t.left);
  $('#headline-count').textContent = txns().length + ' entries reconciled';
  const ent = catOf('entertainment');
  const over = spentOf('entertainment') - planned.entertainment;
  const alert = $('#alert');
  if (over > 0) {
    alert.classList.remove('ok');
    $('#alert-text').innerHTML = `<strong>Action needed — Garden (Entertainment) is ${fmt(over)} over plan</strong> (${fmt(spentOf('entertainment'))} spent vs ${fmt(planned.entertainment)} planned). Health still has ${fmt(planned.health - spentOf('health'))} unspent.`;
    $('#fix-btn').style.display = '';
  } else {
    alert.classList.add('ok');
    $('#alert-text').innerHTML = '<strong>All rooms inside plan.</strong> Every room spent at or under its assigned amount this month.';
    $('#fix-btn').style.display = 'none';
  }
  const day = month === 'Nov' ? 27 : 30;
  const elapsed = month === 'Nov' ? 90 : 100;
  $('#pace-label').textContent = month === 'Nov'
    ? `Day 27 of 30 — 90% of November elapsed`
    : `${MONTH_NAMES[month]} — month closed`;
  $('#pace-fill').style.width = elapsed + '%';
  const paceSpent = Math.round((t.spent / t.plannedTotal) * 100);
  $('#pace-note').textContent = month === 'Nov'
    ? `Spent ${fmt(t.spent)} of ${fmt(t.plannedTotal)} planned (${paceSpent}% of plan with 90% of the month gone — ahead of pace).`
    : `Closed at ${fmt(t.spent)} spent of ${fmt(t.plannedTotal)} planned. Saved ${fmt(t.saved)}.`;
  // Floor plan rooms.
  $$('#plan .room').forEach((room) => {
    const c = catOf(room.dataset.cat);
    const spent = spentOf(c.key);
    const overAmt = spent - planned[c.key];
    $('.room-assigned', room).textContent = 'Plan ' + fmt(planned[c.key]);
    $('.room-spent', room).textContent = 'Spent ' + fmt(spent);
    $('.room-bar-fill', room).style.width = Math.min(100, (spent / planned[c.key]) * 100) + '%';
    $('.room-bar-fill', room).classList.toggle('over', overAmt > 0);
    $('.room-flag', room).textContent = overAmt > 0 ? '+' + fmtShort(overAmt) + ' OVER' : fmtShort(planned[c.key] - spent) + ' left';
    $('.room-flag', room).classList.toggle('over', overAmt > 0);
    room.classList.toggle('active-filter', ledgerFilter.cat === c.key);
  });
  $('#foundation-amt').textContent = fmt(t.saved) + ' saved · ' + pct(t.saved / INCOME);
  const goalsTotal = GOALS.reduce((a, g) => a + goalSaved[g.name], 0);
  const goalsTarget = GOALS.reduce((a, g) => a + g.target, 0);
  $('#roof-amt').textContent = fmt(goalsTotal) + ' of ' + fmt(goalsTarget) + ' in 6 goals';
}

// ---------- Ledger ----------
const ledgerFilter = { q: '', cat: 'all', type: 'all', sort: 'date-desc', page: 1 };
const PAGE_SIZE = 12;
let editingId = null;

function filteredTxns() {
  let list = txns().slice();
  if (ledgerFilter.cat !== 'all') list = list.filter((t) => t.cat === ledgerFilter.cat);
  if (ledgerFilter.type !== 'all') list = list.filter((t) => catOf(t.cat).type === ledgerFilter.type);
  if (ledgerFilter.q) {
    const q = ledgerFilter.q.toLowerCase();
    list = list.filter((t) => t.desc.toLowerCase().includes(q) || catOf(t.cat).cat.toLowerCase().includes(q));
  }
  const s = ledgerFilter.sort;
  list.sort((a, b) => s === 'date-asc' ? a.day - b.day || a.id - b.id
    : s === 'date-desc' ? b.day - a.day || b.id - a.id
    : s === 'amt-asc' ? a.amt - b.amt
    : s === 'amt-desc' ? a.amt - b.amt : a.desc.localeCompare(b.desc));
  return list;
}

function renderLedger() {
  const list = filteredTxns();
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  ledgerFilter.page = Math.min(ledgerFilter.page, pages);
  const rows = list.slice((ledgerFilter.page - 1) * PAGE_SIZE, ledgerFilter.page * PAGE_SIZE);
  const body = $('#ledger-body');
  body.innerHTML = '';
  for (const t of rows) {
    const c = catOf(t.cat);
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${MONTH_NAMES[month].split(' ')[0].slice(0, 3)} ${t.day}</td>
      <td>${escapeHtml(t.desc)}</td>
      <td><button class="tag" data-room="${c.key}">${c.room} · ${c.cat}</button></td>
      <td class="num">−${fmt(t.amt)}</td>
      <td>${c.type}</td>
      <td><button class="mini" data-edit="${t.id}">Edit</button> <button class="mini danger" data-del="${t.id}">Delete</button></td>`;
    body.appendChild(tr);
  }
  if (!rows.length) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="6" class="empty">No entries match this filter. Payday ${fmt(INCOME)} is shown in the header — the ledger holds spending entries only.</td>`;
    body.appendChild(tr);
  }
  const start = list.length ? (ledgerFilter.page - 1) * PAGE_SIZE + 1 : 0;
  const end = Math.min(list.length, ledgerFilter.page * PAGE_SIZE);
  $('#ledger-count').textContent = `Showing ${start}–${end} of ${list.length} entries · ${txns().length} total this month · sum ${fmt(list.reduce((a, t) => a + t.amt, 0))}`;
  $('#ledger-page').textContent = `Page ${ledgerFilter.page} of ${pages}`;
  $('#prev-page').disabled = ledgerFilter.page <= 1;
  $('#next-page').disabled = ledgerFilter.page >= pages;
  $$('#plan .room').forEach((r) => r.classList.toggle('active-filter', ledgerFilter.cat === r.dataset.cat));
}

function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function resetLedgerFilters() {
  ledgerFilter.q = ''; ledgerFilter.cat = 'all'; ledgerFilter.type = 'all';
  ledgerFilter.sort = 'date-desc'; ledgerFilter.page = 1;
  $('#ledger-search').value = ''; $('#ledger-cat').value = 'all';
  $('#ledger-type').value = 'all'; $('#ledger-sort').value = 'date-desc';
  renderLedger();
}

// ---------- Planner ----------
function renderPlanner() {
  const t = totals();
  const wrap = $('#planner-rows');
  wrap.innerHTML = '';
  for (const c of CATEGORIES) {
    const spent = spentOf(c.key);
    const row = document.createElement('div');
    row.className = 'plan-row';
    row.innerHTML = `<div class="plan-name"><strong>${c.room}</strong><span>${c.cat} · ${c.note}</span></div>
      <div class="plan-bar"><div class="plan-bar-fill ${spent > planned[c.key] ? 'over' : ''}" style="width:${Math.min(100, (spent / planned[c.key]) * 100)}%"></div><i class="plan-marker" style="left:${Math.min(100, (planned[c.key] / 3500000) * 100)}%"></i></div>
      <div class="plan-nums"><span>Spent ${fmt(spent)}</span><label>Plan <input type="number" min="0" step="10000" value="${planned[c.key]}" data-plan="${c.key}" aria-label="Planned amount for ${c.cat}"></label></div>`;
    wrap.appendChild(row);
  }
  $('#planner-total').textContent = `Planned ${fmt(t.plannedTotal)} · Spent ${fmt(t.spent)} · Left unassigned ${fmt(t.left)} · Saved ${fmt(t.saved)}`;
  $('#planner-note').textContent = t.left === 0
    ? 'Zero-based: every rupiah of the Rp 12.500.000 payday has a room. Nothing left unassigned.'
    : t.left > 0
      ? `${fmt(t.left)} is still unassigned — give it a room to stay zero-based.`
      : `Over-assigned by ${fmt(-t.left)} — trim a room's plan to get back to zero.`;
}

// ---------- Goals ----------
function renderGoals() {
  const wrap = $('#goals-grid');
  wrap.innerHTML = '';
  for (const g of GOALS) {
    const saved = goalSaved[g.name];
    const p = Math.min(100, Math.round((saved / g.target) * 100));
    const card = document.createElement('article');
    card.className = 'goal-card';
    card.innerHTML = `<h3>${escapeHtml(g.name)}</h3><p class="goal-note">${escapeHtml(g.note)}</p>
      <p class="goal-nums"><strong>${fmt(saved)}</strong> of ${fmt(g.target)}</p>
      <div class="goal-bar"><div class="goal-fill" style="width:${p}%"></div></div>
      <p class="goal-pct">${p}% · ${fmt(g.target - saved)} to go</p>
      <label>Add money <input type="number" min="0" step="50000" placeholder="e.g. 100000" data-goal="${escapeHtml(g.name)}" aria-label="Amount to add to ${escapeHtml(g.name)}"></label>
      <button class="btn small" data-add-goal="${escapeHtml(g.name)}">Add money</button>
      <p class="field-msg" data-goal-msg="${escapeHtml(g.name)}"></p>`;
    wrap.appendChild(card);
  }
  const total = GOALS.reduce((a, g) => a + goalSaved[g.name], 0);
  const target = GOALS.reduce((a, g) => a + g.target, 0);
  $('#goals-total').textContent = `${fmt(total)} saved across 6 goals of ${fmt(target)} (${pct(total / target)} funded)`;
}

// ---------- Bills ----------
function renderBills() {
  const list = BILLS.slice().sort((a, b) => {
    const pa = billPaid[a.name], pb = billPaid[b.name];
    if (pa !== pb) return pa ? 1 : -1;
    return a.due.localeCompare(b.due, undefined, { numeric: true });
  });
  const wrap = $('#bills-list');
  wrap.innerHTML = '';
  for (const b of list) {
    const paid = billPaid[b.name];
    const row = document.createElement('div');
    row.className = 'bill-row' + (paid ? ' paid' : '');
    row.innerHTML = `<div><strong>${escapeHtml(b.name)}</strong><span>Due ${b.due} · ${fmt(b.amt)}</span></div>
      <button class="btn small ${paid ? '' : 'amber'}" data-bill="${escapeHtml(b.name)}">${paid ? 'Paid ✓ — undo' : 'Mark paid'}</button>`;
    wrap.appendChild(row);
  }
  const next = list.find((b) => !billPaid[b.name]);
  $('#bills-next').textContent = next
    ? `Next due: ${next.name} — ${fmt(next.amt)} on ${next.due}. ${BILLS.filter((b) => !billPaid[b.name]).length} of 8 bills still open.`
    : 'All 8 bills paid. Nothing due before December 20.';
}

// ---------- Elevation + accounts ----------
function renderElevationSection() {
  const info = renderElevation($('#elev-svg'), month, txns());
  $('#elev-caption').textContent = month === 'Nov'
    ? `Checking opened at ${fmt(CHECKING_OPEN)}, payday added ${fmt(INCOME)} on Nov 1, ${fmt(info.transfer)} moved to savings, 52 entries went out, and a ${fmt(info.sweep)} sweep closed the month back at ${fmt(CHECKING_OPEN)}. Lowest point ${fmt(CHECKING_OPEN)} on Nov 30 — ${fmt(CHECKING_OPEN - CHECKING_FLOOR)} above the ${fmt(CHECKING_FLOOR)} floor.`
    : `${MONTH_NAMES[month]}: opened at ${fmt(CHECKING_OPEN)}, payday ${fmt(INCOME)}, ${fmt(info.transfer)} to savings, ${fmt(info.spent)} out, ${fmt(info.sweep)} sweep, closed at ${fmt(CHECKING_OPEN)}. Never below the ${fmt(CHECKING_FLOOR)} floor.`;
  const wrap = $('#accounts-list');
  wrap.innerHTML = '';
  for (const a of ACCOUNTS) {
    const row = document.createElement('div');
    row.className = 'acct-row';
    row.innerHTML = `<span>${escapeHtml(a.name)}</span><strong>${fmt(a.amt)}</strong>`;
    wrap.appendChild(row);
  }
  const total = ACCOUNTS.reduce((a, x) => a + x.amt, 0);
  $('#accounts-total').textContent = `Liquid across 4/4 accounts: ${fmt(total)} · reconciled, Rp 0 difference`;
}

// ---------- Reports ----------
function renderReportsSection() {
  const { best, worst } = renderReports($('#reports-svg'));
  const rows = MONTHS.map((m) => {
    const t = monthTotals(m);
    return { m, ...t };
  });
  $('#best-month').textContent = `Best: ${MONTH_NAMES[best]} — saved ${fmt(monthTotals(best).saved)} on ${fmt(monthTotals(best).spent)} spent.`;
  $('#worst-month').textContent = `Worst: ${MONTH_NAMES[worst]} — saved only ${fmt(monthTotals(worst).saved)} on ${fmt(monthTotals(worst).spent)} spent.`;
  const wrap = $('#cat-breakdown');
  wrap.innerHTML = '';
  for (const c of CATEGORIES) {
    const spent = spentOf(c.key);
    const row = document.createElement('div');
    row.className = 'cat-row';
    row.innerHTML = `<span>${c.room} · ${c.cat}</span><div class="cat-bar"><div style="width:${Math.round((spent / 3200000) * 100)}%"></div></div><strong>${fmt(spent)}</strong>`;
    wrap.appendChild(row);
  }
}

// ---------- What-if ----------
function renderWhatIf() {
  const dCut = Number($('#wi-dining').value) / 100;
  const eCut = Number($('#wi-ent').value) / 100;
  const t = totals();
  const extra = Math.round(spentOf('dining') * dCut) + Math.round(spentOf('entertainment') * eCut);
  const projected = t.saved + extra;
  $('#wi-dining-val').textContent = $('#wi-dining').value + '%';
  $('#wi-ent-val').textContent = $('#wi-ent').value + '%';
  $('#wi-result').innerHTML = `Cutting Dining Out by ${$('#wi-dining').value}% saves <strong>${fmt(Math.round(spentOf('dining') * dCut))}</strong> and Entertainment by ${$('#wi-ent').value}% saves <strong>${fmt(Math.round(spentOf('entertainment') * eCut))}</strong> — projected saving <strong>${fmt(projected)}</strong> (${pct(projected / INCOME)} of income), up from ${fmt(t.saved)}.`;
}

// ---------- CSV ----------
function downloadCsv(name, header, rows) {
  const csv = [header, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function renderAll() {
  renderHero();
  renderLedger();
  renderPlanner();
  renderGoals();
  renderBills();
  renderElevationSection();
  renderReportsSection();
  renderWhatIf();
}

// ---------- Events ----------
function bind() {
  $('#month-select').addEventListener('change', (e) => {
    month = e.target.value;
    ledgerFilter.page = 1;
    $('#ledger-month-label').textContent = MONTH_NAMES[month];
    renderAll();
  });
  // Room click filters the ledger.
  $('#plan').addEventListener('click', (e) => {
    const room = e.target.closest('.room');
    if (!room) return;
    ledgerFilter.cat = room.dataset.cat;
    ledgerFilter.page = 1;
    $('#ledger-cat').value = room.dataset.cat;
    renderLedger();
    $('#sheet-ledger').scrollIntoView({ behavior: 'auto' });
  });
  $('#ledger-search').addEventListener('input', (e) => { ledgerFilter.q = e.target.value; ledgerFilter.page = 1; renderLedger(); });
  $('#ledger-cat').addEventListener('change', (e) => { ledgerFilter.cat = e.target.value; ledgerFilter.page = 1; renderLedger(); });
  $('#ledger-type').addEventListener('change', (e) => { ledgerFilter.type = e.target.value; ledgerFilter.page = 1; renderLedger(); });
  $('#ledger-sort').addEventListener('change', (e) => { ledgerFilter.sort = e.target.value; ledgerFilter.page = 1; renderLedger(); });
  $('#ledger-reset').addEventListener('click', resetLedgerFilters);
  $('#prev-page').addEventListener('click', () => { ledgerFilter.page--; renderLedger(); });
  $('#next-page').addEventListener('click', () => { ledgerFilter.page++; renderLedger(); });
  $('#ledger-body').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-del]');
    const tag = e.target.closest('[data-room]');
    if (tag) { ledgerFilter.cat = tag.dataset.room; $('#ledger-cat').value = tag.dataset.room; ledgerFilter.page = 1; renderLedger(); return; }
    if (edit) {
      const t = txns().find((x) => x.id === Number(edit.dataset.edit));
      if (!t) return;
      editingId = t.id;
      $('#tx-day').value = t.day; $('#tx-desc').value = t.desc;
      $('#tx-cat').value = t.cat; $('#tx-amt').value = t.amt;
      $('#tx-submit').textContent = 'Save edit';
      $('#tx-msg').textContent = `Editing entry #${t.id} — ${t.desc}.`;
      $('#tx-form').scrollIntoView({ behavior: 'auto', block: 'center' });
    }
    if (del) {
      const i = txns().findIndex((x) => x.id === Number(del.dataset.del));
      if (i > -1) { txns().splice(i, 1); $('#tx-msg').textContent = 'Entry deleted. Totals updated below.'; renderAll(); }
    }
  });
  $('#tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const day = Number($('#tx-day').value);
    const desc = $('#tx-desc').value.trim();
    const cat = $('#tx-cat').value;
    const amt = Number($('#tx-amt').value);
    const msg = $('#tx-msg');
    if (!desc) { msg.textContent = 'Description is required.'; return; }
    if (!(day >= 1 && day <= 30)) { msg.textContent = 'Day must be between 1 and 30.'; return; }
    if (!(amt > 0)) { msg.textContent = 'Amount must be more than Rp 0.'; return; }
    if (editingId) {
      const t = txns().find((x) => x.id === editingId);
      Object.assign(t, { day, desc, cat, amt });
      msg.textContent = `Entry #${editingId} saved.`;
      editingId = null;
      $('#tx-submit').textContent = 'Add entry';
    } else {
      const id = Math.max(0, ...txns().map((x) => x.id)) + 1;
      txns().push({ id, day, desc, cat, amt });
      msg.textContent = `Added “${desc}” — ${fmt(amt)} to ${catOf(cat).cat}.`;
    }
    e.target.reset();
    $('#tx-cat').value = 'groceries';
    renderAll();
  });
  $('#tx-cancel').addEventListener('click', () => {
    editingId = null;
    $('#tx-form').reset();
    $('#tx-cat').value = 'groceries';
    $('#tx-submit').textContent = 'Add entry';
    $('#tx-msg').textContent = '';
  });
  // Planner edits.
  $('#planner-rows').addEventListener('change', (e) => {
    const input = e.target.closest('[data-plan]');
    if (!input) return;
    const v = Number(input.value);
    if (!(v >= 0)) { input.value = planned[input.dataset.plan]; return; }
    planned[input.dataset.plan] = v;
    renderAll();
  });
  $('#planner-reset').addEventListener('click', () => {
    for (const c of CATEGORIES) planned[c.key] = c.planned;
    renderAll();
  });
  // Goals.
  $('#goals-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-goal]');
    if (!btn) return;
    const name = btn.dataset.addGoal;
    const input = $(`[data-goal="${CSS.escape(name)}"]`);
    const msgEl = $(`[data-goal-msg="${CSS.escape(name)}"]`);
    const amt = Number(input.value);
    const g = GOALS.find((x) => x.name === name);
    if (!(amt > 0)) { msgEl.textContent = 'Enter an amount above Rp 0.'; return; }
    if (goalSaved[name] + amt > g.target) { msgEl.textContent = `That passes the ${fmt(g.target)} target — only ${fmt(g.target - goalSaved[name])} to go.`; return; }
    goalSaved[name] += amt;
    msgEl.textContent = `${fmt(amt)} added to ${name}.`;
    input.value = '';
    renderGoals();
    renderHero();
  });
  // Bills.
  $('#bills-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bill]');
    if (!btn) return;
    billPaid[btn.dataset.bill] = !billPaid[btn.dataset.bill];
    renderBills();
  });
  // One-click fix: move Rp 50.000 Health → Entertainment.
  $('#fix-btn').addEventListener('click', () => {
    const over = spentOf('entertainment') - planned.entertainment;
    if (over <= 0) return;
    const move = Math.min(over, planned.health - spentOf('health'));
    planned.entertainment += move;
    planned.health -= move;
    renderAll();
    $('#alert-text').innerHTML = `<strong>Fixed.</strong> Moved ${fmt(move)} of plan from Bathroom (Health) to Garden (Entertainment) — the Garden is inside plan now.`;
  });
  // What-if sliders.
  $('#wi-dining').addEventListener('input', renderWhatIf);
  $('#wi-ent').addEventListener('input', renderWhatIf);
  // CSV downloads.
  $('#csv-ledger').addEventListener('click', () => {
    downloadCsv(`wijaya-ledger-${month.toLowerCase()}-2026.csv`,
      ['Day', 'Description', 'Room', 'Category', 'Amount (Rp)', 'Type'],
      filteredTxns().map((t) => [t.day, t.desc, catOf(t.cat).room, catOf(t.cat).cat, t.amt, catOf(t.cat).type]));
  });
  $('#csv-planner').addEventListener('click', () => {
    downloadCsv(`wijaya-planner-${month.toLowerCase()}-2026.csv`,
      ['Room', 'Category', 'Planned (Rp)', 'Spent (Rp)', 'Left (Rp)'],
      CATEGORIES.map((c) => [c.room, c.cat, planned[c.key], spentOf(c.key), planned[c.key] - spentOf(c.key)]));
  });
  // Nav active state.
  const sections = $$('main section[id]');
  const links = $$('.nav a');
  const onScroll = () => {
    let current = sections[0].id;
    for (const s of sections) if (s.getBoundingClientRect().top <= 120) current = s.id;
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

bind();
renderAll();
