// Menú para comprar o elegir, igual para todo: tienda, nevera, cajas, roles, qué decirle a alguien... Archivo de A.
// Una novedad lo enseña con el gancho `menu(s, me)` (ver features/index.js) y el servidor recibe lo elegido en `pick`.
// Puede llevar pestañas (`tabs`: [{ icon, name, on, hot, go }]), `first` (sale antes que los demás) y `onClose`. Una opción con `look` no se elige, pero se lee bien.
// Con `cards: true` las opciones son cartas grandes: `pips` ([nivel, máximo]), `next` (lo que viene después) y `who` (quién la tiene ya).
// Con `tree` es un árbol de mejoras: { money, have, total, note, sel, branches: [{ icon, name, on, pips, go, nodes }] }. Cada nodo es una opción con
// `state` ('buy', 'own', 'lock', 'poor', 'far', 'look'), `gain` (lo que mejora), `foot` (qué falta), `link`/`lit` (unido al anterior) y `go` (verlo).
// Los textos se ponen como texto, nunca como HTML: aquí los nombres de jugadores son seguros.
import { menu } from './features/index.js';
import { COLORS } from '../shared/balance.js';

const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const box = el('div', 'card'); box.id = 'menu';
const closed = new Set(); // los que ha cerrado: vuelven a salir la próxima vez que toquen
let now = null, key = '', send = () => {};

/** `onPick(accion)` recibe lo que hay que mandar al servidor */
export function initMenu(onPick) { send = onPick; document.body.append(box); }

export function updateMenu(s, me) {
  const all = me && !s.vote ? menu(s, me) : [];
  for (const id of closed) if (!all.some((m) => m.id === id)) closed.delete(id);
  const free = all.filter((m) => !closed.has(m.id));
  now = free.find((m) => m.first) ?? free[0] ?? null;
  const k = JSON.stringify(now);
  if (k === key) return;
  key = k; box.style.display = now ? 'block' : 'none';
  if (!now) return;
  const x = el('button', 'x', '✕'); x.title = 'Cerrar (Esc)'; x.onclick = closeMenu;
  const { tree, cards } = now; box.classList.toggle('wide', !!now.tabs); box.classList.toggle('tree', !!tree); box.classList.toggle('cards', !!cards);
  if (tree) { box.replaceChildren(x, ...treeOf(now, tree)); return; }
  const tabs = el('div', 'tabs');
  for (const t of now.tabs ?? []) {
    const b = el('button', `${t.on ? 'me' : ''}${t.hot ? ' hot' : ''}`, t.icon); b.title = t.name;
    if (t.on) b.append(el('small', '', t.name));
    b.onclick = () => { t.go(); b.blur(); };
    tabs.append(b);
  }
  const list = el('div', 'opts'); if (cards) list.style.setProperty('--n', now.options.length);
  now.options.forEach((o, i) => {
    const b = el('button', o.on ? 'me' : o.look ? 'look' : ''); b.disabled = !!o.off;
    const price = o.price === undefined ? '' : ` · ${o.price} $`;
    b.append(el('kbd', '', i + 1), el('em', '', o.icon ?? ''), el('b', '', o.name + price), el('small', '', o.off || o.text || ''));
    if (cards) extras(b, o);
    b.onclick = () => { choose(i); b.blur(); };
    list.append(b);
  });
  box.replaceChildren(x, el('h3', '', now.title), ...(now.text ? [el('p', '', now.text)] : []), ...(now.tabs ? [tabs] : []), list);
}

/** Rombos de nivel: los conseguidos, el que toca ahora y los que faltan */
function pipsOf([n, max], next = false) {
  const p = el('div', 'pips');
  for (let i = 0; i < max; i++) p.append(el('i', i < n ? 'on' : next && i === n ? 'new' : ''));
  return p;
}
function extras(b, o) {
  if (o.pips) b.children[2].after(pipsOf(o.pips, true));
  if (o.next) b.append(el('small', 'next', o.next));
  if (o.who?.length) { const w = el('div', 'who'); for (const p of o.who) { const n = el('span', '', `● ${p.name}`); n.style.color = COLORS[p.slot]; w.append(n); } b.append(w); }
}
function treeOf(menu, t) {
  const rows = el('div', 'branches');
  for (const q of t.branches) {
    const c = el('div', q.on ? 'branch on' : 'branch'); c.onclick = q.go;
    c.append(el('b', '', `${q.icon} ${q.name}`), pipsOf(q.pips));
    q.nodes.forEach((o, i) => {
      const b = el('button', ['node', o.state, o.id === t.sel.id && 'sel', o.link && 'link', o.lit && 'lit'].filter(Boolean).join(' ')); b.title = o.name;
      if (q.on && o.state === 'buy') b.append(el('kbd', '', i + 1));
      b.append(el('em', '', o.icon), el('small', '', o.state === 'own' ? '✓' : o.state === 'lock' ? '🔒' : o.price === undefined ? 'ver' : `${o.price} $`));
      b.onclick = (e) => { e.stopPropagation(); o.go(); b.blur(); };
      c.append(b);
    });
    rows.append(c);
  }
  // abajo, el elegido: qué es, qué mejora y el botón
  const o = t.sel, d = el('div', 'detail'), what = el('div', ''), act = el('div', 'act');
  what.append(el('b', '', o.name), el('small', '', o.text ?? ''), ...(o.gain ? [el('u', '', o.gain)] : []));
  if (o.state === 'buy') { const b = el('button', 'go', `Comprar · ${o.price} $`); b.onclick = () => { send(`${menu.id}:${o.id}`); b.blur(); }; act.append(b); } else act.append(el('span', '', o.foot ?? ''));
  if (o.state === 'poor') { const bar = el('div', 'save'), part = el('i', ''); part.style.width = `${Math.min(100, t.money / o.price * 100)}%`; bar.append(part); act.append(bar); }
  d.append(el('em', '', o.icon), what, act);
  return [el('h3', '', menu.title), el('div', 'purse', `🪙 ${t.money} $`), el('div', 'count', `${t.have}/${t.total} mejoras`), el('p', t.note ? 'note' : '', menu.text), rows, d];
}

/** Elige la opción n (0 = la primera). Devuelve false si no hay menú abierto */
export function choose(n) {
  if (!now) return false;
  const o = now.options[n];
  if (o && !o.off) send(`${now.id}:${o.id}`);
  return true;
}
/** Abre o cierra el menú de una novedad con una tecla; `open` es lo que hace esa novedad para enseñarlo */
export function toggleMenu(id, open) { if (now?.id === id) closeMenu(); else { closed.delete(id); open(); } }
/** Pasa a la pestaña siguiente, si las hay */
export function nextTab() { const tabs = now?.tree?.branches ?? now?.tabs; if (tabs) tabs[(tabs.findIndex((t) => t.on) + 1) % tabs.length].go(); }
export function closeMenu() { if (now) { now.onClose?.(); closed.add(now.id); now = null; key = ''; box.style.display = 'none'; } }
