// Expediciones: pelear, recoger, volver y ofrecer reliquias. Archivo de A.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from './ready.js';
import { place, roomOf, stepPlayer } from '../shared/config.js';
import { HERO, NODES, RELICS, TABLE, offerOf } from '../shared/features/wild.js';

const setup = (n = 1) => { const g = new Game(() => 0.5), ps = Array.from({ length: n }, (_, i) => g.join('p' + i)); g.start(); g.goPart('work'); g.time = 1e4; ps.forEach((p, i) => Object.assign(p, place('forest', -3 + i, 0))); g.mod.wild.next.forest = 1e9; return [g, ...ps]; };
const go = (g, p, q = {}) => { g.input(p, { s: 1, x: 0, z: 0, r: false, w: false, a: null, ...q }); g.tick(); };
const mob = (g, p, more = {}) => { const o = { id: 9999, kind: 'shroom', x: p.x + 1.2, z: p.z, a: 0, vx: 0, vz: 0, hurt: 0, hp: 3, st: 'rest', t: 99, ...more }; g.mod.wild.mobs.push(o); return o; };

test('a golpes se tumba a un bicho y se recoge un tronco; al volver, va al almacén', () => {
  const [g, p] = setup(); mob(g, p); for (let i = 0; i < 90 && g.mod.wild.mobs.length; i++) { const [o] = g.mod.wild.mobs; if (Math.abs(o.x - p.x) > 1.5) p.x = o.x - 1.2; go(g, p, { w: i % 12 < 4 }); }
  assert.equal(g.mod.wild.mobs.length, 0); assert.equal(p.mod.wild.xp, 1);
  Object.assign(p, { x: NODES[0].x, z: NODES[0].z + 0.9 }); for (let i = 0; i < 120 && !p.mod.wild.sack.wood; i++) go(g, p, { w: i % 12 < 4 });
  assert.ok(p.mod.wild.sack.wood); Object.assign(p, place('town', 0, 3)); go(g, p); assert.ok(g.mod.wild.stash.wood); assert.deepEqual(p.mod.wild.sack, {});
});
test('una embestida quita un corazón y esquivando no; el navegador predice lo mismo', () => {
  const [g, p] = setup(); mob(g, p, { st: 'rush', t: 0.4, a: -Math.PI / 2 }); for (let i = 0; i < 12; i++) go(g, p); assert.equal(p.mod.wild.hp, HERO.hp - 1);
  const [h, q] = setup(); mob(h, q, { st: 'rush', t: 0.4, a: -Math.PI / 2 }); const s = JSON.parse(JSON.stringify(h.snapshot())), me = s.players[0];
  for (let i = 0; i < 6; i++) { const inp = { s: 1, x: 0, z: 1, r: false, w: false, a: i ? null : 'throw' }; h.input(q, inp); h.tick(); stepPlayer(me, inp, s); } assert.equal(q.mod.wild.hp, HERO.hp); assert.ok(Math.hypot(me.x - q.x, me.z - q.z) < 1e-6 && q.z > 1.5);
});
test('tumbado: solo, vuelve a la plaza sin el saco; con alguien, le levantan', () => {
  const [g, p] = setup(); Object.assign(p.mod.wild, { hp: 1, sack: { wood: 4 } }); mob(g, p, { st: 'rush', t: 0.4, a: -Math.PI / 2 }); for (let i = 0; i < 30 * (HERO.alone + 1); i++) go(g, p);
  assert.equal(roomOf(p).id, 'town'); assert.equal(g.mod.wild.stash.wood, 0); assert.equal(p.mod.wild.hp, HERO.hp);
  const [h, a, b] = setup(2); a.mod.wild.down = 9; for (let i = 0; i < 60; i++) { h.input(b, { s: 1, x: 0, z: 0, r: false, w: true, a: null }); h.tick(); } assert.equal(a.mod.wild.down, 0); assert.equal(a.mod.wild.hp, 2);
});
test('la reliquia gasta materiales y la estatua da cada vez menos por la misma', () => {
  const [g, p] = setup(); Object.assign(p, { x: TABLE.x, z: TABLE.z - 1.2 }); g.act(p, 'wild:idol'); assert.equal(p.held, null);
  Object.assign(g.mod.wild.stash, { wood: 3, resin: 2 }); g.act(p, 'wild:idol'); assert.equal(p.held, 'idol'); assert.equal(g.mod.wild.stash.wood, 0); g.act(p, 'wild:toString');
  const v = offerOf('idol', g), was = g.faith; assert.equal(v, RELICS.idol.faith); Object.assign(p, { x: 0, z: -4.4, a: Math.PI }); for (let i = 0; i < 40; i++) go(g, p, { w: true });
  assert.equal(p.held, null); assert.ok(g.faith > was + 5); assert.ok(offerOf('idol', g) < v);
});
