// El huerto: reglas. Almacén común de nabos: Espacio guarda el que llevas o, con las manos vacías, saca uno. Tarea C8.
import { place } from '../rooms/index.js';

// mismo sitio y tamaño que en `solids` de rooms/garden.js. time: segundos con Espacio
export const STORE = { ...place('garden', 7.2, -5.3), w: 2.6, d: 1.6, max: 12, time: 0.4 };

/** Qué haría ahora ese jugador en el almacén: 'in' guardar, 'out' sacar, null nada */
const action = (p, stock) => (p.held === 'turnip' && stock < STORE.max ? 'in' : !p.held && stock > 0 ? 'out' : null);

export default {
  // solo se vacía al empezar una partida: de un día a otro se conserva
  start(g) { g.mod.garden = { stock: 0 }; },
  player(p) { p.mod.garden = { prog: 0, done: false }; },

  targets(p, s) {
    const stock = s.mod.garden?.stock ?? 0, a = action(p, stock);
    return a ? [{ x: STORE.x, z: STORE.z, w: STORE.w, d: STORE.d, feature: 'garden', id: 'store', verb: a === 'in' ? 'guardar el nabo' : 'sacar un nabo' }] : [];
  },

  work(p, o, rate, g) {
    if (o.feature !== 'garden') return;
    const m = p.mod.garden, a = action(p, g.mod.garden.stock);
    if (m.done || !a) return; // un nabo por pulsación: si no, lo guardaría y lo sacaría sin parar
    m.prog += rate / STORE.time;
    if (m.prog < 1) return;
    m.prog = 0; m.done = true;
    if (a === 'in') { p.held = null; g.mod.garden.stock++; g.emit('put', o); } else { p.held = 'turnip'; g.mod.garden.stock--; g.emit('done', o); }
  },

  // al soltar Espacio se puede volver a usar
  move(p, inp) { const m = p.mod.garden; if (m && !inp.w) { m.prog = 0; m.done = false; } },
};
