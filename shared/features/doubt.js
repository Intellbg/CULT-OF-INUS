// Duda: reglas. Sube las noches en que no se llega a la meta de fe y baja si se llega. Al 100% se pierde. Tarea A3.
import { say } from '../religion.js';

export const DOUBT = { miss: 25, gap: 40, relief: 20 }; // por fallar, hasta cuánto más según lo que falte, y lo que baja al cumplir

export default {
  // now: duda de 0 a 100; last: cuánto cambió la última noche
  start(g) { g.mod.doubt = { now: 0, last: 0 }; },

  night(g) {
    const d = g.mod.doubt, before = d.now;
    const change = g.faith >= g.goal ? -DOUBT.relief : DOUBT.miss + DOUBT.gap * (1 - g.faith / g.goal);
    d.now = Math.round(Math.max(0, Math.min(100, before + change)));
    d.last = d.now - before;
    if (d.now >= 100) g.finish('lose', say('La duda ha podido con el culto: ya nadie cree en {dios}.', g));
  },
};
