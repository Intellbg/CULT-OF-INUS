// Mochila: reglas. C o la rueda guardan lo de la mano; llena o con la mano vacía, sacan lo primero que se guardó. Tarea C15.
import { valueOf } from './upgrades.js';

export default {
  // mod.bag del jugador: { items: lo guardado, en orden }. Cuántas cosas caben, en shared/upgrades.js
  player(p) { p.mod.bag = { items: [] }; },
  dawn(g) { for (const p of g.players) p.mod.bag = { items: [] }; },

  swap(p, g) {
    const { items } = p.mod.bag, room = valueOf(g, 'bag', 0);
    if (!room || (!p.held && !items.length)) return;
    if (p.more > 0) { g.emit('nope', p); return; } // la bandeja con varios platos no cabe
    const out = !p.held || items.length >= room ? items.shift() : null;
    if (p.held) items.push(p.held);
    p.held = out; g.emit('put', p);
  },
};
