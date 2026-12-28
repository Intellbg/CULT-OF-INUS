// Compras: pantalla. El puesto de la plaza y el árbol de mejoras (ramas y nodos; se pinta en public/menu.js), que se abre con la T desde cualquier sitio. Tareas C14 y C22.
import { BAL } from '../../shared/balance.js';
import { room, roomOf } from '../../shared/rooms/index.js';
import { PRAYER } from '../../shared/features/pray.js';
import { STORES } from '../../shared/features/storage.js';
import { orderPrice } from '../../shared/features/temple.js';
import { TEMPLE, TOOLS, UPGRADES, atTools, canBuy, needs, owns, toolPrice } from '../../shared/features/upgrades.js';
import { zonePrice } from '../../shared/features/zones.js';
import { LOOKS } from '../looks/index.js';

const TABS = { ...Object.fromEntries(['temple', 'kitchen', 'garden', 'workshop'].map((id) => [id, { icon: room(id).icon, name: room(id).name }])), all: { icon: '🎒', name: 'Equipo' } };
const PLAZA = `${room('town').icon} ${room('town').name}`;
const NEWS = 9000; // milisegundos que se recuerda dónde está lo último que habéis comprado
let stand = null, had = null, bought = '', until = 0;
let open = false, fresh = false, tab = 'temple', seen = ''; // open: abierto con la T; fresh: recién abierto, empieza por la rama de tu zona; seen: la mejora que estás mirando

