// El mapa de 5 zonas (A6): puertas, raciones de la olla, gente y elecciones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from './ready.js';
import { BAL, ITEMS, ROOMS, STATIONS, SOLIDS, DOOR, edgeDist, roomOf, stepPlayer } from '../shared/config.js';
import { FEATURES } from '../shared/features/index.js';
import { priceOf } from '../shared/features/town.js';
import { ZONES } from '../shared/features/zones.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; g.stainT = 1e9; return [g, p]; };
const inp = (x, z = 0) => ({ s: 0, x, z, r: false, w: false, a: null });

const PUSH = { left: [-1, 0], right: [1, 0], back: [0, -1], front: [0, 1] };
const inside = (r, d, k = 1.5) => ({ x: r.x + d.x - d.dx * k, z: d.z - d.dz * k, vx: 0, vz: 0 });
test('las puertas son las del dibujo y llevan de ida y vuelta; el navegador lo predice igual', () => {
  const pairs = new Set();
  for (const r of ROOMS) for (const d of r.doors) {
    pairs.add([r.id, d.to].sort().join('-'));
    const [g, p] = setup(); Object.assign(p, inside(r, d)); g.mod.zones.open = { yard: true, kitchen: true, workshop: true };
    const s = JSON.parse(JSON.stringify(g.snapshot())), me = s.players[0], [x, z] = PUSH[d.side];
    const push = (a, b, until) => { for (let i = 0; i < 60 && roomOf(p).id !== until; i++) { g.input(p, inp(a, b)); g.tick(); stepPlayer(me, inp(a, b), s); assert.ok(Math.hypot(me.x - p.x, me.z - p.z) < 1e-6); } assert.equal(roomOf(p).id, until); };
    push(x, z, d.to); push(d.twin.dx, d.twin.dz, r.id);
  }
  assert.deepEqual([...pairs].sort(), ['cave-forest', 'forest-town', 'garden-kitchen', 'garden-town', 'kitchen-temple', 'temple-town', 'temple-workshop', 'town-workshop']);
});
test('solo se cruza por la puerta y empujando', () => {
  for (const r of ROOMS) for (const d of r.doors) {
    const go = (side, on) => { const [g, p] = setup(); Object.assign(p, inside(r, d, BAL.radius)); if (d.dx) p.z += side; else p.x += side; for (let i = 0; i < 20; i++) { g.input(p, inp(d.dx * on, d.dz * on)); g.tick(); } return roomOf(p).id; };
    assert.equal(go(0, 0), r.id); assert.equal(go(DOOR + 0.5, 1), r.id); assert.equal(go(0, 1), d.to);
  }
});
test('cada cosa está dentro de su zona, no tapa puertas y no deja huecos donde quedarse encajado', () => {
  const all = [...STATIONS.filter((s) => !s.zone), ...SOLIDS, ...Object.values(ZONES)];
  for (const o of all) {
    const r = roomOf(o), x = Math.abs(o.x - r.x);
    assert.ok(x + o.w / 2 <= r.hx + 0.05 && Math.abs(o.z) + o.d / 2 <= r.hz + 0.05, JSON.stringify(o));
    for (const d of r.doors) { const q = inside(r, d, 1.2); assert.ok(edgeDist(o, q) > BAL.radius, `tapa la puerta a ${d.to}: ${JSON.stringify(o)}`); }
    for (const q of all) {
      if (q === o || roomOf(q) !== r || Math.abs(q.z - o.z) > (q.d + o.d) / 2) continue;
      const gap = Math.abs(q.x - o.x) - (q.w + o.w) / 2; assert.ok(gap < BAL.radius * 2 || gap > BAL.radius * 2 + 0.3, `hueco de ${gap.toFixed(2)} entre ${JSON.stringify(o)} y ${JSON.stringify(q)}`);
    }
  }
  assert.equal(STATIONS.filter((s) => s.room === 'garden' && !s.zone).length, 4); assert.equal(ROOMS.length, 7);
});
test('la olla da las raciones de BAL.potServings y luego queda vacía', () => {
  const [g] = setup(), o = g.stations.find((s) => s.type === 'pot'); g.put(o, 'chopped');
  for (let i = 0; i < 30 * (BAL.cookTime + 0.2); i++) g.tick();
  for (let i = 0; i < BAL.potServings; i++) assert.equal(g.take(o), 'meal'); assert.equal(o.item, null); assert.equal(g.take(o), null);
});
test('gente nueva y elegir con 1, 2 y 3; votando, el 3 no cuenta', () => {
  const [g, p] = setup(), got = [], f = { choose: (q, n) => got.push([q.id, n]) }; FEATURES.push(f);
  try { for (const a of ['v0', 'v1', 'v2']) g.act(p, a); g.goPart('night'); g.act(p, 'v2'); g.act(p, 'v1'); } finally { FEATURES.pop(); }
  assert.deepEqual(got, [[p.id, 0], [p.id, 1], [p.id, 2]]); assert.equal(g.vote.by[p.id], 1);
  g.addNpc({ x: 41, z: 1 }); assert.equal(g.snapshot().npcs[0].x, 41); g.finish('lose', ''); g.start(); assert.equal(g.npcs.length, 0);
});
test('multiplicadores nuevos: bandeja, quemado, crecimiento, habilidad y precios', () => {
  const [g, p] = setup(), pot = g.stations.find((s) => s.type === 'pot'), plot = g.stations.find((s) => s.type === 'garden');
  const f = { carry: () => 2, burn: () => 0.5, grow: () => 2, skill: () => 3 }; FEATURES.push(f);
  try {
    Object.assign(pot, { item: 'meal', n: 3, prog: 0 }); plot.grow = 2; plot.mod.wet = true; for (let i = 0; i < 30; i++) g.tick();
    assert.ok(Math.abs(pot.prog - 0.5 / BAL.burnTime) < 0.01); assert.ok(plot.grow < 0.05);
    Object.assign(p, { x: pot.x, z: pot.z + 1.1, vx: 0, vz: 0, a: Math.PI }); g.act(p, 'use'); assert.equal(p.held, 'meal'); assert.equal(p.more, 1); assert.equal(pot.n, 1);
    for (const x of [-3, 3]) { const q = g.addNpc({ x, z: 1.5 }); q.hungry = true; Object.assign(p, { x: q.x, z: q.z - 1, a: 0 }); g.act(p, 'use'); assert.equal(q.hungry, false); } assert.equal(p.held, null);
    Object.assign(p, { x: plot.x, z: plot.z + 1.4, a: Math.PI }); plot.grow = 0; for (let i = 0; i < 11; i++) { g.input(p, { ...inp(0), w: true }); g.tick(); } assert.equal(p.held, 'turnip');
  } finally { FEATURES.pop(); }
  g.mod.market = 2; assert.equal(priceOf('candle', g), ITEMS.candle.price * 2); assert.equal(priceOf('egg', g), 0);
});
