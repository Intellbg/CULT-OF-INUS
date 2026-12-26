// Compras: pantalla. El puesto de la plaza y el menú con pestañas, que se abre con la T desde cualquier sitio. Tareas C14 y C22.
import { BAL } from '../../shared/balance.js';
import { room, roomOf } from '../../shared/rooms/index.js';
import { PRAYER } from '../../shared/features/pray.js';
import { STORES } from '../../shared/features/storage.js';
import { orderPrice } from '../../shared/features/temple.js';
import { TEMPLE, TOOLS, UPGRADES, atTools, canBuy, needs, owns, toolPrice } from '../../shared/features/upgrades.js';
import { DOORS, ZONES, isShut, zonePrice } from '../../shared/features/zones.js';
import { LOOKS } from '../looks/index.js';

const TABS = { ...Object.fromEntries(['temple', 'kitchen', 'garden', 'workshop'].map((id) => [id, { icon: room(id).icon, name: room(id).name }])), all: { icon: '🎒', name: 'Para todos' } };
const PLAZA = `${room('town').icon} ${room('town').name}`;
const NEWS = 9000; // milisegundos que se recuerda dónde está lo último que habéis comprado
let stand = null, had = null, bought = '', until = 0;
let open = false, fresh = false, tab = 'temple'; // open: abierto con la T; fresh: recién abierto, empieza por la pestaña de tu zona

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
/** Lo que se paga en su sitio y no en la plaza: aquí solo se cuenta */
const places = (s, id) => [
  ...(isShut(id, s) ? [{ icon: '🔑', name: `Abrir ${DOORS[id].name}`, price: zonePrice(s, id), text: 'Dentro hay una mesa de velas', gain: `Pagan ${orderPrice('candle')} $ por vela`, foot: '📍 Se paga en su puerta, con Espacio' }] : []),
  ...Object.entries({ yard: ['garden', 'Una parcela más'], kitchen: ['kitchen', 'Una olla más'] }).filter(([z, [r]]) => r === id && !s.mod.zones?.open[z])
    .map(([z, [, text]]) => ({ icon: '🔑', name: `Abrir ${ZONES[z].name.toLowerCase()}`, price: zonePrice(s, z), text, foot: '📍 Se paga allí mismo, con Espacio' })),
  ...(id === 'garden' ? [{ icon: '🌰', name: 'Semillas', text: 'Dan sopas con poderes', foot: `📍 Se compran en su puesto, en ${PLAZA}` }] : []),
].map((o, i) => ({ ...o, id: `info${i}`, off: 'x', state: 'look' }));
function options(s, me) {
  const list = Object.keys(UPGRADES).filter((id) => UPGRADES[id].tab === tab), here = canBuy(me, s);
  return [...list.map((id) => {
    const { icon, name, text } = UPGRADES[id], o = { id, icon, name, text, gain: GAIN[id]?.(s) };
    if (owns(s, id)) return { ...o, gain: '', state: 'own', off: 'x', foot: '✅ Ya es vuestro' };
    const price = toolPrice(s, id), first = needs(s, id);
    if (first) return { ...o, price, state: 'lock', off: 'x', foot: `🔒 Antes: ${UPGRADES[first].name}` };
    if (s.money < price) return { ...o, price, state: 'poor', off: 'x', foot: lack(s, price) };
    return here ? { ...o, price, state: 'buy', foot: 'Comprar' } : { ...o, price, state: 'far', off: 'x', foot: `Os llega: id a ${PLAZA}` };
  }), ...places(s, tab)];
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
    return {
      first: open, title: '🛒 Compras',
      shop: { money: s.money, note: !canBuy(me, s) },
      text: canBuy(me, s) ? 'Pulsad el número o haced clic · cada mejora encarece un poco las siguientes' : `Aquí solo se mira. Para comprar, id a ${PLAZA} durante la jornada`,
      tabs: Object.entries(TABS).map(([id, q]) => ({ ...q, on: id === tab, hot: ready(s).some((k) => UPGRADES[k].tab === id && toolPrice(s, k) <= s.money), go: () => { tab = id; } })),
      options: options(s, me), onClose: () => { open = false; },
    };
  },

  hud(s) {
    if (!s || !canLook(s)) return '';
    const list = Object.keys(UPGRADES).filter((id) => owns(s, id)), have = `🛒 <kbd>T</kbd> ${list.length ? list.map((id) => UPGRADES[id].icon).join(' ') : 'compras'}`;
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
    sign('tools', `<i>🛒 Compras<br>${left.length ? `Desde ${Math.min(...ready(s).map((id) => toolPrice(s, id)))} $` : 'Ya lo tenéis todo'}</i>`, TOOLS.x, 2.5, TOOLS.z);
  },
};
