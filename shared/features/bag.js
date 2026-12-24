// Mochila: reglas. Con ella, C o la rueda cambian lo de la mano por lo guardado. Tarea C15.
import { owns } from './upgrades.js';

export default {
  // mod.bag del jugador: { item: lo guardado o null }
  player(p) { p.mod.bag = { item: null }; },
  dawn(g) { for (const p of g.players) p.mod.bag = { item: null }; },

  swap(p, g) {
    const m = p.mod.bag;
    if (!owns(g, 'bag') || (!p.held && !m.item)) return;
    if (p.more > 0) { g.emit('nope', p); return; } // la bandeja con varios platos no cabe
    [p.held, m.item] = [m.item, p.held];
    g.emit('put', p);
  },
};
