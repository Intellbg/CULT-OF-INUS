// C5 y B5: suciedad que frena y veteranía. Pruebas añadidas por A al integrar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { stepPlayer } from '../shared/config.js';
import { DIRT } from '../shared/features/dirt.js';
import { STAGES, stageOf } from '../shared/features/veterans.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; g.stainT = 1e9; return [g, p]; };
const inp = { s: 0, x: 1, z: 0, r: false, w: false, a: null };
const speed = (g, p) => { p.vx = 0; for (let i = 0; i < 30; i++) { p.x = 0; p.z = 2; g.input(p, inp); g.tick(); } return p.vx; };

test('pisar una mancha frena, y muchas manchas frenan a todos', () => {
  const [g, p] = setup(), normal = speed(g, p);
  const o = g.spawn('stain', 0, 2, { prog: 0 }); assert.ok(Math.abs(speed(g, p) / normal - DIRT.step) < 0.05);
  g.items = g.items.filter((i) => i !== o); assert.ok(Math.abs(speed(g, p) - normal) < 0.01);
  for (let i = 0; i < DIRT.many; i++) g.spawn('stain', 6, 4, { prog: 0 }); assert.ok(Math.abs(speed(g, p) / normal - DIRT.slow) < 0.05);
});
test('el navegador predice el freno de la mancha igual que el servidor', () => {
  const [g, p] = setup(); Object.assign(p, { x: -1.5, z: 2 }); g.spawn('stain', 0, 2, { prog: 0 });
  const s = JSON.parse(JSON.stringify(g.snapshot())), me = s.players[0];
  for (let i = 0; i < 40; i++) { g.input(p, inp); g.tick(); stepPlayer(me, inp, s); }
  assert.ok(Math.abs(me.x - p.x) < 1e-6);
});
test('los fieles pasan de fervorosos a racionales con los días', () => {
  const [g] = setup(), f = g.followers[0]; assert.equal(stageOf(f, g), 'fervent');
  g.startDay(2); assert.equal(stageOf(f, g), 'faithful'); g.startDay(3); assert.equal(stageOf(f, g), 'rational'); assert.equal(STAGES.rational.fail, 0);
});
