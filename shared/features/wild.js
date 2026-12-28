// Expediciones: reglas. Zonas salvajes (`wild: true` en shared/rooms) con materiales y bichos, y un combate rápido. Archivo de A.
// Clic o Espacio: golpe; mantener y soltar: golpe cargado. Clic derecho o F: esquivar. Los materiales pasan al almacén del grupo al salir a la plaza.
// Moverse, golpear y esquivar van en `speed` y `move`, que también se ejecutan en el navegador: sin azar. El daño lo decide solo el servidor, en `tick`.
import { BAL, STEP, isOpen } from '../balance.js';
import { ITEMS } from '../tasks.js';
import { SOLIDS, place, room, roomOf } from '../rooms/index.js';
import { isShut } from './zones.js';
import { valueOf } from '../upgrades.js';
import { count } from './missions.js';

export const MATS = { wood: { icon: '🪵', name: 'madera' }, resin: { icon: '🍯', name: 'resina' }, crystal: { icon: '💎', name: 'cristal' } };
export const HERO = {
  hp: 5, reach: 1.9, arc: 1.3, every: 0.3, swing: 0.18,       // corazones; alcance, medio ángulo y segundos entre golpes
  charge: 0.6, big: 2.6, bigDamage: 3,                        // golpe cargado: cuánto hay que mantener, su radio y su daño
  dash: 0.2, dashSpeed: 14, dashEvery: 0.7,                   // esquivar: mientras dura, nada hace daño
  safe: 1, down: 10, alone: 3, revive: 1.5,                   // segundos sin recibir daño tras un golpe; tumbado con compañeros y solo; levantar a otro
  xp: [6, 16, 32, 55],                                        // bichos para subir de nivel: cada nivel, un corazón; cada dos, más daño
};
// act: cómo ataca. rush = embiste, spit = dispara de lejos, stomp = salta y golpea alrededor. warn: segundos de aviso; rest: de descanso
export const MOBS = {
  shroom: { name: 'Seta con prisa', hp: 3, speed: 2.4, act: 'rush', from: 4, warn: 0.55, rest: 1, drop: 'resin', r: 0.45 },
  squirrel: { name: 'Ardilla atea', hp: 2, speed: 2.8, act: 'spit', from: 6.5, warn: 0.5, rest: 1.7, drop: 'resin', r: 0.4 },
  bat: { name: 'Murciélago sonámbulo', hp: 3, speed: 3.4, act: 'rush', from: 5, warn: 0.4, rest: 0.8, drop: 'resin', r: 0.4 },
  boulder: { name: 'Pedrusco con mal genio', hp: 7, speed: 1.7, act: 'stomp', from: 2, warn: 0.8, rest: 1.3, drop: 'crystal', r: 0.6 },
};
export const ACT = { rushSpeed: 9.5, rushTime: 0.42, shotSpeed: 6.5, shotTime: 2.2, stomp: 2.3 };
// quién sale en cada zona, cuántos a la vez (más uno por cada compañero que haya allí) y cada cuánto
export const SPAWN = { forest: { list: ['shroom', 'shroom', 'squirrel'], max: 3, every: 3.5 }, cave: { list: ['bat', 'bat', 'boulder'], max: 4, every: 3 } };
const RESPAWN = 30; // segundos en volver a salir lo recogido
const spots = (id, mat, list) => list.map(([x, z]) => ({ ...place(id, x, z), room: id, mat }));
/** Lo que se recoge a golpes. Su estado está en g.mod.wild.nodes, en el mismo orden */
export const NODES = [
  ...spots('forest', 'wood', [[-7.5, -4], [-1, -4.6], [1.6, -0.6], [7.8, 4], [-6.4, 4.4], [8, -1.6]]), ...spots('forest', 'resin', [[-0.4, 1.6], [6.6, 1]]),
  ...spots('cave', 'crystal', [[-6.5, -4], [0.6, -4.2], [7.6, 0.8], [-1, 4]]), ...spots('cave', 'resin', [[7, 4]]),
];
const NODE = { hp: 3, gives: 2, r: 0.55 };

