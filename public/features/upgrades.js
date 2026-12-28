// Compras: pantalla. El puesto de la plaza y el menú de mejoras, con una pestaña por sitio, que se abre con la T desde cualquier lado. Tareas C14 y C22.
import { room, roomOf } from '../../shared/rooms/index.js';
import { TABS, TOOLS, UPGRADES, atTools, canBuy, lvl, needs, nextSpots, toolPrice, topOf } from '../../shared/features/upgrades.js';
import { LOOKS } from '../looks/index.js';

const SITES = TABS.map((t) => (t.room ? { ...t, icon: room(t.room).icon, name: room(t.room).name } : t));
const IDS = Object.keys(UPGRADES), PLAZA = `${room('town').icon} ${room('town').name}`;
const NEWS = 9000; // milisegundos que se recuerda dónde está lo último que habéis comprado
let stand = null, had = null, bought = '', until = 0;
let open = false, fresh = false, tab = 'temple'; // open: abierto con la T; fresh: recién abierto, empieza por la pestaña de tu zona

export function openShop() { open = fresh = true; }
const canLook = (s) => s.phase === 'play' && ['dawn', 'work'].includes(s.part);
const buyable = (s) => IDS.filter((id) => toolPrice(s, id) !== null && !needs(s, id));
const afford = (s, id) => toolPrice(s, id) <= s.money;

/** Una fila: qué es, en qué nivel va, qué da ahora, qué dará y el botón */
function row(s, me, id) {
  const { icon, name, text, say, levels = [1] } = UPGRADES[id], n = lvl(s, id), price = toolPrice(s, id), first = needs(s, id);
  const o = { id, icon, name, text, pips: [n, topOf(id)], now: n ? say(levels[n - 1]) : '', gain: price === null ? '' : say(levels[n]) };
  if (price === null) return { ...o, state: 'own', off: 'x', foot: '✅ Al máximo' };
  if (first) return { ...o, price, state: 'lock', off: 'x', foot: `🔒 Antes: ${UPGRADES[first].name}` };
  if (!afford(s, id)) return { ...o, price, state: 'poor', off: 'x', foot: `Faltan ${price - s.money} $` };
  return canBuy(me, s) ? { ...o, price, state: 'buy' } : { ...o, price, state: 'far', off: 'x', foot: `Os llega: en ${PLAZA}` };
}
/** Todo lo comprado, para fijarse en si hay algo nuevo, lo haya comprado quien lo haya comprado */
const bag = (s) => IDS.map((id) => lvl(s, id));
function notice(s) {
  const has = bag(s), i = had ? has.findIndex((n, k) => n > had[k]) : -1;
  if (i >= 0) { bought = IDS[i]; until = performance.now() + NEWS; }
  if (had && has.some((n, k) => n < had[k])) until = 0; // partida nueva
  had = has;
}
function make(M) {
  const { x, z, w, d } = TOOLS, look = LOOKS.town?.stall(TOOLS, 'tools'), g = look ?? M.box(w - 0.1, 0.7, d - 0.1, '#5f7fa8', x, 0.35, z);
  if (look) look.position.set(x, 0, z);
  else g.add(M.box(w, 0.16, d, '#FFF1D0', 0, 0.35, 0), M.box(w, 0.14, 0.7, '#5f7fa8', 0, 1.4, -0.2));
  if (!look) for (const s of [-1, 1]) g.add(M.cyl(0.05, 0.05, 1, '#a8693f', s * (w / 2 - 0.15), 0.9, -0.4));
  // martillo y olla de muestra
  const handle = M.cyl(0.04, 0.04, 0.5, '#a8693f', -0.35, 0.48, 0.2); handle.rotation.z = Math.PI / 2;
  const show = [handle, M.box(0.16, 0.16, 0.34, '#7c8796', -0.6, 0.5, 0.2), M.cyl(0.24, 0.19, 0.26, '#3a3350', 0.4, 0.56, 0.15)];
  if (look) for (const o of show) o.position.y += 0.35; // el puesto nuevo se apoya en el suelo; el de siempre, a media altura
  g.add(...show);
  return g;
}

