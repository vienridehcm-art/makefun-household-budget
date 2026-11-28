// Pantry Ledger — the charts, drawn as plain SVG so the site needs no
// chart library and no network. Both take already-computed figures and
// return an SVG string the pages drop into place.

const escape = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

// Monthly income (green) against spending (amber), one pair of bars a month.
export function trendChart(series) {
  const max = Math.max(...series.flatMap((s) => [s.income, s.spending]), 1);
  const W = 640;
  const H = 220;
  const base = 190;
  const top = 14;
  const slot = W / series.length;
  const barW = Math.min(26, (slot - 18) / 2);
  let bars = '';
  let labels = '';
  series.forEach((s, i) => {
    const x = slot * i + slot / 2;
    const ih = ((base - top) * s.income) / max;
    const sh = ((base - top) * s.spending) / max;
    bars += `<rect x="${(x - barW - 3).toFixed(1)}" y="${(base - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" rx="3" fill="#15803d"><title>Income ${escape(s.label)}: $${s.income.toLocaleString('en-US')}</title></rect>`;
    bars += `<rect x="${(x + 3).toFixed(1)}" y="${(base - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="3" fill="#d97706"><title>Spending ${escape(s.label)}: $${s.spending.toLocaleString('en-US')}</title></rect>`;
    labels += `<text x="${x.toFixed(1)}" y="${base + 18}" text-anchor="middle" font-size="12" fill="#57534e">${escape(s.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly income against spending, June to November 2026" class="chart">
  <line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="#d6d3d1" stroke-width="1"/>
  ${bars}${labels}
</svg>`;
}

// Where the month's spending went, as a donut with a legend beside it.
export function donutChart(rows) {
  const total = rows.reduce((sum, r) => sum + r.spent, 0);
  const W = 220;
  const H = 220;
  const cx = W / 2;
  const cy = H / 2;
  const r = 78;
  const inner = 48;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="No spending yet this month" class="chart"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e7e5e4" stroke-width="30"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" fill="#57534e">No spending</text></svg>`;
  }
  let angle = -90;
  let slices = '';
  for (const row of rows) {
    if (row.spent <= 0) continue;
    const sweep = (row.spent / total) * 360;
    const a0 = (angle * Math.PI) / 180;
    const a1 = ((angle + sweep) * Math.PI) / 180;
    const large = sweep > 180 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    slices += `<path d="M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}" fill="none" stroke="${row.color}" stroke-width="30"><title>${escape(row.label)}: $${row.spent.toLocaleString('en-US')} (${row.share}%)</title></path>`;
    angle += sweep;
  }
  const hole = `<circle cx="${cx}" cy="${cy}" r="${inner}" fill="#fffdf8"/>`;
  const label = `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="13" fill="#78716c">Spent in Nov</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="17" font-weight="700" fill="#1c1917">$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Spending by category, November 2026" class="chart">${slices}${hole}${label}</svg>`;
}
