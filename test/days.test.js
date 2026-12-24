import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';

test('al amanecer se limpia lo suelto y se conserva lo demás', () => {
  const g = new Game(() => 0.5), a = g.join('a'), b = g.join('b'); g.start();
  const home = [a, b].map((p) => [p.x, p.z]);
  g.goPart('work'); g.spawn('turnip', 0, 2); g.spawn('coin', 3, 3);
  Object.assign(a, { x: 4, z: 3, held: 'meal' }); Object.assign(b, { x: -5, z: 2, held: 'candle' });
  g.throwItem(b);
  const counter = g.stations.find((s) => s.type === 'counter'), altar = g.stations.find((s) => s.type === 'altar');
  counter.item = 'chopped'; altar.n = 2; g.money = 7; g.faith = 33; g.laws = ['norun'];
  const kept = () => JSON.stringify([g.followers, g.chickens.length, g.money, g.faith, g.laws, counter.item, altar.n]);
  const before = kept();
  g.goPart('night'); assert.equal(g.items.length, 3, 'de noche todavía no se limpia');
  g.nextPart();
  assert.deepEqual([g.day, g.part, g.items.length, a.held, b.held], [2, 'dawn', 0, null, null]);
  assert.deepEqual([a, b].map((p) => [p.x, p.z]), home);
  assert.equal(kept(), before);
});
