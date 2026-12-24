// El mapa de 5 zonas (A6): puertas, raciones de la olla, gente y elecciones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { BAL, MAP, ROOMS, STATIONS, SOLIDS, DOOR, roomOf, stepPlayer } from '../shared/config.js';
import { FEATURES } from '../shared/features/index.js';
import { ZONES } from '../shared/features/zones.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; g.stainT = 1e9; return [g, p]; };
const inp = (x, z = 0) => ({ s: 0, x, z, r: false, w: false, a: null });

test('andando hacia un lado se da la vuelta al mapa, y el navegador lo predice igual', () => {
  for (const dir of [1, -1]) {
    const [g, p] = setup(); Object.assign(p, { x: dir * 5, z: 0.5 });
    const s = JSON.parse(JSON.stringify(g.snapshot())), me = s.players[0], seen = ['temple'];
    for (let i = 0; i < 30 * 40 && seen.length < 6; i++) {
      // en el templo hay una estatua, pero el pasillo de las puertas está libre
      g.input(p, inp(dir)); g.tick(); stepPlayer(me, inp(dir), s); assert.ok(Math.abs(me.x - p.x) < 1e-6);
      if (roomOf(p).id !== seen.at(-1)) seen.push(roomOf(p).id);
    }
    const ring = ['temple', 'town', 'workshop', 'garden', 'kitchen', 'temple']; assert.deepEqual(seen, dir > 0 ? ring : ring.reverse());
  }
});
test('solo se cruza por la puerta y empujando', () => {
  const [g, p] = setup(); const go = (z, x) => { Object.assign(p, { x: MAP.x - BAL.radius, z, vx: 0, vz: 0 }); for (let i = 0; i < 20; i++) { g.input(p, inp(x)); g.tick(); } return roomOf(p).id; };
  assert.equal(go(0, 0), 'temple'); assert.equal(go(DOOR + 1, 1), 'temple'); assert.equal(go(0, 1), 'town');
});
test('cada cosa está dentro de su zona y el pasillo de las puertas queda libre', () => {
  for (const o of [...STATIONS, ...SOLIDS, ...Object.values(ZONES)]) {
    const x = Math.abs(o.x - roomOf(o).x);
    assert.ok(x + o.w / 2 <= MAP.x + 0.05 && Math.abs(o.z) + o.d / 2 <= MAP.z + 0.05, JSON.stringify(o));
    assert.ok(x < 7 && x > 0 || Math.abs(o.z) - o.d / 2 > DOOR || x === 0, `tapa una puerta: ${JSON.stringify(o)}`);
  }
  assert.equal(STATIONS.filter((s) => s.room === 'garden' && !s.zone).length, 4); assert.equal(ROOMS.length, 5);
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
