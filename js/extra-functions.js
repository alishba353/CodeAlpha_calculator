// Theme, sound, full screen, copy and keyboard
let sound = store.get('sound', false), audio;
function setTheme(t) { document.documentElement.dataset.theme = t; store.set('theme', t); }
setTheme(store.get('theme', 'dark'));
$('#themeBtn').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
const soundLabel = () => $('#soundBtn').textContent = `Sound: ${sound ? 'on' : 'off'}`;
$('#soundBtn').onclick = () => { sound = !sound; store.set('sound', sound); soundLabel(); };
soundLabel();
document.addEventListener('click', e => {
  if (!sound || !e.target.closest('button')) return;
  audio ||= new AudioContext();
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = 520; g.gain.value = .05; o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + .04);
});
$('#fullBtn').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch(() => toast('Full screen is not available'));
$('#copy').onclick = async () => {
  const text = $('#result').textContent;
  if (!text) return toast('Calculate a result first');
  try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy is blocked by the browser'); }
};
const keymap = { Enter: '=', '=': '=', Backspace: 'DEL', Escape: 'AC', '*': '×', '/': '÷', '-': '−', s: 'sin(', c: 'cos(', t: 'tan(', l: 'log(', n: 'ln(', r: '√(', p: 'π' };
document.addEventListener('keydown', e => {
  if (e.altKey) {
    const v = { 1: 'simple', 2: 'scientific', h: 'history' }[e.key];
    if (v) { e.preventDefault(); show(v); }
    return;
  }
  if (e.ctrlKey || e.metaKey || !['simple', 'scientific'].includes(state.view)) return;
  const k = keymap[e.key] || (/^[\d.+^()!%e]$/.test(e.key) && e.key);
  if (k) { e.preventDefault(); press(k); }
});
