// A4: zonas cerradas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { STATIONS, isLocked, workTarget, useTarget } from '../shared/config.js';
import { ZONES, OPEN_TIME } from '../shared/features/zones.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); g.goPart('work'); g.chickens = []; g.visitorT = 1e9; return [g, p]; };
const hold = (g, p, sec, o = {}) => { for (let i = 0; i < sec * 30; i++) { g.input(p, { s: i, x: 0, z: 0, r: false, w: true, a: null, ...o }); g.tick(); } };
// por dónde se llega: al patio, por la derecha; a la cocina, por delante
const front = (p, z) => Object.assign(p, z === ZONES.yard ? { x: z.x + z.w / 2 + 0.5, z: -4.35, a: -Math.PI / 2 } : { x: z.x - 0.5, z: z.z + z.d / 2 + 0.5, a: Math.PI }, { vx: 0, vz: 0 });
const inside = (p, z) => Math.abs(p.x - z.x) < z.w / 2 && Math.abs(p.z - z.z) < z.d / 2;

test('cada zona se abre pagando, y solo si llega el dinero', () => {
  for (const [id, z] of Object.entries(ZONES)) {
    const [g, p] = setup(); front(p, z); g.money = z.price - 1;
    hold(g, p, OPEN_TIME + 0.5); assert.ok(!g.mod.zones.open[id]); assert.equal(g.money, z.price - 1);
    g.money = z.price + 3; front(p, z); assert.match(workTarget(p, g).o.verb, /abrir/);
    hold(g, p, OPEN_TIME + 0.2); assert.ok(g.mod.zones.open[id]); assert.equal(g.money, 3);
    g.nextPart(); g.startDay(2); assert.ok(g.mod.zones.open[id], 'sigue abierta al día siguiente');
    g.finish('lose', ''); g.start(); assert.ok(!g.mod.zones.open[id], 'una partida nueva empieza cerrada');
  }
});
test('cerrada no se entra ni se usa; abierta, sí', () => {
  for (const [id, z] of Object.entries(ZONES)) {
    const [g, p] = setup(), st = g.stations.find((q) => q.zone === id);
    assert.ok(isLocked(st, g)); front(p, z); const go = id === 'yard' ? { x: -1, w: false } : { z: -1, w: false };
    hold(g, p, 1, go); assert.ok(!inside(p, z)); assert.equal(g.put(st, 'chopped'), false);
    g.mod.zones.open[id] = true; front(p, z); hold(g, p, 1.5, go); assert.ok(inside(p, z));
    p.held = null; st.item = 'meal'; const t = st.type === 'pot' ? useTarget(p, g) : workTarget(p, g);
    assert.equal(t?.o, st, 'se llega a la estación de dentro');
  }
});
test('las zonas no tapan nada de fuera', () => {
  for (const [id, z] of Object.entries(ZONES)) for (const s of STATIONS.filter((q) => q.zone !== id))
    assert.ok(Math.abs(s.x - z.x) >= (s.w + z.w) / 2 || Math.abs(s.z - z.z) >= (s.d + z.d) / 2, `${id} con ${s.type}`);
});
