// Se empieza con poco y el sitio crece al comprar (A4 y A26).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from './ready.js';
import { STATIONS, isLocked, stepPlayer } from '../shared/config.js';
import { OPEN_TIME } from '../shared/features/zones.js';
import { UPGRADES, lvl, nextSpots, toolPrice } from '../shared/features/upgrades.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; g.items = []; g.stainT = 1e9; return [g, p]; };
const hold = (g, p, sec, o = {}) => { for (let i = 0; i < sec * 30; i++) { g.input(p, { s: i, x: 0, z: 0, r: false, w: true, a: null, ...o }); g.tick(); } };
const here = (g, type) => g.stations.filter((q) => q.type === type && !isLocked(q, g)).length;

test('se empieza con dos parcelas y un puesto de cocina: tantas tablas como ollas, siempre', () => {
  const [g] = setup(); assert.equal(here(g, 'garden'), 2); assert.equal(here(g, 'pot'), 1);
  for (let n = 0; n <= 3; n++) { assert.equal(here(g, 'pot'), here(g, 'board')); g.mod.upgrades.has.push('cooks'); }
});
test('cada hueco se paga encima, uno a uno, y solo si llega el dinero', () => {
  for (const id of ['plots', 'cooks']) {
    const [g, p] = setup();
    for (let n = 1; n <= UPGRADES[id].levels.length; n++) {
      const spot = nextSpots(g).find((q) => q.zone === id), cost = toolPrice(g, id), on = () => Object.assign(p, { x: spot.x, z: spot.z, vx: 0, vz: 0 });
      g.money = cost - 1; on(); hold(g, p, OPEN_TIME + 0.3); assert.equal(lvl(g, id), n - 1);
      assert.equal(g.put(g.stations[STATIONS.indexOf(spot)], 'chopped'), false);
      g.money = cost; on(); hold(g, p, OPEN_TIME + 0.2); assert.equal(lvl(g, id), n); assert.equal(g.money, 0);
      hold(g, p, 0.3, { w: false }); assert.ok(Math.abs(p.x - spot.x) >= spot.w / 2 || Math.abs(p.z - spot.z) >= spot.d / 2, 'el mueble nuevo aparta a quien estaba encima');
    }
    assert.ok(!nextSpots(g).some((q) => q.zone === id)); g.finish('lose', ''); g.start(); assert.equal(lvl(g, id), 0);
  }
});
test('por un hueco sin comprar se pasa; comprado, corta el paso, también en el navegador', () => {
  for (const has of [[], ['plots']]) {
    const [g, p] = setup(), st = STATIONS.find((q) => q.zone === 'plots' && q.lv === 1); g.mod.upgrades.has = has;
    Object.assign(p, { x: st.x, z: st.z - 1.5, vx: 0, vz: 0 }); const s = JSON.parse(JSON.stringify(g.snapshot())), me = s.players[0], go = { s: 0, x: 0, z: 1, r: false, w: false, a: null };
    for (let i = 0; i < 20; i++) { g.input(p, go); g.tick(); stepPlayer(me, go, s); }
    assert.equal(p.z > st.z - 0.5, !has.length); assert.ok(Math.abs(me.z - p.z) < 1e-6);
  }
});
