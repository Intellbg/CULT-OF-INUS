// Datos del juego y lógica compartida por servidor y cliente (sin red ni gráficos).
export const STEP = 1 / 30;
export const MAX_PLAYERS = 4;
export const MAP = { x: 10, z: 6.5 };
export const COLORS = ['#EF5350', '#3D8BFF', '#56D6A0', '#FFC857'];

export const BAL = {
  dayTime: 300, goal: 100, startFollowers: 3, seats: 8,
  walk: 4.4, run: 7, accel: 14, radius: 0.4,
  hungerTime: 60, hungry: 35,           // segundos de 0 a 100; hambre mínima para aceptar comida
  gardenGrow: 5, cookTime: 7, burnTime: 9,
  mealFaith: 2.5, convertFaith: 2, ritualFaith: 10, leaveFaith: -8, passiveFaith: 0.02,
  coinValue: 2, candlePrice: 6, candlesNeeded: 3, ritualRange: 3, ritualTime: 3,
  visitorEvery: 22, visitorWait: 28,
  chickens: 3, maxChickens: 12, voteTime: 10, votesAt: [25, 60], idleTime: 12,
  // índice = número de jugadores
  hungerByPlayers: [1, 0.7, 0.8, 0.9, 1],
  faithByPlayers: [1, 1.5, 1, 0.85, 0.75],
};

export const ITEMS = {
  turnip: { name: 'nabo', icon: '🥕' }, chopped: { name: 'nabo picado', icon: '🥗' },
  egg: { name: 'huevo sagrado', icon: '🥚' }, meal: { name: 'guiso', icon: '🍲' },
  burnt: { name: 'carbón', icon: '💀' }, wax: { name: 'cera', icon: '🧈' },
  candle: { name: 'vela', icon: '🕯️' }, coin: { name: 'moneda', icon: '🪙' },
};

export const COMMANDMENTS = {
  norun: { icon: '🐌', name: 'Prohibido correr', bad: 'Nadie puede correr', good: 'Fe pasiva constante' },
  chickens: { icon: '🐔', name: 'Los pollos son sagrados', bad: 'Se multiplican y estorban', good: 'Ponen huevos: directos a la olla' },
  impure: { icon: '💸', name: 'El dinero es impuro', bad: 'Tocar monedas te ralentiza', good: 'Las monedas valen el triple' },
  floor: { icon: '🔥', name: 'El suelo es sagrado', bad: 'Lo que cae al suelo se desintegra', good: 'Rituales con +60% de fe' },
  nowork: { icon: '😴', name: 'El trabajo es pecado', bad: 'Estaciones mucho más lentas', good: 'Los seguidores pasan menos hambre' },
};
export const LAW = { noRunFaith: 0.12, impureMult: 3, impureSlow: 3, floorRitual: 1.6, workMult: 0.6, workHunger: 0.55 };

const S = (type, x, z, w = 1.3, d = 1.2) => ({ type, x, z, w, d });
export const STATIONS = [
  S('garden', -9, -3, 1.6, 1.6), S('garden', -9, 0, 1.6, 1.6), S('garden', -9, 3, 1.6, 1.6),
  S('trash', -7, -5.8), S('board', -4.6, -5.8), S('pot', -1.8, -5.8), S('pot', 0, -5.8),
  S('wax', 3.4, -5.8), S('factory', 6, -5.8), S('shop', 9.2, -3.6),
  S('altar', 5.6, -0.4, 2, 2),
  S('counter', -4.4, -1.4), S('counter', -3.1, -1.4), S('counter', -1.8, -1.4), S('counter', -0.5, -1.4),
];
export const STATION_INFO = {
  garden: { icon: '🌱', name: 'Huerto' }, trash: { icon: '🗑️', name: 'Basura' }, board: { icon: '🔪', name: 'Tabla' },
  pot: { icon: '🍳', name: 'Olla' }, wax: { icon: '🧈', name: 'Cera' }, factory: { icon: '🕯️', name: 'Velas' },
  shop: { icon: '🏪', name: 'Vela 6$' }, altar: { icon: '🐸', name: 'Altar' }, counter: { icon: '', name: 'Mesa' },
};
// estaciones que se trabajan con Espacio: entrada -> salida
export const RECIPES = {
  garden: { time: 0.9, out: 'turnip', verb: 'cosechar' },
  board: { time: 1.4, in: 'turnip', out: 'chopped', verb: 'picar' },
  factory: { time: 2, in: 'wax', out: 'candle', verb: 'fabricar vela' },
};
export const SERMON_TIME = 2.2;
export const COOKABLE = ['chopped', 'egg'];
export const seatPos = (i) => ({ x: -5.6 + i * 1.6, z: 5 });
export const visitorPos = (i) => ({ x: 9, z: i ? 4.6 : 2.4 });

