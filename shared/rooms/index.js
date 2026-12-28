// Las zonas del mapa y las puertas que las unen. Archivo de A.
// Cada zona vive en su propio archivo, solo con datos: `size` son sus medidas [ancho, fondo]. Están muy separadas en el mismo
// mundo: así nadie alcanza nada de otra zona y basta la posición para saber dónde está algo.
import garden from './garden.js';
import kitchen from './kitchen.js';
import temple from './temple.js';
import town from './town.js';
import workshop from './workshop.js';
import forest from './forest.js';
import cave from './cave.js';

export const GAP = 40; // distancia entre los centros de dos zonas
export const DOOR = 1.2; // media anchura de las puertas
// hx y hz: media anchura y medio fondo. El templo queda en el (0, 0): las zonas nuevas, al final de la lista
export const ROOMS = [garden, kitchen, temple, town, workshop, forest, cave].map((r, i) => ({ ...r, i, x: (i - 2) * GAP, hx: r.size[0] / 2, hz: r.size[1] / 2, doors: [] }));

/** Zona en la que está algo con posición */
export const roomOf = (o) => ROOMS[Math.max(0, Math.min(ROOMS.length - 1, Math.round(o.x / GAP) + 2))];
export const room = (id) => ROOMS.find((r) => r.id === id);
/** De la posición dentro de una zona a la del mundo */
export const place = (id, x, z) => ({ x: room(id).x + x, z });

// puertas: [zona, pared, dónde, zona, pared, dónde]. «Dónde» es la z en las paredes de los lados y la x en las del fondo y delante
const LINKS = [
  ['kitchen', 'right', 0, 'temple', 'left', 3.2], ['temple', 'right', 3.2, 'workshop', 'left', 0],
  ['kitchen', 'front', -3, 'garden', 'back', -3], ['garden', 'front', 2, 'town', 'back', -6],
  ['temple', 'front', 0, 'town', 'back', 0], ['workshop', 'front', 0, 'town', 'back', 6],
  ['town', 'right', 3.4, 'forest', 'left', 0], ['forest', 'right', -3.4, 'cave', 'left', 0], // zonas salvajes: features/wild.js
];
const WALLS = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };
// cada puerta: { side, dx, dz: hacia dónde se sale, x, z: su centro dentro de la zona, to: zona vecina, twin: la puerta del otro lado }
for (const [a, sa, pa, b, sb, pb] of LINKS) {
  const door = (id, side, at, to) => { const r = room(id), [dx, dz] = WALLS[side]; return { side, dx, dz, x: dx ? dx * r.hx : at, z: dz ? dz * r.hz : at, to }; };
  const p = door(a, sa, pa, b), q = door(b, sb, pb, a);
  p.twin = q; q.twin = p; room(a).doors.push(p); room(b).doors.push(q);
}

/** Cruza la puerta si se empuja contra ella. dx, dz: hacia dónde se empuja. `shut(zona)`: ¿está cerrada con llave? */
export function crossDoor(o, r, dx, dz, shut = () => false) {
  const here = roomOf(o), x = o.x - here.x;
  const d = here.doors.find((q) => dx * q.dx + dz * q.dz > 0.3 && Math.abs(q.dx ? o.z - q.z : x - q.x) < DOOR - r / 2 && (q.dx ? x * q.dx > here.hx - r - 0.02 : o.z * q.dz > here.hz - r - 0.02));
  if (!d || shut(d.to)) return false;
  o.x = room(d.to).x + d.twin.x - d.twin.dx * 1.2; o.z = d.twin.z - d.twin.dz * 1.2;
  return true;
}

// lo que ponen las zonas, ya en posiciones del mundo
export const ROOM_STATIONS = ROOMS.flatMap((r) => r.stations.map(([type, x, z, w = 1.3, d = 1.2, zone, lv]) => ({ type, x: r.x + x, z, w, d, room: r.id, ...(zone && { zone }), ...(lv && { lv }) })));
export const SOLIDS = ROOMS.flatMap((r) => (r.solids ?? []).map(([x, z, w, d]) => ({ x: r.x + x, z, w, d })));
