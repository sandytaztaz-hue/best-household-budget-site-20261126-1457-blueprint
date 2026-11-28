// charts.js — the two SVG drawings on the blueprint: the checking elevation
// (30-day balance curve with the Rp 1.000.000 floor) and the 6-month report bars.
// Pure functions over the data in data.js; no network, no libraries.

import { CHECKING_FLOOR, CHECKING_OPEN, INCOME, MONTHS, MONTH_SPENT, SAVING_TRANSFER_CAP, fmt } from './data.js';

// Daily checking balance for a month: open + payday, minus the saving transfer,
// minus that day's entries, minus the end-of-month sweep back to the open.
// Transfer = min(saved, 2.300.000); sweep = saved − transfer, so the month
// always closes at the open, Rp 3.720.000.
export function dailyBalances(month, txns) {
  const spent = txns.reduce((a, t) => a + t.amt, 0);
  const saved = INCOME - spent;
  const transfer = Math.min(saved, SAVING_TRANSFER_CAP);
  const sweep = saved - transfer;
  const byDay = {};
  for (const t of txns) byDay[t.day] = (byDay[t.day] || 0) + t.amt;
  let bal = CHECKING_OPEN + INCOME - transfer;
  const pts = [{ day: 0, bal }];
  for (let d = 1; d <= 30; d++) {
    bal -= byDay[d] || 0;
    if (d === 30) bal -= sweep;
    pts.push({ day: d, bal });
  }
  return { pts, transfer, sweep, saved, spent };
}

function svgEl(tag, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  return el;
}

export function renderElevation(svg, month, txns) {
  const { pts, transfer, sweep, saved } = dailyBalances(month, txns);
  const W = 1060, H = 300, PL = 86, PR = 16, PT = 18, PB = 34;
  const maxV = 17000000, minV = 0;
  const x = (d) => PL + (d / 30) * (W - PL - PR);
  const y = (v) => PT + (1 - (v - minV) / (maxV - minV)) * (H - PT - PB);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = '';
  // Gridlines every Rp 5 jt.
  for (let v = 0; v <= maxV; v += 5000000) {
    svg.appendChild(svgEl('line', { x1: PL, y1: y(v), x2: W - PR, y2: y(v), class: 'grid-line' }));
    const lab = svgEl('text', { x: PL - 8, y: y(v) + 4, class: 'axis-label', 'text-anchor': 'end' });
    lab.textContent = v === 0 ? 'Rp 0' : 'Rp ' + v / 1000000 + ' jt';
    svg.appendChild(lab);
  }
  // Floor line at Rp 1.000.000.
  svg.appendChild(svgEl('line', { x1: PL, y1: y(CHECKING_FLOOR), x2: W - PR, y2: y(CHECKING_FLOOR), class: 'floor-line' }));
  const fl = svgEl('text', { x: W - PR, y: y(CHECKING_FLOOR) - 6, class: 'floor-label', 'text-anchor': 'end' });
  fl.textContent = 'FLOOR Rp 1.000.000 — never crossed';
  svg.appendChild(fl);
  // Balance area + line.
  const line = pts.map((p) => `${x(p.day).toFixed(1)},${y(p.bal).toFixed(1)}`).join(' ');
  const area = svgEl('polygon', { points: `${x(0)},${y(0)} ${line} ${x(30)},${y(0)}`, class: 'elev-area' });
  svg.appendChild(area);
  svg.appendChild(svgEl('polyline', { points: line, class: 'elev-line', fill: 'none' }));
  // Markers: payday spike (day 0), trough (day 30 close).
  const top = svgEl('circle', { cx: x(0), cy: y(pts[0].bal), r: 5, class: 'elev-dot' });
  svg.appendChild(top);
  const t1 = svgEl('text', { x: x(0) + 10, y: y(pts[0].bal) - 8, class: 'elev-note' });
  t1.textContent = month + ' 1 — payday +' + fmt(INCOME).replace('Rp ', 'Rp ');
  svg.appendChild(t1);
  const last = pts[pts.length - 1];
  svg.appendChild(svgEl('circle', { cx: x(30), cy: y(last.bal), r: 5, class: 'elev-dot amber' }));
  const t2 = svgEl('text', { x: x(30) - 8, y: y(last.bal) - 10, class: 'elev-note', 'text-anchor': 'end' });
  t2.textContent = 'Day 30 — close ' + fmt(last.bal) + ' · ' + fmt(last.bal - CHECKING_FLOOR) + ' above floor';
  svg.appendChild(t2);
  // Day labels.
  for (const d of [1, 5, 10, 15, 20, 25, 30]) {
    const lab = svgEl('text', { x: x(d), y: H - 10, class: 'axis-label', 'text-anchor': 'middle' });
    lab.textContent = 'Day ' + d;
    svg.appendChild(lab);
  }
  return { transfer, sweep, saved };
}

export function renderReports(svg) {
  const W = 1060, H = 280, PL = 86, PR = 16, PT = 26, PB = 40;
  const spent = MONTHS.map((m) => Object.values(MONTH_SPENT[m]).reduce((a, b) => a + b, 0));
  const saved = spent.map((s) => INCOME - s);
  const maxV = 13000000;
  const bw = (W - PL - PR) / MONTHS.length;
  const y = (v) => PT + (1 - v / maxV) * (H - PT - PB);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = '';
  for (let v = 0; v <= maxV; v += 5000000) {
    svg.appendChild(svgEl('line', { x1: PL, y1: y(v), x2: W - PR, y2: y(v), class: 'grid-line' }));
    const lab = svgEl('text', { x: PL - 8, y: y(v) + 4, class: 'axis-label', 'text-anchor': 'end' });
    lab.textContent = 'Rp ' + v / 1000000 + ' jt';
    svg.appendChild(lab);
  }
  MONTHS.forEach((m, i) => {
    const cx = PL + bw * i + bw / 2;
    const spentH = y(0) - y(spent[i]);
    svg.appendChild(svgEl('rect', { x: cx - 46, y: y(spent[i]), width: 46, height: spentH, class: 'bar-spent' }));
    const savedH = y(0) - y(saved[i]);
    svg.appendChild(svgEl('rect', { x: cx + 2, y: y(saved[i]), width: 46, height: savedH, class: 'bar-saved' }));
    const v1 = svgEl('text', { x: cx - 23, y: y(spent[i]) - 6, class: 'bar-label', 'text-anchor': 'middle' });
    v1.textContent = (spent[i] / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 });
    svg.appendChild(v1);
    const v2 = svgEl('text', { x: cx + 25, y: y(saved[i]) - 6, class: 'bar-label amber', 'text-anchor': 'middle' });
    v2.textContent = (saved[i] / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 2 });
    svg.appendChild(v2);
    const lab = svgEl('text', { x: cx, y: H - 14, class: 'axis-label', 'text-anchor': 'middle' });
    lab.textContent = m + ' 2026';
    svg.appendChild(lab);
  });
  const best = spent.indexOf(Math.min(...spent));
  const worst = spent.indexOf(Math.max(...spent));
  return { best: MONTHS[best], worst: MONTHS[worst] };
}
