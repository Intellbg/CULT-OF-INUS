// Los bots juegan campañas enteras: comprueba que no se rompe; la diversión y el equilibrio los miran las personas.
// Un archivo por número de jugadores para que corran a la vez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../../server/game.js';
import { playCampaign } from '../bot.js';

const seeded = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// `half`: 0 o 1, qué dos campañas; en archivos distintos corren a la vez
export const measure = (n, half = 0) => test(`balance: los bots juegan campañas completas con ${n}`, (t) => {
  const r = Array.from({ length: 2 }, (_, i) => playCampaign(Game, n, seeded(100 + (half * 2 + i) * 31)));
  const avg = (f) => (r.reduce((a, g) => a + f(g), 0) / r.length).toFixed(1);
  t.diagnostic(`${n}j: victorias ${r.filter((g) => g.phase === 'win').length}/2, fe ${avg((g) => g.faith)}, dia final ${avg((g) => g.day)}, guisos ${avg((g) => g.stats.meals)}, rituales ${avg((g) => g.stats.rituals)}, conversos ${avg((g) => g.stats.converts)}, fugados ${avg((g) => g.stats.lost)}`);
  assert.ok(r.every((g) => g.phase === 'win' || g.phase === 'lose')); assert.ok(r.some((g) => g.stats.meals > 0 && g.stats.rituals > 0));
});
