// Atajos del modo de pruebas: solo funcionan si se activa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { createServer, parseInput } from '../server/index.js';

const setup = (dev) => { const g = new Game(() => 0.5), p = g.join('a'); g.dev = dev; g.start(); return [g, p]; };

test('sin modo de pruebas, los atajos no hacen nada', () => {
  const [g, p] = setup(false); for (const a of ['dev-next', 'dev-faith', 'dev-money']) g.act(p, parseInput({ a }).a);
  assert.deepEqual([g.part, g.faith, g.money, g.snapshot().dev], ['dawn', 0, 0, undefined]);
  const srv = createServer(); assert.equal(srv.game.dev, false); srv.close();
});
test('con modo de pruebas se recorre la partida entera sin esperar', () => {
  const [g, p] = setup(true); g.act(p, 'dev-money'); for (let i = 0; i < 6; i++) g.act(p, 'dev-faith');
  assert.deepEqual([g.money, g.faith], [20, 300]);
  const seen = []; while (g.live) { seen.push(g.day + g.part); g.act(p, 'dev-next'); }
  assert.equal(seen.length, 19); assert.equal(g.phase, 'win');
});
