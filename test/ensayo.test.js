// Fundar la religión por votos y el ensayo antes del día 1. Archivo de A.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { founded, stepOf } from '../shared/religion.js';

const run = (g, sec) => { for (let i = 0; i < sec * 30; i++) g.tick(); };
const setup = () => { const g = new Game(() => 0.5); g.guided = true; return [g, g.join('Ana'), g.join('Beto')]; };

test('se funda paso a paso: gana lo más votado y quien no contesta no bloquea', () => {
  const [g, a, b] = setup();
  g.act(a, 'start'); run(g, 2); assert.equal(stepOf(g.religion), 'name'); g.act(b, 'start'); run(g, 2); assert.equal(stepOf(g.religion), 'kind');
  g.act(a, 'v2'); g.act(b, 'v2'); run(g, 2); assert.equal(g.religion.kind, 'science');
  g.act(a, 'v1'); run(g, 26); assert.equal(g.religion.origin, 'drawer');
  g.found(a, { vote: 'toString' }); g.found(b, { random: true }); assert.ok(founded(g.religion) && g.religion.teach && g.religion.after);
  g.act(a, 'start'); assert.ok(g.live); assert.equal(g.money, 6);
});
test('en el ensayo no corre el reloj, y al saltarlo empieza el día 1', () => {
  const [g, a] = setup(); g.found(a, { random: true }); g.act(a, 'start');
  const t = g.time; run(g, 5); assert.equal(g.time, t); assert.equal(g.part, 'work');
  g.act(a, 'tutorial:skip'); assert.equal(g.part, 'dawn'); assert.ok(!g.mod.tutorial);
  g.finish('lose', ''); g.act(a, 'start'); assert.equal(g.part, 'dawn', 'la segunda partida va sin ensayo');
});
