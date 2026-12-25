// A3: la duda.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from './ready.js';
import { BAL } from '../shared/balance.js';
import { DOUBT } from '../shared/features/doubt.js';
import view from '../public/features/doubt.js';

const night = (g, day, faith) => { g.day = day; g.faith = faith; g.goPart('night'); return g.mod.doubt.now; };
const setup = () => { const g = new Game(() => 0.5); g.join('a'); g.start(); return g; };

test('sube al fallar la meta, más cuanto más lejos, y baja al cumplirla', () => {
  assert.equal(night(setup(), 1, BAL.dayGoals[0]), 0, 'nunca baja de cero');
  const near = night(setup(), 1, BAL.dayGoals[0] - 1), far = night(setup(), 1, 0);
  assert.ok(near >= DOUBT.miss && near < far); assert.equal(far, DOUBT.miss + DOUBT.gap);
  const g = setup(); night(g, 1, 0); assert.equal(night(g, 2, g.goal + 500), far - DOUBT.relief); assert.equal(g.mod.doubt.last, -DOUBT.relief);
});
test('dos noches desastrosas acaban con el culto; una no', () => {
  const g = setup(); night(g, 1, 0); assert.equal(g.phase, 'play'); assert.ok(g.vote);
  night(g, 2, 0); assert.equal(g.phase, 'lose'); assert.match(g.reason, /duda/); assert.equal(g.vote, null);
  g.start(); assert.equal(g.mod.doubt.now, 0, 'la partida nueva empieza sin duda');
});
test('fallar por poco dos noches no elimina', () => { const g = setup(); night(g, 1, BAL.dayGoals[0] * 0.85); night(g, 2, BAL.dayGoals[1] * 0.85); assert.equal(g.phase, 'play'); });
test('la pantalla solo aparece cuando hay duda y explica el cambio', () => {
  const g = setup(); assert.equal(view.hud(g.snapshot()), ''); assert.equal(view.night(g.snapshot()), '');
  night(g, 1, 0); const s = g.snapshot(); assert.match(view.hud(s), /65%/); assert.match(view.night(s), /sube 65/);
});