// reliquias: se hacen en la mesa del taller con lo del almacén
export const RELICS = { idol: { need: { wood: 3, resin: 2 }, faith: 14 }, crown: { need: { crystal: 3, resin: 2 }, faith: 26 } };
export const OFFER = [1, 0.6, 0.3]; // lo que vale cada una igual en el mismo día; luego la estatua no quiere más
export const TABLE = { ...place('workshop', 4.6, 2.5), w: 1.8, d: 1.2 };
const ALTAR = { ...place('temple', 0, -5.9), w: 2.2, d: 2.2 }; // un poco más grande que la estatua: con una reliquia en la mano, ofrecerla va antes que rezar

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const off = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
export const isWild = (o) => !!roomOf(o).wild;
const fighting = (p, s) => s.phase === 'play' && isOpen(s) && isWild(p) && !!p.mod?.wild;
export const levelUp = (p) => HERO.xp.filter((n) => (p.mod?.wild?.xp ?? 0) >= n).length;
export const maxHp = (p, s) => HERO.hp + levelUp(p) + valueOf(s, 'armor', 0);
const damage = (p, g) => 1 + Math.floor(levelUp(p) / 2) + valueOf(g, 'staff', 0);
export const has = (s, need) => Object.entries(need).every(([k, n]) => (s.mod.wild?.stash[k] ?? 0) >= n);
/** Fe que da ahora esa reliquia en la estatua; 0 = hoy ya no quiere más */
export const offerOf = (k, s) => (RELICS[k]?.faith ?? 0) * (OFFER[s.mod.wild?.offered[k] ?? 0] ?? 0);
/** Lo mismo, ya con lo que toca según los jugadores: el número que se enseña */
export const offerShown = (k, s) => Math.round(offerOf(k, s) * (BAL.faithByPlayers[s.players.length] ?? 1));
export const atTable = (p, s) => s.phase === 'play' && s.part === 'work' && !p.held && !isShut('workshop', s)
  && Math.hypot(Math.max(0, Math.abs(p.x - TABLE.x) - TABLE.w / 2), Math.max(0, Math.abs(p.z - TABLE.z) - TABLE.d / 2)) < 0.9;

const BLOCKS = SOLIDS.filter(isWild);
/** Mantiene a alguien dentro de su zona `r` y fuera de árboles y peñascos. true = ha chocado */
function keep(o, r, zone) {
  const x = o.x, z = o.z;
  o.x = Math.max(zone.x - zone.hx + r, Math.min(zone.x + zone.hx - r, o.x)); o.z = Math.max(-zone.hz + r, Math.min(zone.hz - r, o.z));
  for (const b of BLOCKS) {
    const nx = Math.max(b.x - b.w / 2, Math.min(b.x + b.w / 2, o.x)), nz = Math.max(b.z - b.d / 2, Math.min(b.z + b.d / 2, o.z)), dx = o.x - nx, dz = o.z - nz, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 1e-6) { o.x = nx + dx / d * r; o.z = nz + dz / d * r; } else o.z = b.z + (o.z < b.z ? -1 : 1) * (b.d / 2 + r);
  }
  return Math.abs(o.x - x) + Math.abs(o.z - z) > 1e-6;
}

const fresh = () => ({ hp: HERO.hp, xp: 0, sack: {}, dash: 0, dashCd: 0, dir: 0, cd: 0, swing: 0, held: 0, was: false, hit: '', safe: 0, down: 0, help: 0 });
const pour = (to, from) => { for (const [k, n] of Object.entries(from)) to[k] = (to[k] ?? 0) + n; };

/** Le hacen daño a un jugador desde `o` */
function hurt(g, p, o) {
  const m = p.mod.wild;
  if (m.safe > 0 || m.dash > 0 || m.down > 0) return;
  m.hp--; m.safe = HERO.safe;
  const d = dist(p, o) || 1; p.vx += (p.x - o.x) / d * 9; p.vz += (p.z - o.z) / d * 9;
  g.emit('hurt', p, { id: p.id });
  if (m.hp > 0) return;
  m.down = g.players.some((q) => q !== p && roomOf(q) === roomOf(p) && !q.mod.wild.down) ? HERO.down : HERO.alone; m.help = 0; m.dash = 0;
  g.emit('down', p, { n: p.name });
}
/** Lo recoge del suelo el siguiente que pase */
const drop = (g, mat, o, n = 1) => { for (let i = 0; i < n; i++) { const a = g.rng() * 6.28; g.mod.wild.drops.push({ id: g.id(), mat, x: o.x + Math.sin(a) * 0.6, z: o.z + Math.cos(a) * 0.6, t: 25 }); } };

