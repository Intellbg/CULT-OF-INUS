// Las novedades se conectan solas: ganchos, multiplicadores y memoria propia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { Game } from '../server/game.js';
import { FEATURES } from '../shared/features/index.js';
import { VIEWS, boxes } from '../public/features/index.js';

const withFeature = (f, fn) => { FEATURES.push(f); try { return fn(); } finally { FEATURES.splice(FEATURES.indexOf(f), 1); } };
const play = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; return [g, p]; };
const go = (g, p, n) => { for (let i = 0; i < n; i++) { g.input(p, { s: i, x: 1, z: 0, r: false, w: false, a: null }); g.tick(); } };

test('todos los archivos de novedades están conectados', () => {
  const files = (dir) => readdirSync(new URL(dir, import.meta.url)).length - 1; // sin index.js
  assert.equal(FEATURES.length, files('../shared/features/')); assert.equal(Object.keys(VIEWS).length, files('../public/features/'));
});
test('la memoria de cada novedad llega sola a la pantalla y se reinicia', () => {
  withFeature({ start(g) { g.mod.x = 1; }, player(p) { p.mod.x = 2; }, follower(f) { f.mod.x ??= 3; }, visitor(v) { v.mod.x = 4; } }, () => {
    const [g, p] = play(), v = g.addVisitor({ x: 9, z: 2, wait: 5 }), s = JSON.parse(JSON.stringify(g.snapshot()));
    assert.deepEqual([s.mod.x, s.players[0].mod.x, s.followers[0].mod.x, s.visitors[0].mod.x], [1, 2, 3, 4]);
    g.convert(v); assert.equal(g.followers.at(-1).mod.x, 4, 'al convertirse conserva lo suyo');
    p.mod.x = 9; g.finish('lose', ''); g.start(); assert.equal(p.mod.x, 2);
  });
});
test('los multiplicadores y los avisos funcionan', () => {
  const [g0, p0] = play(); go(g0, p0, 20); const h0 = g0.followers[0].hunger, x0 = p0.x;
  const calls = [];
  withFeature({ hunger: () => 0, faith: () => 0, speed: () => 0.5, move(p) { p.mod.n = (p.mod.n ?? 0) + 1; }, dawn: () => calls.push('dawn'), night: () => calls.push('night'), tick: () => calls.push('tick') }, () => {
    const [g, p] = play(), h = g.followers[0].hunger; go(g, p, 20);
    assert.equal(g.followers[0].hunger, h); assert.ok(h0 > h); assert.equal(g.faith, 0); assert.ok(p.x < x0); assert.equal(p.mod.n, 20);
    g.goPart('night'); assert.equal(calls[0], 'dawn'); assert.equal(calls.at(-1), 'night'); assert.equal(calls.filter((c) => c === 'tick').length, 20);
  });
});
test('una novedad puede terminar la partida', () => {
  withFeature({ tick(g) { g.finish('lose', 'duda'); } }, () => { const [g] = play(); g.tick(); assert.deepEqual([g.phase, g.reason], ['lose', 'duda']); });
});
test('cada novedad tiene su propio cuadro', () => {
  // solo estas dos: las demás necesitan una partida de verdad
  const saved = Object.entries(VIEWS).map(([k, v]) => [k, v.hud]); for (const v of Object.values(VIEWS)) delete v.hud;
  VIEWS.doubt.hud = () => 'uno'; VIEWS.stamina.hud = () => '';
  try { assert.equal(boxes('hud', {}, {}), '<div class="card">uno</div>'); } finally { for (const [k, h] of saved) { if (h) VIEWS[k].hud = h; else delete VIEWS[k].hud; } }
});
