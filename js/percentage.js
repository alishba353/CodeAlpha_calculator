// Percentage mode
function percent(mode, a, b) {
  if (mode !== 'of' && (mode === 'what' ? b : a) === 0) throw Error('Cannot divide by zero');
  return mode === 'of' ? a / 100 * b : mode === 'what' ? a / b * 100 : (mode === 'up' ? b - a : a - b) / Math.abs(a) * 100;
}
function calculatePercentage() {
  const mode = $('#pMode').value, a = $('#pA').value, b = $('#pB').value, out = $('#pOut');
  out.className = ''; out.dataset.value = '';
  try {
    if (a === '' || b === '') throw Error('Enter both numbers');
    const v = percent(mode, +a, +b);
    if (!Number.isFinite(v)) throw Error('Number is too large');
    if (mode === 'up' && v < 0) throw Error('B is lower than A. Choose % decrease');
    if (mode === 'down' && v < 0) throw Error('B is higher than A. Choose % increase');
    const r = fmt(v) + (mode === 'of' ? '' : '%');
    out.textContent = out.dataset.value = r;
    const e = { of: `${a}% of ${b}`, up: `Increase from ${a} to ${b}`, down: `Decrease from ${a} to ${b}`, what: `${a} as % of ${b}` }[mode];
    return { e, r, p: { mode, a, b }, d: new Date().toLocaleString() };
  } catch (err) { out.className = 'error'; out.textContent = err.message; }
}
if (typeof module !== 'undefined') module.exports = { percent };
