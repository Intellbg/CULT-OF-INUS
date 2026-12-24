// C4: energía. Prueba añadida por A al integrar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { BAL, stepPlayer } from '../shared/config.js';
import { STAMINA } from '../shared/features/stamina.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; return [g, p]; };
const inp = (i, o) => ({ s: i, x: i % 60 < 30 ? 1 : -1, z: 0, r: true, w: false, a: null, ...o });
const go = (g, p, sec, o) => { for (let i = 0; i < sec * 30; i++) { p.x = 0; p.z = 2; g.input(p, inp(0, o)); g.tick(); } };

test('correr agota, agotado solo se anda y al reponerse se vuelve a correr', () => {
  const [g, p] = setup(); go(g, p, 2); assert.ok(p.vx > BAL.walk + 1);
  go(g, p, STAMINA.drain - 1.5); assert.ok(p.mod.stamina.tired); assert.ok(p.vx <= BAL.walk + 0.1);
  go(g, p, STAMINA.refill, { r: false }); assert.ok(!p.mod.stamina.tired); assert.equal(p.mod.stamina.now, STAMINA.max);
  go(g, p, 1); assert.ok(p.vx > BAL.walk + 1);
  p.mod.stamina = { now: 0, tired: true }; g.startDay(2); assert.deepEqual(p.mod.stamina, { now: STAMINA.max, tired: false });
});
test('el navegador predice lo mismo que el servidor', () => {
  const [g, p] = setup(), snap = JSON.parse(JSON.stringify(g.snapshot())), me = snap.players[0];
  for (let i = 0; i < 240; i++) { g.input(p, inp(i)); g.tick(); stepPlayer(me, inp(i), snap); }
  assert.ok(Math.abs(me.x - p.x) < 1e-6 && Math.abs(me.mod.stamina.now - p.mod.stamina.now) < 1e-6); assert.equal(me.mod.stamina.tired, p.mod.stamina.tired);
});
