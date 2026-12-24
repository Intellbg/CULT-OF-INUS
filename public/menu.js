// Menú para comprar o elegir, igual para todo: tienda, nevera, cajas, roles, qué decirle a alguien... Archivo de A.
// Una novedad lo enseña con el gancho `menu(s, me)` (ver features/index.js) y el servidor recibe lo elegido en `pick`.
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
  now = all.find((m) => !closed.has(m.id)) ?? null;
  const k = JSON.stringify(now);
  if (k === key) return;
  key = k; box.style.display = now ? 'block' : 'none';
  if (!now) return;
  const x = el('button', 'x', '✕'); x.title = 'Cerrar (Esc)'; x.onclick = closeMenu;
  const list = el('div', 'opts');
  now.options.forEach((o, i) => {
    const b = el('button', o.on ? 'me' : ''); b.disabled = !!o.off;
    const price = o.price === undefined ? '' : ` · ${o.price} $`;
    b.append(el('kbd', '', i + 1), el('em', '', o.icon ?? ''), el('b', '', o.name + price), el('small', '', o.off || o.text || ''));
    b.onclick = () => { choose(i); b.blur(); };
    list.append(b);
  });
  box.replaceChildren(x, el('h3', '', now.title), ...(now.text ? [el('p', '', now.text)] : []), list);
}

/** Elige la opción n (0 = la primera). Devuelve false si no hay menú abierto */
export function choose(n) {
  if (!now) return false;
  const o = now.options[n];
  if (o && !o.off) send(`${now.id}:${o.id}`);
  return true;
}
export function closeMenu() { if (now) { closed.add(now.id); now = null; key = ''; box.style.display = 'none'; } }
