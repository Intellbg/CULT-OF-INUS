// Resumen del día y sonido. Tarea C3.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from './ready.js';
import { PARTS } from '../shared/config.js';
import view, { SOUNDS, soundFor, summary } from '../public/features/summary.js';

const show = (g) => { const s = g.snapshot(); for (const e of s.ev) view.event(e, s); return s; }; // como main.js
const night = (g) => view.night(show(g)).replace(/<[^>]+>/g, ' ').replace(/ +/g, ' ');

test('el resumen cuenta solo lo de hoy, también el segundo día y en otra partida', () => {
  const g = new Game(() => 0.5); g.join('a'); g.start(); show(g);
  g.faith = 30; g.stats.converts = 2; g.stats.lost = 1; g.goPart('night');
  assert.match(night(g), /\+30 fe hoy.* 2 fieles nuevos.* 1 se han ido/);
  g.startDay(2); show(g); g.faith = 22; g.stats.converts = 3; g.goPart('night');
  assert.match(night(g), /-8 fe hoy.* 1 fieles nuevos.* 0 se han ido/);
  g.finish('lose', ''); g.start(); show(g); g.faith = 5; g.goPart('night');
  assert.match(night(g), /\+5 fe hoy.* 0 fieles nuevos.* 0 se han ido/);
});
test('quien entra con el día empezado no ve un resumen falso', () => {
  const g = new Game(() => 0.5); g.join('a'); g.start(); assert.equal(summary(g.snapshot(), null), '');
});
test('suena lo importante y nada más', () => {
  for (const part of Object.keys(PARTS)) assert.ok(SOUNDS[soundFor({ k: 'part', part })], part);
  for (const k of ['ritual', 'convert', 'leave', 'coin', 'law', 'burnt']) assert.equal(soundFor({ k }), k);
  assert.equal(soundFor({ k: 'faith', v: 2 }), 'faith'); assert.equal(soundFor({ k: 'faith', v: -8 }), null);
  assert.equal(soundFor({ k: 'poof' }), null); assert.equal(soundFor({ k: 'toString' }), null);
});
