// Nevera y caja: reglas. Con algo en la mano, se guarda con un clic; con las manos vacías, un menú para sacar. Tarea C16.
// Cortan el paso: sus medidas están también en `solids`, en shared/rooms/kitchen.js y garden.js.
import { COOKABLE, ITEMS, isMeal } from '../tasks.js';
import { place } from '../rooms/index.js';
import { owns, valueOf } from './upgrades.js';

const REACH = 0.8; // metros hasta el borde para que salga el menú
// fits: qué se puede guardar; needs: qué hay que comprar antes
export const STORES = {
  fridge: { ...place('kitchen', -8.1, 3.2), w: 1.3, d: 1.1, icon: '🧊', name: 'Nevera', needs: 'fridge', fits: (k) => COOKABLE.includes(k) || isMeal(k) },
  chest: { ...place('garden', 4.9, -3), w: 2.6, d: 1.6, max: 12, icon: '📦', name: 'Caja', fits: (k) => !!(ITEMS[k]?.cropOf || ITEMS[k]?.seedOf) },
};
/** Cuántas cosas caben: la nevera crece con cada nivel */
export const spaceOf = (id, s) => STORES[id].max ?? valueOf(s, STORES[id].needs, 0);
export const isThere = (id, s) => !STORES[id].needs || owns(s, STORES[id].needs);
/** Lo guardado ahí, en orden */
export const inside = (id, s) => s.mod?.storage?.[id] ?? [];
const works = (s) => s.phase === 'play' && s.part === 'work';

/** Nevera o caja de la que puede sacar algo ahora; null = ninguna. Vale para la partida y para la pantalla */
export function openStore(p, s) {
  if (!works(s) || p.held) return null;
  return Object.keys(STORES).find((id) => {
    const o = STORES[id];
    return isThere(id, s) && inside(id, s).length && Math.hypot(Math.max(0, Math.abs(p.x - o.x) - o.w / 2), Math.max(0, Math.abs(p.z - o.z) - o.d / 2)) < REACH;
  }) ?? null;
}
// en el menú, los nombres van con guiones: es lo que admite el servidor
export const toPick = (k) => k.replaceAll('_', '-');
const fromPick = (id) => id.replaceAll('-', '_');

export default {
  // se conserva de un día a otro
  start(g) { g.mod.storage = { fridge: [], chest: [] }; },
  // mod.storage del jugador: { ready: lo que llevaba al empezar a pulsar }
  player(p) { p.mod.storage = { ready: null }; },

  targets(p, s) {
    if (!p.held || !works(s)) return [];
    return Object.entries(STORES).filter(([id, o]) => isThere(id, s) && o.fits(p.held) && inside(id, s).length < spaceOf(id, s))
      .map(([id, { x, z, w, d }]) => ({ x, z, w, d, feature: 'storage', id, verb: `guardar ${ITEMS[p.held].name}` }));
  },

  work(p, o, rate, g) {
    if (o.feature !== 'storage') return;
    const m = p.mod.storage;
    // una cosa por clic, y nunca lo que se acaba de cosechar sin soltar el botón
    if (!p.held || m.ready !== p.held) return;
    m.ready = null; g.mod.storage[o.id].push(p.held); g.spend(p); g.emit('put', o);
  },

  move(p, inp) { const m = p.mod.storage; if (m && !inp.w) m.ready = p.held ?? null; },

  pick(p, id, g) {
    const at = openStore(p, g);
    if (!at) return;
    const list = g.mod.storage[at], i = list.indexOf(fromPick(id));
    if (i < 0) { g.emit('nope', p); return; } // lo acaba de sacar otro
    [p.held] = list.splice(i, 1); g.emit('done', STORES[at]);
  },
};
