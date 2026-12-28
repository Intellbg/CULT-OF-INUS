// El taller: reglas. Dos bancos, que hay que comprar antes (upgrades.js), donde una cosecha se convierte, con Espacio, en algo que vender o entregar. Tareas A7 y C17.
// Los bancos cortan el paso: sus medidas están también en `solids`, en shared/rooms/workshop.js.
import { ITEMS } from '../tasks.js';
import { place } from '../rooms/index.js';
import { owns } from './upgrades.js';
import { count } from './missions.js';

// time: segundos de una persona; entre dos, la mitad. fits: cosecha que gasta; from: cómo se dice
export const BENCHES = {
  amulet: { ...place('workshop', -0.2, -3.3), w: 1.8, d: 1.2, time: 3, fits: (k) => !!ITEMS[k]?.cropOf, from: 'cualquier cosecha' },
  robe: { ...place('workshop', 3.6, -3.3), w: 2.2, d: 1.2, time: 6, fits: (k) => !!ITEMS[k]?.cropOf && k !== 'turnip', from: 'guindilla, calabaza o seta' },
};

export default {
  // mod.workshop: { prog: { amulet: de 0 a 1, robe: ... } }. Lo empezado se conserva, también de un día a otro
  start(g) { g.mod.workshop = { prog: { amulet: 0, robe: 0 } }; },

  targets(p, s) {
    return Object.entries(BENCHES).filter(([id, b]) => owns(s, id) && b.fits(p.held)).map(([id, { x, z, w, d }]) => ({ x, z, w, d, feature: 'workshop', id, verb: `fabricar ${ITEMS[id].name} con ${ITEMS[p.held].name}` }));
  },

  work(p, o, rate, g) {
    if (o.feature !== 'workshop') return;
    const { prog } = g.mod.workshop;
    prog[o.id] += rate / BENCHES[o.id].time;
    if (prog[o.id] < 1) return;
    prog[o.id] = 0; p.held = o.id; count(g, 'craft');
    g.emit('done', o);
  },
};
