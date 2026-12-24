// El taller: reglas. Dos bancos, que hay que comprar antes (upgrades.js), donde se fabrica, con Espacio, lo que se vende en el pueblo. Tareas A7 y C17.
// Los bancos cortan el paso: sus medidas están también en `solids`, en shared/rooms/workshop.js.
import { ITEMS } from '../tasks.js';
import { place } from '../rooms/index.js';
import { owns } from './upgrades.js';

// time: segundos de una persona; entre dos, la mitad
export const BENCHES = {
  amulet: { ...place('workshop', -0.2, -3.3), w: 1.8, d: 1.2, time: 3 },
  robe: { ...place('workshop', 3.6, -3.3), w: 2.2, d: 1.2, time: 6 },
};

export default {
  // mod.workshop: { prog: { amulet: de 0 a 1, robe: ... } }. Lo empezado se conserva, también de un día a otro
  start(g) { g.mod.workshop = { prog: { amulet: 0, robe: 0 } }; },

  // con las manos llenas no se puede: no habría dónde poner lo fabricado
  targets(p, s) {
    return p.held ? [] : Object.entries(BENCHES).filter(([id]) => owns(s, id)).map(([id, b]) => ({ ...b, feature: 'workshop', id, verb: `fabricar ${ITEMS[id].name}` }));
  },

  work(p, o, rate, g) {
    if (o.feature !== 'workshop') return;
    const { prog } = g.mod.workshop;
    prog[o.id] += rate / BENCHES[o.id].time;
    if (prog[o.id] < 1) return;
    prog[o.id] = 0; p.held = o.id;
    g.emit('done', o);
  },
};
