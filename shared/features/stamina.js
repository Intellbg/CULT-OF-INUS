// Energía: reglas. Correr la gasta; andar o parar la recupera. Al agotarse no se puede correr hasta reponerse un poco. Tarea C4.
import { STEP, BAL } from '../balance.js';
import { valueOf } from '../upgrades.js';

export const STAMINA = { max: 100, drain: 5, refill: 6, again: 30 }; // segundos en vaciarse y en llenarse; energía para volver a correr

const full = (p) => { p.mod.stamina = { now: STAMINA.max, tired: false }; };
const canRun = (s) => !s.laws.includes('norun');

export default {
  player: full,
  dawn(g) { g.players.forEach(full); },

  // agotado, correr es andar
  speed(p, inp, s) { return inp.r && canRun(s) && p.mod.stamina?.tired ? BAL.walk / BAL.run : 1; },

  move(p, inp, s) {
    const e = p.mod.stamina;
    if (!e) return;
    const running = inp.r && canRun(s) && !e.tired && Math.hypot(inp.x, inp.z) > 0.15;
    e.now = Math.max(0, Math.min(STAMINA.max, e.now + STAMINA.max * STEP * (running ? -1 / STAMINA.drain : valueOf(s, 'breath', 1) / STAMINA.refill)));
    if (e.now <= 0) e.tired = true;
    else if (e.now >= STAMINA.again) e.tired = false;
  },
};