// huecos marcados en el suelo donde irá lo siguiente que se compre
const holes = new Map(); // mueble -> dibujo
function hole(M, { x, z, w, d }) {
  const g = M.box(w - 0.1, 0.02, d - 0.1, '#2b1f3a', x, 0.05, z, 0.35), line = '#FFD98A'; g.castShadow = false;
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(M.box(0.4, 0.03, 0.07, line, a * (w / 2 - 0.25), 0.02, b * (d / 2 - 0.08), 0.6), M.box(0.07, 0.03, 0.4, line, a * (w / 2 - 0.08), 0.02, b * (d / 2 - 0.25), 0.6));
  return g;
}
function drawHoles({ s, scene, M, sign }) {
  const list = s.phase === 'play' && !s.mod.tutorial ? nextSpots(s) : [];
  for (const [st, g] of holes) g.visible = list.includes(st);
  list.forEach((st, i) => {
    if (!holes.has(st)) { const g = hole(M, st); holes.set(st, g); scene.add(g); }
    if (list.findIndex((q) => q.zone === st.zone) !== i) return; // un solo cartel por compra
    const price = toolPrice(s, st.zone), prog = s.mod.upgrades.prog[st.zone] ?? 0;
    sign('hole-' + st.zone, `<i>${UPGRADES[st.zone].icon} <span class="${price <= s.money ? 'g' : 'r'}">+ ${price} $</span></i>${prog ? `<div class="bar"><b style="width:${Math.min(100, prog * 100)}%"></b></div>` : ''}`, st.x, 0.4, st.z);
  });
}

export default {
  menu(s, me) {
    if (!canLook(s) || !(open || atTools(me, s))) return null;
    if (fresh) { const { id, wild } = roomOf(me), to = wild ? 'wild' : id; if (SITES.some((t) => t.id === to)) tab = to; fresh = false; }
    const tabs = SITES.map((t) => {
      const mine = IDS.filter((id) => UPGRADES[id].tab === t.id);
      return { icon: t.icon, name: t.name, on: t.id === tab, hot: mine.some((id) => buyable(s).includes(id) && afford(s, id)), have: mine.reduce((n, id) => n + lvl(s, id), 0), total: mine.reduce((n, id) => n + topOf(id), 0), go: () => { tab = t.id; } };
    });
    return {
      first: open, title: 'Mejoras', tabs, shop: { money: s.money, note: !canBuy(me, s) },
      text: canBuy(me, s) ? 'Clic o número: comprar un nivel · Tab: otra pestaña' : `Aquí solo se mira. Para comprar, id a ${PLAZA} durante la jornada`,
      options: IDS.filter((id) => UPGRADES[id].tab === tab).map((id) => row(s, me, id)), onClose: () => { open = false; },
    };
  },

  hud(s) {
    if (!s || !canLook(s)) return '';
    const n = IDS.reduce((a, id) => a + lvl(s, id), 0), have = `🛒 <kbd>T</kbd> mejoras${n ? ` <small>(${n})</small>` : ''}`;
    if (performance.now() < until) { const { name, tab: id } = UPGRADES[bought], t = SITES.find((q) => q.id === id), k = lvl(s, bought); return `${have}<br><span class="g">¡${name}${topOf(bought) > 1 ? ` nivel ${k}` : ''}!</span> <small>${t.icon} ${t.name}</small>`; }
    // la primera compra, guiada: sale en cuanto llega el dinero
    if (!n && buyable(s).some((id) => afford(s, id))) return `${have}<br><span class="g">¡Ya os llega para algo!</span><br><small>Miradlo con la T y compradlo en ${PLAZA}</small>`;
    return have;
  },

  draw({ s, scene, M, sign }) {
    drawHoles({ s, scene, M, sign });
    if (!stand) scene.add(stand = make(M));
    notice(s);
    if (!canLook(s)) open = false;
    const left = buyable(s);
    sign('tools', `<i>🛒 Mejoras<br>${left.length ? `Desde ${Math.min(...left.map((id) => toolPrice(s, id)))} $` : 'Ya lo tenéis todo'}</i>`, TOOLS.x, 2.5, TOOLS.z);
  },
};
