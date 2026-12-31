// Modes, keypad, memory, popups, theme, sound, copy and keyboard
const state = { expr: '', done: false, mode: 'simple', memory: store.get('memory', 0), deg: store.get('deg', true) };

function setMode(mode) {
  state.mode = mode; store.set('mode', mode);
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
  $('#percent').hidden = mode !== 'percentage'; $('#calc').hidden = mode === 'percentage';
  $('#sci').hidden = $('#angle').hidden = mode !== 'scientific';
}
function setResult(text, value = '', cls = '') { const r = $('#result'); r.textContent = text; r.dataset.value = value; r.className = cls; }
function update() {
  $('#expr').textContent = state.expr || '0';
  $('#angle').textContent = state.deg ? 'DEG' : 'RAD';
  $('#mem').textContent = state.memory ? `Memory: ${fmt(state.memory)}` : '';
  if (state.done) return;
  try { setResult(state.expr ? fmt(evaluate(state.expr, state.deg)) : '', '', 'preview'); } catch { setResult(''); }
}
function input(value) {
  if (state.done) { // an operator continues from the result
    const after = /^([+−×÷^%!²³E]|mod)/.test(value);
    state.expr = after ? $('#result').dataset.value : '';
    if (state.expr.startsWith('-')) state.expr = `(${state.expr})`;
    state.done = false;
  }
  state.expr += value; update();
}
function equals() {
  if (!state.expr) return;
  try {
    const r = fmt(evaluate(state.expr, state.deg));
    setResult(r, r); state.done = true;
    saveItem('history', { e: state.expr, r, d: new Date().toLocaleString() });
  } catch (err) { setResult(err.message, '', 'error'); state.done = true; $('#result').dataset.value = ''; }
}
const actions = {
  AC() { state.expr = ''; state.done = false; },
  DEL() { state.done = false; state.expr = state.expr.replace(/(asin\(|acos\(|atan\(|sin\(|cos\(|tan\(|log\(|ln\(|abs\(|mod|.)$/, ''); },
  '+/−'() { const e = state.expr; state.expr = !e ? '−' : e === '−' ? '' : e.startsWith('−(') && e.endsWith(')') ? e.slice(2, -1) : `−(${e})`; state.done = false; }
};
function press(k) {
  if (k === '=') return equals();
  if (actions[k]) { actions[k](); update(); } else input(k);
}
function reuse(item) {
  document.querySelectorAll('dialog[open]').forEach(d => d.close());
  if (item.p) {
    setMode('percentage'); $('#pMode').value = item.p.mode; $('#pA').value = item.p.a; $('#pB').value = item.p.b;
    return calculatePercentage();
  }
  setMode(/[a-z√∛^²³!()πE]/.test(item.e) ? 'scientific' : 'simple');
  state.expr = item.e; state.done = false; update();
}
function memory(op) {
  if (op === 'MR') { if (state.done) actions.AC(); return input(state.memory < 0 ? `(${fmt(state.memory)})` : fmt(state.memory)); }
  if (op === 'MC') state.memory = 0;
  else try { state.memory += (op === 'M+' ? 1 : -1) * evaluate(state.expr || '0', state.deg); } catch (err) { return toast(err.message); }
  store.set('memory', state.memory); toast(op === 'MC' ? 'Memory cleared' : 'Memory updated'); update();
}
async function copy(text) {
  if (!text) return toast('Press = first');
  try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy is blocked by the browser'); }
}

'AC DEL % ÷ 7 8 9 × 4 5 6 − 1 2 3 + +/− 0 . ='.split(' ').forEach(k =>
  $('#keys').append(button(k, () => press(k), k === '=' ? 'eq' : /\d|\./.test(k) ? '' : 'op')));
'sin|sin( cos|cos( tan|tan( sin⁻¹|asin( cos⁻¹|acos( tan⁻¹|atan( x²|² x³|³ xʸ|^ √|√( ∛|∛( 1/x|^(−1) n!|! |x||abs( log|log( ln|ln( π e ( ) EXP|E mod'.split(' ').forEach(k => {
  const [label, value] = k === '|x||abs(' ? ['|x|', 'abs('] : k.split('|');
  $('#sci').append(button(label, () => input(value || label)));
});
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => memory(b.dataset.m));
document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => $('#' + b.dataset.open).showModal());
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
document.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => { store.set(b.dataset.clear, []); renderList(b.dataset.clear); });
$('#angle').onclick = () => { state.deg = !state.deg; store.set('deg', state.deg); state.done = false; update(); };
$('#copy').onclick = () => copy($('#result').dataset.value);
$('#fav').onclick = () => { try { saveItem('favorites', { e: state.expr || '0', r: fmt(evaluate(state.expr || '0', state.deg)), d: new Date().toLocaleString() }); } catch (err) { toast(err.message); } };
$('#pGo').onclick = () => { const item = calculatePercentage(); if (item) saveItem('history', item); };
$('#pFav').onclick = () => { const item = calculatePercentage(); if (item) saveItem('favorites', item); };
$('#pCopy').onclick = () => copy($('#pOut').dataset.value);
$('#percent').oninput = () => { $('#pOut').textContent = $('#pOut').dataset.value = ''; };

function setTheme(t) { document.documentElement.dataset.theme = t; store.set('theme', t); }
setTheme(store.get('theme', 'dark'));
$('#themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
let sound = store.get('sound', true);
const click = new Audio('assets/sounds/click.wav'); click.volume = .4;
const soundLabel = () => $('#soundBtn').textContent = `Sound: ${sound ? 'on' : 'off'}`;
$('#soundBtn').onclick = () => { sound = !sound; store.set('sound', sound); soundLabel(); };
document.addEventListener('click', e => { if (sound && e.target.closest('button')) { click.currentTime = 0; click.play().catch(() => {}); } });

const keymap = { Enter: '=', '=': '=', Backspace: 'DEL', Escape: 'AC', '*': '×', '/': '÷', '-': '−' };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (state.mode === 'percentage') { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') $('#pGo').click(); return; }
  const k = keymap[e.key] || (/^[\d.+^()!%]$/.test(e.key) && e.key);
  if (k) { e.preventDefault(); press(k); }
});
soundLabel(); renderList('history'); renderList('favorites'); setMode(store.get('mode', 'simple')); update();
