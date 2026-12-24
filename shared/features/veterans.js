// Veteranía de los fieles: reglas. Con los días pasan de fervorosos a racionales: dan menos fe, les dura más y son mejores ayudantes. Tarea B5.
import { STEP } from '../balance.js';
import { say } from '../religion.js';

// faith (la que dan) y fade (rapidez con que la pierden) multiplican; fail: con qué frecuencia mete la pata como ayudante (helpers.js)
export const STAGES = {
  fervent: { faith: 1.5, fade: 1.2, fail: 2 / 3 },  // el día en que entra
  faithful: { faith: 1, fade: 1, fail: 1 / 3 },     // al día siguiente
  rational: { faith: 0.5, fade: 0.8, fail: 0 },     // desde el segundo día
};
export const ASK_EVERY = 14; // segundos entre preguntas de un ayudante racional
export const QUESTIONS = ['🤔 ¿Y {dios} paga impuestos?', '🤔 ¿Quién se queda las monedas?', '🤔 ¿{Dios} sale en algún libro?', '🤔 ¿Esto es un trabajo?', '🤔 ¿Y si solo es {uno}?', '🤔 ¿Por qué limpio yo y no tú?'];

/** Etapa de un fiel hoy. `s` es la partida o lo que recibe la pantalla */
export function stageOf(f, s) {
  const days = s.day - (f.mod?.veterans?.since ?? s.day);
  return days <= 0 ? 'fervent' : days === 1 ? 'faithful' : 'rational';
}
export const failOf = (f, s) => STAGES[stageOf(f, s)].fail;

export default {
  // mod.veterans: { since: día en que entró, ask: segundos hasta la próxima pregunta }
  follower(f, g) { f.mod.veterans ??= { since: g.day, ask: ASK_EVERY / 2 }; },
  faith: (f, g) => STAGES[stageOf(f, g)].faith,
  fade: (f, g) => STAGES[stageOf(f, g)].fade,

  // solo preguntan los racionales que ayudan
  tick(g) {
    for (const f of g.followers) {
      if (!f.mod.helper || stageOf(f, g) !== 'rational') continue;
      const v = f.mod.veterans;
      if ((v.ask -= STEP) > 0) continue;
      v.ask = ASK_EVERY;
      g.emit('emote', f, { id: f.id, e: say(QUESTIONS[Math.floor(g.rng() * QUESTIONS.length)], g) });
    }
  },
};
