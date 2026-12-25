// Menú para comprar o elegir, igual para todo: tienda, nevera, cajas, roles, qué decirle a alguien... Archivo de A.
// Una novedad lo enseña con el gancho `menu(s, me)` (ver features/index.js) y el servidor recibe lo elegido en `pick`.
// Puede llevar pestañas (`tabs`: [{ icon, name, on, hot, go }]), `first` (sale antes que los demás) y `onClose`. Una opción con `look` no se elige, pero se lee bien.
// Con `shop: { money, note }` es una tienda: ventana grande con tarjetas. Cada opción puede llevar `gain` (lo que mejora), `state` ('buy', 'own', 'lock', 'poor', 'look') y `foot` (qué hacer).
// Los textos se ponen como texto, nunca como HTML: aquí los nombres de jugadores son seguros.
import { menu } from './features/index.js';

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
  const { shop } = now; box.classList.toggle('wide', !!now.tabs); box.classList.toggle('shop', !!shop);
  const tabs = el('div', 'tabs');
  for (const t of now.tabs ?? []) {
    const b = el('button', `${t.on ? 'me' : ''}${t.hot ? ' hot' : ''}${t.done ? ' done' : ''}`, t.icon); b.title = t.name;
    if (t.on || shop) b.append(el('small', '', t.name));
    b.onclick = () => { t.go(); b.blur(); };
    tabs.append(b);
  }
  const list = el('div', 'opts'); if (shop) list.style.setProperty('--n', Math.max(3, Math.min(4, now.options.length)));
  now.options.forEach((o, i) => {
    if (shop) { list.append(cardOf(o, i, shop.money)); return; }
    const b = el('button', o.on ? 'me' : o.look ? 'look' : ''); b.disabled = !!o.off;
    const price = o.price === undefined ? '' : ` · ${o.price} $`;
    b.append(el('kbd', '', i + 1), el('em', '', o.icon ?? ''), el('b', '', o.name + price), el('small', '', o.off || o.text || ''));
    b.onclick = () => { choose(i); b.blur(); };
    list.append(b);
  });
  box.replaceChildren(x, el('h3', '', now.title), ...(shop ? [el('div', 'purse', `🪙 ${shop.money} $`)] : []), ...(now.text ? [el('p', shop?.note ? 'note' : '', now.text)] : []), ...(now.tabs ? [tabs] : []), list);
}

/** Tarjeta de una tienda: qué es, qué mejora, cuánto cuesta y qué falta para tenerlo */
function cardOf(o, i, money) {
  const b = el('button', o.state); b.disabled = !!o.off;
  const price = o.price === undefined || o.state === 'own' ? [] : [el('strong', money >= o.price ? 'yes' : 'no', `${o.price} $`)];
  b.append(...(o.state === 'buy' ? [el('kbd', '', i + 1)] : []), ...price, el('em', '', o.icon ?? ''), el('b', '', o.name), el('small', '', o.text ?? ''), ...(o.gain ? [el('u', '', o.gain)] : []));
  if (o.state === 'poor') { const bar = el('div', 'save'), part = el('i', ''); part.style.width = `${Math.min(100, money / o.price * 100)}%`; bar.append(part); b.append(bar); }
  b.append(el('span', 'foot', o.foot ?? ''));
  b.onclick = () => { choose(i); b.blur(); };
  return b;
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
export function nextTab() { const { tabs } = now ?? {}; if (tabs) tabs[(tabs.findIndex((t) => t.on) + 1) % tabs.length].go(); }
export function closeMenu() { if (now) { now.onClose?.(); closed.add(now.id); now = null; key = ''; box.style.display = 'none'; } }