function strike(g, p, big) {
  const w = g.mod.wild, reach = big ? HERO.big : HERO.reach, force = damage(p, g) * (big ? HERO.bigDamage : 1);
  const inside = (o, r) => { const d = dist(o, p); return d < reach + r && (big || d < 0.8 || off(Math.atan2(o.x - p.x, o.z - p.z), p.a) < HERO.arc); };
  for (const o of w.mobs) {
    const kind = MOBS[o.kind];
    if (!inside(o, kind.r)) continue;
    o.hp -= force; o.hurt = 0.15; const d = dist(o, p) || 1, push = kind.act === 'stomp' ? 2 : 6;
    o.vx = (o.x - p.x) / d * push; o.vz = (o.z - p.z) / d * push;
    if (o.st === 'warn' && big) { o.st = 'rest'; o.t = kind.rest; } // el golpe cargado corta el ataque
    g.emit('hit', o, { v: force });
    if (o.hp > 0) continue;
    const m = p.mod.wild, before = levelUp(p);
    m.xp++; if (g.rng() < 0.6) drop(g, kind.drop, o); g.emit('kill', o); count(g, 'mobs');
    if (levelUp(p) > before) { m.hp = maxHp(p, g); g.emit('level', p, { id: p.id, n: levelUp(p) + 1 }); }
  }
  w.mobs = w.mobs.filter((o) => o.hp > 0);
  NODES.forEach((n, i) => {
    const q = w.nodes[i];
    if (q.t > 0 || !inside(n, NODE.r)) return;
    q.hp -= force; g.emit('chop', n);
    if (q.hp <= 0) { q.t = RESPAWN; drop(g, n.mat, n, NODE.gives); }
  });
}

function mobTick(g, o, foes) {
  const kind = MOBS[o.kind], zone = roomOf(o), p = foes.filter((q) => roomOf(q) === zone).sort((a, b) => dist(a, o) - dist(b, o))[0];
  o.hurt = Math.max(0, o.hurt - STEP); o.t -= STEP;
  o.x += o.vx * STEP; o.z += o.vz * STEP; o.vx *= 0.85; o.vz *= 0.85;
  const step = (a, v) => { o.x += Math.sin(a) * v * STEP; o.z += Math.cos(a) * v * STEP; };
  if (o.st === 'rush') {
    step(o.a, ACT.rushSpeed);
    for (const q of foes) if (dist(q, o) < kind.r + 0.45) hurt(g, q, o);
    if (keep(o, kind.r, zone) || o.t <= 0) { o.st = 'rest'; o.t = kind.rest; }
    return;
  }
  if (o.st === 'warn') {
    if (o.t <= 0) {
      if (kind.act === 'rush') { o.st = 'rush'; o.t = ACT.rushTime; return; }
      if (kind.act === 'spit') g.mod.wild.shots.push({ id: g.id(), x: o.x, z: o.z, a: o.a, t: ACT.shotTime });
      else { g.emit('stomp', o); for (const q of foes) if (dist(q, o) < ACT.stomp) hurt(g, q, o); }
      o.st = 'rest'; o.t = kind.rest;
    }
  } else if (p) {
    const d = dist(p, o), to = Math.atan2(p.x - o.x, p.z - o.z);
    o.a = to;
    if (o.st === 'rest') { if (o.t <= 0) o.st = 'walk'; else if (kind.act === 'spit' && d < 4) step(to + Math.PI, kind.speed * 0.8); }
    else if (d < kind.from) { o.st = 'warn'; o.t = kind.warn; }
    else step(to, kind.speed);
  }
  for (const q of g.mod.wild.mobs) { const d = dist(q, o); if (q !== o && d < 0.8 && d > 0.01) { o.x += (o.x - q.x) / d * 0.03; o.z += (o.z - q.z) / d * 0.03; } }
  keep(o, kind.r, zone);
}

