// Zonas cerradas: reglas. Esquinas valladas que se abren con el dinero del grupo, para toda la partida. Tarea A4.
// Lo que hay dentro son estaciones normales con `zone: '<id>'` en STATIONS.
import { ROOMS, place } from '../rooms/index.js';
import { bigCost, costOf } from '../religion.js';

export const ZONES = {
  yard: { ...place('garden', -5.45, -2.85), w: 2.1, d: 2.3, price: 9, icon: '🌱', name: 'El patio' },
  kitchen: { ...place('kitchen', 2.6, -3), w: 2.8, d: 2, price: 15, icon: '🍳', name: 'La cocina vieja' },
  candles: { ...place('workshop', -4.4, -3.3), w: 3.3, d: 1.2, icon: '🕯️', name: 'Mesa de velas', bought: true }, // se abre con el taller
};
/** Lo que cuesta abrir una zona; la llave del taller (DOORS) vale siempre lo mismo */
export const zonePrice = (s, id) => (DOORS[id] ? costOf(s, DOORS[id].price) : bigCost(s, ZONES[id].price));
// Zonas enteras cerradas con llave: no se cruza ninguna de sus puertas hasta pagar. `also`: lo que se abre con ellas
export const DOORS = { workshop: { price: 5, icon: '🔨', name: 'el taller', also: ['candles'] } };
/** Los dos lados de fuera de cada puerta cerrada: { id, x, z, w, d } */
export const GATES = ROOMS.flatMap((r) => r.doors.filter((q) => DOORS[q.to]).map((q) => ({ id: q.to, x: r.x + q.x, z: q.z, w: q.dx ? 0.4 : 2.4, d: q.dx ? 2.4 : 0.4 })));
// `bought: true` en una zona = sin valla ni cartel: sus muebles no están hasta que alguien pone g.mod.zones.open[id] = true (por ejemplo, al comprarlos)
export const OPEN_TIME = 1.5; // segundos con Espacio

const isOpenZone = (id, s) => !!s.mod?.zones?.open[id];
/** ¿Está esa zona cerrada con llave? */
export const isShut = (id, s) => !!DOORS[id] && !isOpenZone(id, s);
/** Estación dentro de una zona todavía cerrada */
export const isLocked = (st, s) => !!st.zone && !isOpenZone(st.zone, s);
/** Vallas que cortan el paso ahora */
export const fences = (s) => Object.keys(ZONES).filter((id) => !ZONES[id].bought && !isOpenZone(id, s)).map((id) => ZONES[id]);

export default {
  start(g) { g.mod.zones = { open: {}, prog: {} }; },

  // solo se puede abrir si llega el dinero
  targets(p, s) {
    const doors = GATES.filter(({ id }) => isShut(id, s) && s.money >= costOf(s, DOORS[id].price))
      .map((q) => ({ ...q, price: DOORS[q.id].price, feature: 'zones', verb: `abrir ${DOORS[q.id].name} (${costOf(s, DOORS[q.id].price)} $)` }));
    return [...doors, ...Object.entries(ZONES).filter(([id, z]) => !z.bought && !isOpenZone(id, s) && s.money >= zonePrice(s, id))
      .map(([id, z]) => ({ ...z, feature: 'zones', id, verb: `abrir ${z.name} (${zonePrice(s, id)} $)` }))];
  },

  work(p, o, rate, g) {
    if (o.feature !== 'zones') return;
    const m = g.mod.zones;
    m.prog[o.id] = (m.prog[o.id] ?? 0) + rate / OPEN_TIME;
    if (m.prog[o.id] < 1 || m.open[o.id] || g.money < zonePrice(g, o.id)) return;
    g.money -= zonePrice(g, o.id); for (const id of [o.id, ...(DOORS[o.id]?.also ?? [])]) m.open[id] = true;
    delete m.prog[o.id];
    g.emit('done', o);
  },
};
