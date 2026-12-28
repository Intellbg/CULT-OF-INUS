// Lo que está cerrado: reglas. Puertas con llave, que se abren con el dinero del grupo, y muebles que aún no se han comprado. Tarea A4.
import { ROOMS } from '../rooms/index.js';
import { costOf } from '../religion.js';

// Zonas enteras cerradas con llave: no se cruza ninguna de sus puertas hasta pagar. `also`: lo que se abre con ellas
export const DOORS = { workshop: { price: 5, icon: '🔨', name: 'el taller', also: ['candles'] } };
export const zonePrice = (s, id) => costOf(s, DOORS[id].price);
/** Los dos lados de fuera de cada puerta cerrada: { id, x, z, w, d } */
export const GATES = ROOMS.flatMap((r) => r.doors.filter((q) => DOORS[q.to]).map((q) => ({ id: q.to, x: r.x + q.x, z: q.z, w: q.dx ? 0.4 : 2.4, d: q.dx ? 2.4 : 0.4 })));
export const OPEN_TIME = 1.5; // segundos con Espacio

/** ¿Está esa zona cerrada con llave? */
export const isShut = (id, s) => !!DOORS[id] && !s.mod?.zones?.open[id];
/** ¿Ese mueble no está todavía? Con `lv`, hace falta ese nivel de la mejora `zone`; si no, que `zone` esté abierta */
export const isLocked = (st, s) => !!st.zone && (st.lv ? (s.mod?.upgrades?.has ?? []).filter((k) => k === st.zone).length < st.lv : !s.mod?.zones?.open[st.zone]);

export default {
  start(g) { g.mod.zones = { open: {}, prog: {} }; },

  // solo se puede abrir si llega el dinero
  targets(p, s) {
    return GATES.filter(({ id }) => isShut(id, s) && s.money >= zonePrice(s, id))
      .map((q) => ({ ...q, feature: 'zones', verb: `abrir ${DOORS[q.id].name} (${zonePrice(s, q.id)} $)` }));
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
