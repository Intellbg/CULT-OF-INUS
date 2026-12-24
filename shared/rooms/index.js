// Las 5 zonas del mapa, en anillo: por la puerta izquierda se va a la anterior y por la derecha a la siguiente. Archivo de A.
// Cada zona mide lo mismo (MAP) y vive en su propio archivo, solo con datos. Están muy separadas en el mismo mundo:
// así nadie alcanza nada de otra zona y basta la posición para saber dónde está algo.
import { MAP } from '../balance.js';
import garden from './garden.js';
import kitchen from './kitchen.js';
import temple from './temple.js';
import town from './town.js';
import workshop from './workshop.js';

export const GAP = 40; // distancia entre los centros de dos zonas
export const DOOR = 1.2; // media anchura de las puertas, que están en z = 0
// el templo queda en el (0, 0)
export const ROOMS = [garden, kitchen, temple, town, workshop].map((r, i) => ({ ...r, i, x: (i - 2) * GAP }));

/** Zona en la que está algo con posición */
export const roomOf = (o) => ROOMS[Math.max(0, Math.min(ROOMS.length - 1, Math.round(o.x / GAP) + 2))];
export const room = (id) => ROOMS.find((r) => r.id === id);
/** Zona vecina: dir -1 es la puerta izquierda y 1 la derecha */
export const nextRoom = (r, dir) => ROOMS[(r.i + dir + ROOMS.length) % ROOMS.length];
/** De la posición dentro de una zona a la del mundo */
export const place = (id, x, z) => ({ x: room(id).x + x, z });

/** Cruza la puerta si se empuja contra ella. `dx` es hacia dónde se empuja */
export function crossDoor(o, r, dx) {
  const here = roomOf(o), side = Math.sign(o.x - here.x);
  if (Math.abs(o.z) > DOOR - r / 2 || Math.abs(o.x - here.x) < MAP.x - r - 0.02 || dx * side < 0.3) return false;
  o.x = nextRoom(here, side).x - side * (MAP.x - 1.2);
  return true;
}

// lo que ponen las zonas, ya en posiciones del mundo
export const ROOM_STATIONS = ROOMS.flatMap((r) => r.stations.map(([type, x, z, w = 1.3, d = 1.2, zone]) => ({ type, x: r.x + x, z, w, d, room: r.id, ...(zone && { zone }) })));
export const SOLIDS = ROOMS.flatMap((r) => (r.solids ?? []).map(([x, z, w, d]) => ({ x: r.x + x, z, w, d })));
