// Pruebas de B2: la multitud de Puertas abiertas y el circuito de La Gran Prueba.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { ENTRY, LAW, BAL, MAP, STATIONS, edgeDist } from '../shared/config.js';
import { bot } from './bot.js';

const seeded = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const setup = (law, n = 1) => {
  const g = new Game(seeded(7)), ps = Array.from({ length: n }, (_, i) => g.join('p' + i));
  g.start(); g.goPart('work'); g.chickens = []; g.stainT = 1e9; g.laws = law ? [law] : []; g.visitorT = 0;
  g.tick(); return [g, ...ps];
};
const feed = (g) => g.followers.forEach((f) => { f.zeal = 100; });
const run = (g, sec) => { for (let i = 0; i < sec * 30; i++) { feed(g); g.tick(); } };
const hold = (g, ps, sec) => { for (let i = 0; i < sec * 30; i++) { feed(g); ps.forEach((p) => g.input(p, { s: 1, x: 0, z: 0, r: false, w: true, a: null })); g.tick(); } };
const near = (p, o, dx = -1) => Object.assign(p, { x: o.x + dx, z: o.z, vx: 0, vz: 0, a: dx > 0 ? -Math.PI / 2 : Math.PI / 2 });

test('sin dogma de entrada, el sermón sigue igual', () => {
  const [g, p] = setup(); assert.equal(g.visitors.length, 1); near(p, g.visitors[0]);
  hold(g, [p], 1.5); assert.equal(g.stats.converts, 0); hold(g, [p], 1); assert.equal(g.stats.converts, 1);
});
test('Puertas abiertas: llega un grupo y a cada uno se le saluda en un momento', () => {
  const [g, p] = setup('open'); assert.equal(g.visitors.length, 5);
  g.visitors.forEach((v) => { v.mod.ages = { kind: 'adult', years: 40 }; }); // la edad cambia la espera
  near(p, g.visitors[0], 0.6); hold(g, [p], ENTRY.greetTime + 0.1); assert.equal(g.stats.converts, 1); assert.equal(g.visitors.length, 4);
  run(g, ENTRY.crowdWait); assert.equal(g.visitors.length, 0, 'los que no se atienden se van');
  run(g, ENTRY.crowdEvery - ENTRY.crowdWait); assert.ok(g.visitors.length > 0, 'llega otro grupo');
});
test('Puertas abiertas: solo entran los que caben', () => {
  const [g] = setup('open'); g.visitors = []; while (g.followers.length < BAL.seats + LAW.openSeats - 2) g.addFollower(g.id(), 'x', 100);
  g.visitorT = 0; g.tick(); assert.equal(g.visitors.length, 2);
});
test('La Gran Prueba: marear, acertarle con algo y jurar', () => {
  const [g, p] = setup('trial'), v = g.visitors[0]; assert.equal(g.visitors.length, 1); assert.equal(v.step, 0);
  near(p, v); hold(g, [p], ENTRY.trials[0].time + 0.1); assert.equal(v.step, 1); assert.ok(v.walk);
  hold(g, [p], 1); assert.equal(v.prog, 0, 'andando no se le puede trabajar'); run(g, 3); assert.equal(v.walk, false);
  near(p, v); hold(g, [p], 2); assert.equal(v.step, 1, 'con Espacio no basta: hay que lanzarle algo'); assert.equal(p.busy, false);
  near(p, v, -2); p.held = 'wax'; g.input(p, { s: 1, x: 0, z: 0, r: false, w: false, a: 'throw' }); run(g, 1); assert.equal(v.step, 2);
  run(g, 3); near(p, v); hold(g, [p], ENTRY.trials[2].time + 0.1); assert.equal(g.stats.converts, 1); assert.equal(g.visitors.length, 0);
});
test('La Gran Prueba: acertarle mientras camina también vale', () => {
  const [g, p] = setup('trial'), v = g.visitors[0]; g.passTrial(v); run(g, 0.5); assert.ok(v.walk);
  near(p, v, -2); p.held = 'turnip'; g.input(p, { s: 1, x: 0, z: 0, r: false, w: false, a: 'throw' }); run(g, 0.6); assert.equal(v.step, 2);
});
test('La Gran Prueba: entre dos se tarda la mitad, y si nadie ayuda se va', () => {
  const [g, a, b] = setup('trial', 2), v = g.visitors[0]; near(a, v); near(b, v, 0.8);
  hold(g, [a, b], ENTRY.trials[0].time / 2 + 0.1); assert.equal(v.step, 1);
  run(g, ENTRY.trialWait * 2 + 1); assert.equal(g.visitors.includes(v), false);
  run(g, BAL.visitorEvery * LAW.trialVisitors - ENTRY.trialWait); assert.equal(g.visitors.length, 1, 'llega otro candidato');
});
test('lo que las novedades guardan en un visitante se conserva al hacerse fiel', () => {
  for (const law of ['open', 'trial']) {
    const [g] = setup(law), v = g.visitors[0]; assert.ok(v.mod); v.mod.prueba = 5; g.convert(v);
    assert.equal(g.followers.at(-1).mod.prueba, 5);
  }
});
test('los sitios de la entrada y del circuito están libres', () => {
  for (const [x, z] of [...ENTRY.door, ...ENTRY.trials.map((t) => t.at)]) {
    assert.ok(Math.abs(x) < MAP.x - 0.4 && Math.abs(z) < MAP.z - 0.4); assert.ok(STATIONS.every((s) => edgeDist(s, { x, z }) > 0.6));
  }
});
for (const n of [1, 2, 4]) test(`los bots completan La Gran Prueba con ${n}`, () => {
  const [g] = setup('trial', n); g.laws = ['trial']; g.mod.zones.open.candles = true; // lo que lanzan es cera
  for (let i = 0; i < 120 * 30; i++) { for (const p of g.players) g.input(p, bot(p, g, g.players.filter((q) => q !== p))); g.tick(); }
  assert.ok(g.stats.converts > 0);
});
