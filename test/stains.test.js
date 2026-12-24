// Lo que las reglas comunes garantizan a la tarea B1 (limpiar la iglesia).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { useTarget, workTarget } from '../shared/config.js';

const setup = () => { const g = new Game(() => 0.5), p = g.join('a'); g.start(); g.goPart('work'); return [g, p]; };

test('una mancha se limpia pero no se coge, y solo durante la jornada', () => {
  const [g, p] = setup(); Object.assign(p, { x: 1, z: 2 });
  const s = g.spawn('stain', 1.5, 2);
  assert.equal(useTarget(p, g), null);
  const t = workTarget(p, g); assert.deepEqual([t.kind, t.o.type, t.o.id], ['stain', 'stain', s.id]);
  g.goPart('night'); assert.equal(workTarget(p, g), null);
});
test('la suciedad frena la fe de los seguidores', () => {
  const gain = (mult) => { const [g] = setup(); if (mult !== undefined) g.cleanMult = () => mult; g.tick(); return g.faith; };
  assert.ok(gain() > 0); assert.equal(gain(1), gain()); assert.ok(Math.abs(gain(0.5) - gain() / 2) < 1e-9); assert.equal(gain(0), 0);
});