export function openShop() { open = fresh = true; }
const missing = (s) => Object.keys(UPGRADES).filter((id) => !owns(s, id));
const ready = (s) => missing(s).filter((id) => !needs(s, id)); // lo que ya se puede comprar, si hay dinero
const canLook = (s) => s.phase === 'play' && ['dawn', 'work'].includes(s.part);
const twice = (a, b, what) => `${a} → ${b} ${what}`;
/** Lo que cambia al comprarlo, con los números de verdad */
const GAIN = {
  pews: (s) => twice(s.seats, s.seats + 6, 'sitios'), altar: () => twice(PRAYER.zeal, PRAYER.zeal * TEMPLE.pray, '% de fe por segundo'), glass: () => `+${TEMPLE.calm * 60} s de paciencia por minuto`,
  fridge: () => `Guarda ${STORES.fridge.max} cosas`, bigpot: () => twice(BAL.potServings, BAL.potServings * 1.5, 'raciones'), safepot: () => twice(BAL.burnTime, BAL.burnTime * 2, 's sin quemarse'),
  amulet: () => `Pagan ${orderPrice('amulet')} $ por cada uno`, robe: () => `Pagan ${orderPrice('robe')} $ por cada una`, bag: () => '1 → 2 cosas cada uno', tray: () => '1 → 2 platos cada uno',
};
const lack = (s, price) => `Os falta${price - s.money === 1 ? '' : 'n'} ${price - s.money} $`;
/** Lo que se paga en su sitio y no en la plaza: aquí se ve, pero no se compra */
const PLACES = {
  workshop: { tab: 'workshop', name: 'Abrir el taller', text: 'Dentro hay una mesa de velas', gain: () => `Pagan ${orderPrice('candle')} $ por vela`, foot: '📍 Se paga en su puerta, con Espacio' },
  kitchen: { tab: 'kitchen', name: 'Abrir la cocina vieja', text: 'Un rincón más de la cocina', gain: () => '+1 olla', foot: '📍 Se paga allí mismo, con Espacio' },
  yard: { tab: 'garden', name: 'Abrir el patio', text: 'Un rincón más del huerto', gain: () => '+1 parcela', foot: '📍 Se paga allí mismo, con Espacio' },
};
const opened = (s, id) => !!s.mod.zones?.open[id];
const SEEDS = { id: 'seeds', icon: '🌰', name: 'Semillas', text: 'Se pagan una vez y siguen dando: antojos, túnicas y sopas con poderes', state: 'look', off: 'x', foot: `📍 Se compran en su puesto, en ${PLAZA}` };
/** Las mejoras de una rama, de arriba abajo */
function nodes(s, me, branch) {
  const here = canBuy(me, s);
  const list = Object.keys(UPGRADES).filter((id) => UPGRADES[id].tab === branch).map((id) => {
    const { icon, name, text, after } = UPGRADES[id], o = { id, icon, name, text, gain: GAIN[id]?.(s), link: !!after, lit: !!after && owns(s, after) };
    if (owns(s, id)) return { ...o, gain: '', state: 'own', off: 'x', foot: '✅ Ya es vuestro' };
    const price = toolPrice(s, id), first = needs(s, id);
    if (first) return { ...o, price, state: 'lock', off: 'x', foot: `🔒 ${price} $ · Antes: ${UPGRADES[first].name}` };
    if (s.money < price) return { ...o, price, state: 'poor', off: 'x', foot: lack(s, price) };
    return here ? { ...o, price, state: 'buy' } : { ...o, price, state: 'far', off: 'x', foot: `Os llega: id a ${PLAZA}` };
  });
  const places = Object.entries(PLACES).filter(([, q]) => q.tab === branch).map(([id, q]) => {
    const o = { id: `place-${id}`, icon: '🔑', name: q.name, text: q.text, gain: q.gain(), off: 'x' };
    return opened(s, id) ? { ...o, gain: '', state: 'own', foot: '✅ Ya está abierto' } : { ...o, price: zonePrice(s, id), state: 'look', foot: q.foot };
  });
  return [...(branch === 'workshop' ? [...places, ...list] : [...list, ...places]), ...(branch === 'garden' ? [SEEDS] : [])]
    .map((o) => ({ ...o, go: () => { tab = branch; seen = o.id; } }));
}
/** Se fija en si hay algo nuevo, lo haya comprado quien lo haya comprado */
function notice(s) {
  const has = s.mod?.upgrades?.has ?? [];
  if (had !== null && has.length > had) { bought = has.at(-1); until = performance.now() + NEWS; }
  if (had !== null && has.length < had) until = 0; // partida nueva
  had = has.length;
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

export default {
  menu(s, me) {
    if (!canLook(s) || !(open || atTools(me, s))) return null;
    if (fresh) { const { id } = roomOf(me); if (TABS[id]) tab = id; fresh = false; }
    const branches = Object.entries(TABS).map(([id, q]) => {
      const list = nodes(s, me, id), real = list.filter((o) => o.id !== 'seeds');
      return { ...q, on: id === tab, nodes: list, pips: [real.filter((o) => o.state === 'own').length, real.length], go: () => { tab = id; seen = ''; } };
    });
    const { nodes: list } = branches.find((q) => q.on), sum = (i) => branches.reduce((n, q) => n + q.pips[i], 0);
    // sin elegir nada, enseña lo primero que se puede comprar o, si no, lo que falta
    const sel = list.find((o) => o.id === seen) ?? list.find((o) => ['buy', 'far'].includes(o.state)) ?? list.find((o) => o.state !== 'own') ?? list[0];
    return {
      first: open, title: 'Árbol de mejoras',
      text: canBuy(me, s) ? 'Haced clic en una para verla · número: comprar · Tab: otra rama · cada compra encarece un poco las demás' : `Aquí solo se mira. Para comprar, id a ${PLAZA} durante la jornada`,
      tree: { money: s.money, note: !canBuy(me, s), have: sum(0), total: sum(1), sel, branches },
      options: list, onClose: () => { open = false; seen = ''; },
    };
  },

  hud(s) {
    if (!s || !canLook(s)) return '';
    const list = Object.keys(UPGRADES).filter((id) => owns(s, id)), have = `🛒 <kbd>T</kbd> ${list.length ? list.map((id) => UPGRADES[id].icon).join(' ') : 'mejoras'}`;
    if (performance.now() < until) return `${have}<br><span class="g">¡${UPGRADES[bought].name}!</span> <small>${TABS[UPGRADES[bought].tab].icon} ${TABS[UPGRADES[bought].tab].name}</small>`;
    // la primera compra, guiada: sale en cuanto llega el dinero
    if (!list.length && ready(s).some((id) => toolPrice(s, id) <= s.money)) return `${have}<br><span class="g">¡Ya os llega para algo!</span><br><small>Miradlo con la T y compradlo en ${PLAZA}</small>`;
    return have;
  },

  draw({ s, scene, M, sign }) {
    if (!stand) scene.add(stand = make(M));
    notice(s);
    if (!canLook(s)) open = false;
    const left = missing(s);
    sign('tools', `<i>🛒 Mejoras<br>${left.length ? `Desde ${Math.min(...ready(s).map((id) => toolPrice(s, id)))} $` : 'Ya lo tenéis todo'}</i>`, TOOLS.x, 2.5, TOOLS.z);
  },
};
