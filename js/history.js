// Storage, history and favorites
const $ = s => document.querySelector(s);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('calc_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('calc_' + k, JSON.stringify(v)); } catch {} }
};
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('on'), 1800);
}
function button(text, onClick, cls = '') {
  const b = document.createElement('button'); b.textContent = text; b.className = cls; b.onclick = onClick; return b;
}
function saveItem(list, item) {
  const items = store.get(list, []);
  if (list === 'favorites' && items.some(f => f.e === item.e)) return toast('Already in favorites');
  store.set(list, [item, ...items].slice(0, 200)); renderList(list);
  if (list === 'favorites') toast('Saved to favorites');
}
function renderList(list) {
  const ul = $(`#${list}List`), items = store.get(list, []);
  ul.replaceChildren(...items.map((item, n) => {
    const li = document.createElement('li');
    const use = button(`${item.e} = ${item.r}`, () => reuse(item), 'use');
    const when = document.createElement('small'); when.textContent = item.d; use.append(when);
    li.append(use);
    if (list === 'history') li.append(button('★', () => saveItem('favorites', item)));
    li.append(button('Delete', () => { items.splice(n, 1); store.set(list, items); renderList(list); }));
    return li;
  }));
  if (!items.length) ul.textContent = list === 'history' ? 'No calculations yet. Results appear here after you press =.' : 'No favorites yet. Press ★ to save one.';
}
