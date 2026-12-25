// Fase 5: se empieza de cero, con todo roto y el taller cerrado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { BAL, isBroken, roomOf, stepPlayer, room } from '../shared/config.js';
import { DOORS, GATES, isShut } from '../shared/features/zones.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); return [g, p]; };
const hold = (g, p, sec, o = {}) => { for (let i = 0; i < sec * 30; i++) { g.input(p, { s: i, x: 0, z: 0, r: false, w: true, a: null, ...o }); g.tick(); } };

test('empieza sin fieles, sucio, con los pollos en el huerto y todo por arreglar', () => {
  const g = new Game(), p = g.join('a'); g.start();
  assert.equal(g.followers.length, 0); assert.ok(g.stains().length >= 4 && g.stains().length <= BAL.startStains); assert.ok(g.chickens.every((c) => roomOf(c).id === 'garden'));
  g.goPart('work'); const pot = g.stations.find((s) => s.type === 'pot'); assert.ok(isBroken(pot)); assert.equal(g.put(pot, 'chopped'), false);
  Object.assign(p, { x: pot.x, z: pot.z + 1.2, a: Math.PI }); hold(g, p, 4.2); assert.ok(!isBroken(pot)); assert.equal(g.put(pot, 'chopped'), true); assert.equal(g.phase, 'play');
});
test('las jornadas son cada vez más cortas', () => {
  const [g] = setup(); let last = Infinity;
  for (let d = 1; d <= BAL.dayGoals.length; d++) { g.day = d; g.goPart('work'); assert.ok(g.time > 0 && g.time < last); last = g.time; }
});
test('el taller no se cruza hasta pagar, ni en el servidor ni en el navegador', () => {
  for (const q of GATES) {
    const [g, p] = setup(), here = roomOf(q), d = here.doors.find((e) => e.to === q.id); g.goPart('work'); g.stainT = 1e9; g.items = [];
    const at = () => Object.assign(p, { x: here.x + d.x - d.dx * 0.7, z: d.z - d.dz * 0.7, vx: 0, vz: 0 }), go = { x: d.dx, z: d.dz, w: false };
    at(); const me = { ...p, mod: {} }, s = JSON.parse(JSON.stringify(g.snapshot())); hold(g, p, 1, go); assert.equal(roomOf(p), here);
    for (let i = 0; i < 30; i++) stepPlayer(me, { ...go, r: false }, s); assert.equal(roomOf(me), here);
    at(); g.money = DOORS[q.id].price; hold(g, p, 1.8); assert.ok(!isShut(q.id, g)); assert.equal(g.money, 0); assert.ok(g.mod.zones.open.candles);
    at(); hold(g, p, 0.5, go); assert.equal(roomOf(p), room(q.id));
  }
});
