// Zonas cerradas: reglas. Esquinas valladas que se abren con el dinero del grupo, para toda la partida. Tarea A4.
// Lo que hay dentro son estaciones normales con `zone: '<id>'` en STATIONS.
import { place } from '../rooms/index.js';
import { costOf } from '../religion.js';

export const ZONES = {
  yard: { ...place('garden', -5.45, -2.85), w: 2.1, d: 2.3, price: 15, icon: '🌱', name: 'El patio' },
  kitchen: { ...place('kitchen', 2.6, -3), w: 2.8, d: 2, price: 25, icon: '🍳', name: 'La cocina vieja' },
  candles: { ...place('workshop', -4.4, -3.3), w: 3.3, d: 1.2, icon: '🕯️', name: 'Mesa de velas', bought: true }, // se abre al comprarla: upgrades.js
};
// `bought: true` en una zona = sin valla ni cartel: sus muebles no están hasta que alguien pone g.mod.zones.open[id] = true (por ejemplo, al comprarlos)
export const OPEN_TIME = 1.5; // segundos con Espacio

const isOpenZone = (id, s) => !!s.mod?.zones?.open[id];
/** Estación dentro de una zona todavía cerrada */
export const isLocked = (st, s) => !!st.zone && !isOpenZone(st.zone, s);
/** Vallas que cortan el paso ahora */
export const fences = (s) => Object.keys(ZONES).filter((id) => !ZONES[id].bought && !isOpenZone(id, s)).map((id) => ZONES[id]);

export default {
  start(g) { g.mod.zones = { open: {}, prog: {} }; },

  // solo se puede abrir si llega el dinero
  targets(p, s) {
    return Object.entries(ZONES).filter(([id, z]) => !z.bought && !isOpenZone(id, s) && s.money >= costOf(s, z.price))
      .map(([id, z]) => ({ ...z, feature: 'zones', id, verb: `abrir ${z.name} (${costOf(s, z.price)} $)` }));
  },

  work(p, o, rate, g) {
    if (o.feature !== 'zones') return;
    const m = g.mod.zones;
    m.prog[o.id] = (m.prog[o.id] ?? 0) + rate / OPEN_TIME;
    if (m.prog[o.id] < 1 || m.open[o.id] || g.money < costOf(g, o.price)) return;
    g.money -= costOf(g, o.price); m.open[o.id] = true; delete m.prog[o.id];
    g.emit('done', o);
  },
};
