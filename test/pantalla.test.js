// Pantalla: luz del día y textos de la noche. Archivo de C.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../server/game.js';
import { PARTS, COMMANDMENTS, QUESTIONS } from '../shared/config.js';
import { LIGHT, entry, lightAt, nightInfo, progress, todo, voters } from '../public/day.js';

const playing = () => { const g = new Game(() => 0.3); const a = g.join('Ana'), b = g.join('Beto'); g.start(); return { g, a, b }; };

test('cada parte del día tiene su propia luz y dice qué hacer', () => {
  const { g } = playing();
  for (const part of Object.keys(PARTS)) { g.goPart(part); const s = g.snapshot(); assert.equal(lightAt(s).from, LIGHT[part]?.from); assert.ok(todo(s)); }
  assert.equal(new Set(Object.values(LIGHT).map((l) => l.from.bg)).size, Object.keys(PARTS).length);
});

test('la luz avanza con el reloj y fuera de la partida es la de siempre', () => {
  const { g } = playing();
  g.goPart('work'); assert.equal(progress(g.snapshot()), 0);
  g.time = PARTS.work.time / 2; assert.equal(progress(g.snapshot()), 0.5);
  g.time = 0; assert.equal(lightAt(g.snapshot()).k, 1);
  g.finish('win', ''); assert.equal(lightAt(g.snapshot()).k, 0); assert.equal(lightAt(null).k, 0);
});

test('noche: meta, quién ha votado, dogma elegido y quién falta por seguir', () => {
  const { g, a, b } = playing();
  g.faith = g.goal - 1; g.goPart('night');
  let n = nightInfo(g.snapshot());
  assert.equal(n.ok, false); assert.equal(n.law, null); assert.deepEqual(n.players.map((p) => p.done), [false, false]);
  g.act(a, 'v0'); assert.deepEqual(nightInfo(g.snapshot()).players.map((p) => p.done), [true, false]);
  g.act(b, 'v0'); g.tick(); g.faith = g.goal;
  n = nightInfo(g.snapshot());
  assert.equal(n.ok, true); assert.equal(n.law.name, COMMANDMENTS[g.laws[0]].name); assert.deepEqual(n.players.map((p) => p.done), [false, false]);
  g.act(a, 'start'); assert.deepEqual(nightInfo(g.snapshot()).players.map((p) => p.done), [true, false]);
});

test('votación: pregunta de la noche y quién ha votado qué', () => {
  const { g, a, b } = playing();
  g.goPart('night'); g.act(a, 'v1');
  let s = g.snapshot();
  assert.equal(nightInfo(s).ask, QUESTIONS.entry);
  assert.deepEqual(voters(s.players, s.vote.by).map((l) => l.map((p) => p.name)), [[], ['Ana']]);
  g.act(a, 'v0'); g.vote.by[b.id] = 1; s = g.snapshot(); // se puede cambiar de idea
  assert.deepEqual(voters(s.players, s.vote.by).map((l) => l.map((p) => p.name)), [['Ana'], ['Beto']]);
  g.day = 2; g.goPart('night'); assert.ok(nightInfo(g.snapshot()).ask);
});

test('quien llega se recibe según el dogma y la prueba', () => {
  const verb = (laws, step) => entry({ laws }, { step }).verb;
  assert.equal(verb([], 0), 'sermón'); assert.equal(verb(['open'], 0), 'saludar');
  assert.equal(new Set([0, 1, 2].map((n) => entry({ laws: ['trial'] }, { step: n }).sign)).size, 3);
  assert.ok(entry({ laws: ['trial'] }, { step: 9 }).sign);
});