// ---------- movimiento ----------
export function collide(o, r) {
  o.x = Math.max(-MAP.x + r, Math.min(MAP.x - r, o.x));
  o.z = Math.max(-MAP.z + r, Math.min(MAP.z - r, o.z));
  for (const b of STATIONS) {
    const hw = b.w / 2, hd = b.d / 2;
    const nx = Math.max(b.x - hw, Math.min(b.x + hw, o.x)), nz = Math.max(b.z - hd, Math.min(b.z + hd, o.z));
    const dx = o.x - nx, dz = o.z - nz, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 1e-6) { o.x = nx + dx / d * r; o.z = nz + dz / d * r; continue; }
    // centro dentro de la caja: salir por el lado más cercano que siga dentro del mapa
    const outs = [[b.x - hw - r, o.z], [b.x + hw + r, o.z], [o.x, b.z - hd - r], [o.x, b.z + hd + r]]
      .filter(([x, z]) => Math.abs(x) <= MAP.x - r && Math.abs(z) <= MAP.z - r)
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
  const k = Math.min(1, BAL.accel * STEP);
  p.vx += (x * sp - p.vx) * k; p.vz += (z * sp - p.vz) * k;
  p.x += p.vx * STEP; p.z += p.vz * STEP;
  if (len > 0.15) p.a = Math.atan2(x, z);
  collide(p, BAL.radius);
}

// ---------- objetivos de interacción ----------
export function accepts(st, k) {
  switch (st.type) {
    case 'trash': return true;
    case 'counter': return !st.item;
    case 'board': case 'factory': return !st.item && RECIPES[st.type].in === k;
    case 'pot': return !st.item && COOKABLE.includes(k);
    case 'altar': return k === 'candle' && st.n < BAL.candlesNeeded;
  }
  return false;
}
export function canTake(st, s) {
  switch (st.type) {
    case 'wax': return true;
    case 'shop': return s.money >= BAL.candlePrice;
    case 'pot': return st.item === 'meal' || st.item === 'burnt';
    case 'board': case 'factory': case 'counter': return !!st.item;
  }
  return false;
}
export function canWork(st) {
  if (st.type === 'garden') return st.grow <= 0;
  if (st.type === 'altar') return st.n >= BAL.candlesNeeded;
  return !!RECIPES[st.type] && st.item === RECIPES[st.type].in;
}
export const edgeDist = (st, p) => Math.hypot(Math.max(0, Math.abs(p.x - st.x) - st.w / 2), Math.max(0, Math.abs(p.z - st.z) - st.d / 2));

function best(p, list) {
  let win = null, score = Infinity;
  for (const c of list) {
    if (c.d > c.reach) continue;
    const dx = c.o.x - p.x, dz = c.o.z - p.z, l = Math.hypot(dx, dz) || 1;
    const v = c.d - 0.8 * (dx / l * Math.sin(p.a) + dz / l * Math.cos(p.a));
    if (v < score) { score = v; win = c; }
  }
  return win && { kind: win.kind, o: win.o };
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const stationC = (p, list) => list.map((o) => ({ kind: 'station', o, d: edgeDist(o, p), reach: 1 }));

export function useTarget(p, s) {
  const c = p.held
    ? [...stationC(p, s.stations.filter((st) => accepts(st, p.held))),
      ...(p.held === 'meal' ? s.followers.filter((f) => f.hunger > BAL.hungry).map((o) => ({ kind: 'follower', o, d: dist(o, p), reach: 1.8 })) : [])]
    : [...stationC(p, s.stations.filter((st) => canTake(st, s))),
      ...s.items.filter((i) => !i.air && i.k !== 'coin').map((o) => ({ kind: 'item', o, d: dist(o, p), reach: 1.3 }))];
  return best(p, c);
}
export function workTarget(p, s) {
  return best(p, [...stationC(p, s.stations.filter(canWork)).map((c) => (c.o.type === 'altar' ? { ...c, reach: BAL.ritualRange - 1 } : c)),
    ...s.visitors.map((o) => ({ kind: 'visitor', o, d: dist(o, p), reach: 1.9 }))]);
}