function spawn(g, id, team) {
  const w = g.mod.wild, r = room(id), { list, max, every } = SPAWN[id];
  if ((w.next[id] -= STEP) > 0) return;
  w.next[id] = every;
  if (w.mobs.filter((o) => roomOf(o) === r).length >= max + team.length - 1) return;
  for (let i = 0; i < 12; i++) {
    const at = place(id, (g.rng() * 2 - 1) * (r.hx - 1), (g.rng() * 2 - 1) * (r.hz - 1));
    if (team.some((p) => dist(p, at) < 5.5)) continue;
    const kind = list[Math.floor(g.rng() * list.length)], o = { id: g.id(), kind, ...at, a: 0, vx: 0, vz: 0, hurt: 0, hp: MOBS[kind].hp + Math.floor((g.day - 1) / 2), st: 'rest', t: 0.6 };
    keep(o, MOBS[kind].r, r); w.mobs.push(o); g.emit('poof', o); return;
  }
}
/** A la plaza, junto a la salida */
function home(p) { const d = room('town').doors.find((q) => q.to === 'forest'); Object.assign(p, { x: room('town').x + d.x - d.dx * 1.5, z: d.z, vx: 0, vz: 0 }); }
const empty = () => ({ mobs: [], shots: [], drops: [], nodes: NODES.map(() => ({ hp: NODE.hp, t: 0 })), next: { forest: 0, cave: 0 }, offered: {} });

