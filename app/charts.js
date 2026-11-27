// charts.js — small SVG chart builders, no library. One clear job: turn numbers
// into inline SVG strings the views drop into the page. No network, no canvas.

/** Donut of spending by category. rows: [{label, spent, color}]. */
export function donut(rows, size = 220) {
  const total = rows.reduce((s, r) => s + r.spent, 0);
  const cx = size / 2, cy = size / 2, r = size / 2 - 14, stroke = 26;
  const circ = 2 * Math.PI * r;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="No spending yet">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e5e0d5" stroke-width="${stroke}"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#6b655a">No spending</text></svg>`;
  }
  let offset = 0;
  const arcs = rows.filter((row) => row.spent > 0).map((row) => {
    const frac = row.spent / total;
    const len = Math.max(frac * circ - 2, 0.5);
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${row.color}" stroke-width="${stroke}"
      stroke-dasharray="${len.toFixed(1)} ${(circ - len).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}"/>`;
    offset += frac * circ;
    return el;
  }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category">
    <g transform="rotate(-90 ${cx} ${cy})">${arcs}</g>
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="26" font-weight="700" fill="#243026">${'$' + Math.round(total).toLocaleString('en-US')}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="12" fill="#6b655a">spent this month</text></svg>`;
}

/** Vertical bars: monthly totals. bars: [{label, value}], highlightIndex marks the shown month. */
export function barsVertical(bars, width = 560, height = 220, highlightIndex = -1) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  const padL = 58, padB = 28, padT = 26;
  const innerW = width - padL - 12, innerH = height - padT - padB;
  const slot = innerW / bars.length;
  const bw = Math.min(64, slot * 0.55);
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${y}" x2="${width - 12}" y2="${y}" stroke="#e8e2d4" stroke-width="1"/>
      <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#8a8378">$${Math.round((max * f) / 100) * 100}</text>`;
  }).join('');
  const rects = bars.map((b, i) => {
    const h = Math.max((b.value / max) * innerH, 2);
    const x = padL + slot * i + (slot - bw) / 2;
    const y = padT + innerH - h;
    const fill = i === highlightIndex ? '#2f6b4f' : '#9db98a';
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${fill}"/>
      <text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="600" fill="#243026">$${Math.round(b.value).toLocaleString('en-US')}</text>
      <text x="${(x + bw / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="12" fill="#6b655a">${b.label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Monthly spending bars">${grid}${rects}</svg>`;
}

/** Horizontal budget bars are plain HTML in views.js; this helper only scales a
 *  spent-vs-budget bar as an inline SVG so it stays crisp at any width. */
export function budgetBar(spent, budget, color, width = 260, height = 10) {
  const frac = budget > 0 ? Math.min(spent / budget, 1) : 0;
  const over = spent > budget;
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="${Math.round(frac * 100)} percent of budget used">
    <rect x="0" y="0" width="${width}" height="${height}" rx="5" fill="#ece7db"/>
    <rect x="0" y="0" width="${(frac * width).toFixed(1)}" height="${height}" rx="5" fill="${over ? '#b4552d' : color}"/>
    ${over ? `<rect x="${width - 3}" y="0" width="3" height="${height}" fill="#b4552d"/>` : ''}</svg>`;
}
