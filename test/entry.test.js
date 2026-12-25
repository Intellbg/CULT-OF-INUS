// A2: votar cómo se entra en la fe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { BAL, LAW, COMMANDMENTS, STATIONS, MAP, seatPos, edgeDist } from '../shared/config.js';

const seeded = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const setup = (law) => { const g = new Game(seeded(7)), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; if (law) g.laws = [law]; return [g, p]; };
const run = (g, sec) => { for (let i = 0; i < sec * 30; i++) g.tick(); };

test('la noche 1 pregunta cómo se entra; las demás, dogmas menores', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const g = new Game(seeded(seed * 53)), p = g.join('a'); g.start(); g.goPart('night');
    assert.equal(g.vote.ask, 'entry'); assert.deepEqual(g.vote.opts, ['open', 'trial']);
    g.act(p, 'v1'); g.tick(); assert.deepEqual(g.laws, ['trial']);
    const e = g.events.find((q) => q.k === 'law'); assert.deepEqual([e.law, e.opts, e.by[p.id]], ['trial', ['open', 'trial'], 1]);
    g.startDay(2); g.faith = g.goal; g.goPart('night'); assert.equal(g.vote.ask, null);
    assert.equal(new Set(g.vote.opts).size, 2); assert.ok(g.vote.opts.every((k) => !COMMANDMENTS[k].ask));
  }
});
test('Puertas abiertas: más gente, con menos paciencia, y más sitio; La Gran Prueba: menos gente, pero da más fe', () => {
  const arrivals = (law) => { const [g] = setup(law), ids = new Set(); for (let i = 0; i < 200 * 30; i++) { g.tick(); g.npcs.forEach((n) => { if (n.mod.temple) ids.add(n.id); }); g.npcs = g.npcs.filter((n) => n.mod.temple?.st !== 'wait'); } return ids.size; };
  assert.ok(arrivals('open') > arrivals() && arrivals() > arrivals('trial') && arrivals('trial') > 0);
  const fill = (law) => { const [g] = setup(law); while (g.addFollower(g.id(), 'x', 90)); assert.equal(g.snapshot().seats, g.followers.length); return g.followers.length; };
  assert.equal(fill(), BAL.seats); assert.equal(fill('trial'), BAL.seats); assert.equal(fill('open'), BAL.seats + LAW.openSeats);
  const gain = (law) => { const [g, p] = setup(law), was = g.faith; g.convert(g.addVisitor({ x: 0, z: 2 }), p); return g.faith - was; };
  assert.ok(gain('trial') > gain() * 3);
});
test('con Puertas abiertas, perder a un fiel duele menos', () => {
  const loss = (law) => { const [g] = setup(law); g.faith = 50; g.followers[0].zeal = 0.001; g.tick(); assert.equal(g.stats.lost, 1); return 50 - g.faith; };
  assert.ok(loss('open') < 3 && loss() > 7 && loss('trial') > 7);
});
test('los sitios nuevos caben en la iglesia y no se pisan', () => {
  const all = Array.from({ length: BAL.seats + LAW.openSeats }, (_, i) => seatPos(i));
  for (const s of all) {
    assert.ok(Math.abs(s.x) < MAP.x - 0.3 && Math.abs(s.z) < MAP.z - 0.3); assert.ok(STATIONS.every((st) => edgeDist(st, s) > 0.5));
    assert.ok(all.every((q) => q === s || Math.hypot(q.x - s.x, q.z - s.z) > 1));
  }
});