export default {
  // partida, mod.wild: { mobs, shots, drops, nodes, next, offered: reliquias dadas hoy, stash: almacén del grupo }
  // jugador, mod.wild: { hp, xp: bichos tumbados, sack: lo que lleva encima, down: segundos que le quedan tumbado... }
  start(g) { g.mod.wild = { ...empty(), stash: { wood: 0, resin: 0, crystal: 0 } }; },
  player(p) { p.mod.wild = fresh(); },
  dawn(g) { Object.assign(g.mod.wild, empty()); for (const p of g.players) Object.assign(p.mod.wild, fresh(), { xp: p.mod.wild.xp, hp: maxHp(p, g) }); },
  // al acabar la jornada, quien siga fuera vuelve corriendo con lo suyo
  evening(g) { for (const p of g.players) if (isWild(p)) { if (!p.mod.wild.down) pour(g.mod.wild.stash, p.mod.wild.sack); Object.assign(p.mod.wild, { sack: {}, down: 0, hp: maxHp(p, g) }); home(p); } Object.assign(g.mod.wild, { mobs: [], shots: [] }); },

  speed: (p, inp, s) => (fighting(p, s) && p.mod.wild.down > 0 ? 0 : 1),
  move(p, inp, s) {
    const m = p.mod.wild;
    if (!m) return;
    for (const k of ['dash', 'dashCd', 'cd', 'swing']) m[k] = Math.max(0, m[k] - STEP);
    if (!fighting(p, s) || m.down > 0) { m.held = 0; m.was = !!inp.w; m.dash = 0; return; }
    if (inp.a === 'throw' && !m.dashCd) { m.dash = HERO.dash; m.dashCd = valueOf(s, 'dodge', HERO.dashEvery); m.dir = Math.hypot(inp.x, inp.z) > 0.15 ? Math.atan2(inp.x, inp.z) : p.a; }
    if (m.dash > 0) { p.vx = Math.sin(m.dir) * HERO.dashSpeed; p.vz = Math.cos(m.dir) * HERO.dashSpeed; }
    const swing = (how) => {
      // se gira solo hacia el bicho o el material más cercano
      const near = [...(s.mod.wild?.mobs ?? []), ...NODES.filter((n, i) => !(s.mod.wild?.nodes[i].t > 0))].filter((o) => dist(o, p) < HERO.reach + 0.9).sort((a, b) => (a.kind ? 0 : 1) - (b.kind ? 0 : 1) || dist(a, p) - dist(b, p))[0];
      if (near) p.a = Math.atan2(near.x - p.x, near.z - p.z);
      m.hit = how; m.swing = HERO.swing; m.cd = HERO.every; m.big = how === 'big';
    };
    if (inp.w && !m.was && !m.cd) swing('light');
    if (inp.w) m.held += STEP; else { if (m.held >= HERO.charge) swing('big'); m.held = 0; }
    m.was = !!inp.w;
  },

  tick(g) {
    const w = g.mod.wild;
    if (g.mod.tutorial) return;
    for (const p of g.players) {
      const m = p.mod.wild, out = isWild(p);
      m.safe = Math.max(0, m.safe - STEP);
      if (!out) { // de vuelta: al almacén, y como nuevo
        if (Object.keys(m.sack).length) { pour(w.stash, m.sack); g.emit('haul', p, { sack: m.sack }); m.sack = {}; }
        m.hp = maxHp(p, g); m.hit = ''; continue;
      }
      if (m.down > 0) { if ((m.down -= STEP) <= 0) { const kept = Object.entries(m.sack).map(([k, n]) => [k, Math.floor(n * valueOf(g, 'sack', 0))]).filter(([, n]) => n); Object.assign(m, { down: 0, sack: Object.fromEntries(kept), hp: maxHp(p, g) }); home(p); } continue; }
      if (m.hit) { strike(g, p, m.hit === 'big'); m.hit = ''; }
      w.drops = w.drops.filter((o) => { if (dist(o, p) > 1.6) return true; m.sack[o.mat] = (m.sack[o.mat] ?? 0) + 1; g.emit('gather', p, { mat: o.mat }); return false; });
    }
    w.drops = w.drops.filter((o) => (o.t -= STEP) > 0);
    for (const q of w.nodes) if (q.t > 0 && (q.t -= STEP) <= 0) { q.t = 0; q.hp = NODE.hp; }
    const foes = g.players.filter((p) => isWild(p) && !p.mod.wild.down);
    for (const id of Object.keys(SPAWN)) {
      const team = g.players.filter((p) => roomOf(p).id === id);
      if (team.length) spawn(g, id, team); else { w.mobs = w.mobs.filter((o) => roomOf(o).id !== id); w.next[id] = 1; }
    }
    for (const o of w.mobs) mobTick(g, o, foes);
    w.shots = w.shots.filter((o) => {
      o.x += Math.sin(o.a) * ACT.shotSpeed * STEP; o.z += Math.cos(o.a) * ACT.shotSpeed * STEP; o.t -= STEP;
      const p = foes.find((q) => dist(q, o) < 0.55);
      if (p && !p.mod.wild.dash) { hurt(g, p, o); return false; }
      return o.t > 0 && !keep(o, 0.15, roomOf(o));
    });
  },

  // comerse una sopa cura
  event(e, g) { if (e.k === 'ate') { const p = g.players.find((q) => q.id === e.id); if (p) p.mod.wild.hp = Math.min(maxHp(p, g), p.mod.wild.hp + 2); } },

  targets(p, s) {
    const v = offerOf(p.held, s);
    if (v) return [{ ...ALTAR, feature: 'wild', id: 'offer', verb: `ofrecer ${ITEMS[p.held].name} (+${offerShown(p.held, s)} fe)` }];
    return isWild(p) ? s.players.filter((q) => q.id !== p.id && q.mod?.wild?.down > 0).map((q) => ({ x: q.x, z: q.z, w: 0.6, d: 0.6, feature: 'wild', id: q.id, verb: `levantar a ${q.name}` })) : [];
  },
  work(p, o, rate, g) {
    if (o.feature !== 'wild') return;
    if (o.id === 'offer') {
      const v = offerOf(p.held, g), { offered } = g.mod.wild;
      if (!v) return;
      offered[p.held] = (offered[p.held] ?? 0) + 1; p.held = null; g.addFaith(v, ALTAR, p); g.emit('done', ALTAR); count(g, 'relic');
      return;
    }
    const q = g.players.find((r) => r.id === o.id), m = q?.mod.wild;
    if (!m?.down) return;
    if ((m.help += rate / HERO.revive) >= 1) { Object.assign(m, { down: 0, help: 0, hp: 2, safe: 2 }); g.emit('done', q); }
  },

  // id: la reliquia que se fabrica en la mesa del taller
  pick(p, id, g) {
    if (!Object.hasOwn(RELICS, id) || !atTable(p, g)) return;
    const { need } = RELICS[id];
    if (!has(g, need)) { g.emit('nope', p); return; }
    for (const [k, n] of Object.entries(need)) g.mod.wild.stash[k] -= n;
    p.held = id; g.emit('done', TABLE);
  },
};
