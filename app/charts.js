// NestEgg charts: hand-drawn canvas charts, no libraries.
// drawCashFlow(canvas, months) draws grouped income/spending bars.
// drawDonut(canvas, slices) draws a category share donut with a legend.

function setupCanvas(canvas, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  const height = cssHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

function moneyShort(n) {
  if (n >= 1000) return '$' + (n / 1000).toFixed(1) + 'k';
  return '$' + Math.round(n);
}

export function drawCashFlow(canvas, months) {
  // months: [{ label, income, spending }]
  const { ctx, width, height } = setupCanvas(canvas, 260);
  const padL = 52, padR = 12, padT = 18, padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = Math.max(...months.map(m => Math.max(m.income, m.spending)), 1000);
  const top = Math.ceil(max / 1000) * 1000;

  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#6b7a72';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = (top * i) / 4;
    const y = padT + plotH - (plotH * i) / 4;
    ctx.fillText(moneyShort(v), padL - 8, y);
    ctx.strokeStyle = i === 0 ? '#c9c0a8' : '#e9e2cf';
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(width - padR, y); ctx.stroke();
  }

  const slot = plotW / months.length;
  const barW = Math.min(26, slot / 4);
  months.forEach((m, i) => {
    const cx = padL + slot * i + slot / 2;
    const ih = (m.income / top) * plotH;
    const sh = (m.spending / top) * plotH;
    ctx.fillStyle = '#1e5c46';
    ctx.fillRect(cx - barW - 3, padT + plotH - ih, barW, ih);
    ctx.fillStyle = '#c65a35';
    ctx.fillRect(cx + 3, padT + plotH - sh, barW, sh);
    ctx.fillStyle = '#22302a';
    ctx.textAlign = 'center';
    ctx.fillText(m.label, cx, height - 10);
  });
}

export function drawDonut(canvas, slices) {
  // slices: [{ label, value, color }] — values already filtered to > 0.
  const { ctx, width, height } = setupCanvas(canvas, 260);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 14;
  const inner = outer * 0.58;
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) {
    ctx.fillStyle = '#6b7a72';
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No spending in this month yet.', cx, cy);
    return;
  }
  let angle = -Math.PI / 2;
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, outer, angle, angle + sweep);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    angle += sweep;
  }
  // Punch the hole.
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(cx, cy, inner, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // Centre label.
  ctx.fillStyle = '#22302a';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Total spent', cx, cy - 8);
  ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy + 16);
}
