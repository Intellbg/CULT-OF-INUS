// Movimiento y selección de objetivos, iguales en servidor y cliente (sin red ni gráficos). Archivo de A.
// Reúne también los datos: todos importan desde aquí.
import { STEP, BAL, isOpen } from './balance.js';
import { run, mult, list } from './features/index.js';
import { isLocked, fences } from './features/zones.js';
import { ROOMS, SOLIDS, crossDoor, roomOf } from './rooms/index.js';
import { STATIONS, accepts, canTake, canWork, isMeal } from './tasks.js';

export * from './balance.js';
export * from './dogmas.js';
export * from './tasks.js';
export * from './religion.js';
export * from './rooms/index.js';
export { run, mult, BY_NAME } from './features/index.js';
export { isLocked } from './features/zones.js';

// bancos a los dos lados del pasillo: dos filas de 6, y se llenan desde el centro
const SEATS = [-2.4, 2.4, -4, 4, -5.6, 5.6];
export const seatPos = (i) => ({ x: SEATS[i % 6], z: i < 6 ? 3.4 : 5.2 });
export const visitorPos = (i) => ({ x: i ? 5.4 : 3.8, z: 1 });

// ---------- movimiento ----------
// lo que corta el paso en cada zona, para no mirar lo de las demás
const BLOCKS = ROOMS.map((r) => [...STATIONS, ...SOLIDS].filter((b) => roomOf(b) === r));
/** `s` es la partida: hace falta para saber qué zonas están cerradas */
export function collide(o, r, s) {
  const here = roomOf(o), cx = here.x;
  o.x = Math.max(cx - here.hx + r, Math.min(cx + here.hx - r, o.x));
  o.z = Math.max(-here.hz + r, Math.min(here.hz - r, o.z));
  for (const b of [...fences(s), ...BLOCKS[here.i]]) {
    const hw = b.w / 2, hd = b.d / 2;
    const nx = Math.max(b.x - hw, Math.min(b.x + hw, o.x)), nz = Math.max(b.z - hd, Math.min(b.z + hd, o.z));
    const dx = o.x - nx, dz = o.z - nz, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 1e-6) { o.x = nx + dx / d * r; o.z = nz + dz / d * r; continue; }
    // centro dentro de la caja: salir por el lado más cercano que siga dentro del mapa
    const outs = [[b.x - hw - r, o.z], [b.x + hw + r, o.z], [o.x, b.z - hd - r], [o.x, b.z + hd + r]]
      .filter(([x, z]) => Math.abs(x - cx) <= here.hx - r && Math.abs(z) <= here.hz - r)
      .sort((p, q) => Math.hypot(p[0] - o.x, p[1] - o.z) - Math.hypot(q[0] - o.x, q[1] - o.z));
    if (outs[0]) [o.x, o.z] = outs[0];
  }
}

export function stepPlayer(p, inp, s) {
  let { x, z } = inp;
  const len = Math.hypot(x, z);
  if (len > 1) { x /= len; z /= len; }
  let sp = inp.r && !s.laws.includes('norun') ? BAL.run : BAL.walk;
  if (p.slow > 0) sp *= 0.45;
  if (s.chickens.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < 0.6)) sp *= 0.6;
  sp *= mult('speed', p, inp, s);
  const k = Math.min(1, BAL.accel * STEP);
  p.vx += (x * sp - p.vx) * k; p.vz += (z * sp - p.vz) * k;
  p.x += p.vx * STEP; p.z += p.vz * STEP;
  if (len > 0.15) p.a = Math.atan2(x, z);
  collide(p, BAL.radius, s);
  crossDoor(p, BAL.radius, x, z);
  run('move', p, inp, s);
}

// ---------- objetivos de interacción ----------
export const edgeDist = (st, p) => Math.hypot(Math.max(0, Math.abs(p.x - st.x) - st.w / 2), Math.max(0, Math.abs(p.z - st.z) - st.d / 2));

function best(p, list) {
  let win = null, score = Infinity;
  for (const c of list) {
    if (c.d > c.reach) continue;
    const dx = c.o.x - p.x, dz = c.o.z - p.z, l = Math.hypot(dx, dz) || 1;
    const v = c.d - 0.8 * (dx / l * Math.sin(p.a) + dz / l * Math.cos(p.a));
    if (v < score) { score = v; win = c; }
  }
  return win && { kind: win.kind, o: win.o, score };
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const stationC = (p, list) => list.map((o) => ({ kind: 'station', o, d: edgeDist(o, p), reach: 1 }));

// estaciones utilizables ahora: en el ritual solo queda el altar
const usable = (s) => s.stations.filter((st) => !isLocked(st, s) && (isOpen(s) || (s.part === 'ritual' && st.type === 'altar')));

export function useTarget(p, s) {
  const open = isOpen(s);
  if (p.held) {
    const eaters = open && isMeal(p.held) ? s.npcs.filter((n) => n.hungry) : [];
    return best(p, [...stationC(p, usable(s).filter((st) => accepts(st, p.held))),
      ...eaters.map((o) => ({ kind: 'person', o, d: dist(o, p), reach: 1.8 }))]);
  }
  return best(p, [...stationC(p, usable(s).filter((st) => canTake(st, s))),
    ...s.items.filter((i) => !i.air && i.k !== 'coin' && i.k !== 'stain').map((o) => ({ kind: 'item', o, d: dist(o, p), reach: 1.3 }))]);
}
// ojo: el objetivo de una mancha es una copia; para cambiarla, búscala por id en s.items
export function workTarget(p, s) {
  return best(p, [...stationC(p, usable(s).filter((st) => canWork(st, s))).map((c) => (c.o.type === 'altar' ? { ...c, reach: BAL.ritualRange - 1 } : c)),
    // en el paso 1 de La Gran Prueba se le lanza algo: Espacio no sirve
    ...(isOpen(s) ? s.visitors.filter((v) => v.step !== 1) : []).map((o) => ({ kind: 'visitor', o, d: dist(o, p), reach: 1.9 })),
    ...(isOpen(s) ? list('targets', p, s) : []).map((o) => ({ kind: 'feature', o, d: edgeDist(o, p), reach: 1 })),
    ...(isOpen(s) ? s.items.filter((i) => i.k === 'stain') : []).map((o) => ({ kind: 'stain', o: { ...o, type: 'stain' }, d: dist(o, p), reach: 1.3 }))]);
}
/** Lo que hace el botón izquierdo: { mode: 'use' (coger, dejar) o 'work' (mantener), kind, o }, o null si no hay nada a tiro */
export function mainTarget(p, s) {
  const use = useTarget(p, s), work = workTarget(p, s);
  // con algo en la mano, primero se entrega; si no, trabajar la mesa antes que vaciarla, y entre dos cosas, la más a mano
  const first = !work || (use && (p.held || (use.o !== work.o && use.score < work.score)));
  return first ? use && { mode: 'use', ...use } : { mode: 'work', ...work };
}
