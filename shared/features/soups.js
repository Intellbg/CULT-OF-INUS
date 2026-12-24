// Sopas con poderes: reglas. R se come la sopa que llevas y te da sus poderes un rato. Tarea C13.
// Qué poderes da cada sopa y cuánto duran está en ITEMS (`powers`, en shared/tasks.js). La mezcla se hace en la olla (server/systems/tasks.js).
import { STEP, isOpen } from '../balance.js';
import { ITEMS, PLANTS, isMeal } from '../tasks.js';
import { STAMINA } from './stamina.js';

export const EFFECT = { drain: 0.5, run: 1.25, work: 1.5 }; // nabo: lo que se gasta de energía; guindilla: velocidad al correr; calabaza: rapidez al trabajar

/** ¿Tiene ahora ese poder? id: 'turnip', 'chili', 'pumpkin' o 'mushroom'. Vale para la partida y para la pantalla */
export const hasPower = (p, id) => (p.mod?.soups?.[id] ?? 0) > 0;
/** Alguien con hambre justo delante: el plato es para él */
const hungryAhead = (p, s) => s.npcs.some((n) => {
  const dx = n.x - p.x, dz = n.z - p.z, d = Math.hypot(dx, dz);
  return n.hungry && d < 1.8 && dx * Math.sin(p.a) + dz * Math.cos(p.a) > d * 0.5;
});
export const canEat = (p, s) => isMeal(p.held) && isOpen(s) && !hungryAhead(p, s);

const running = (p, inp, s) => inp.r && !s.laws.includes('norun') && !p.mod.stamina?.tired;

export default {
  // mod.soups del jugador: { planta: segundos que quedan de su poder }
  player(p) { p.mod.soups = {}; },

  eat(p, g) {
    if (!isMeal(p.held)) return;
    if (!canEat(p, g)) { g.emit('nope', p); return; }
    const { powers = {} } = ITEMS[p.held], m = p.mod.soups;
    for (const [id, time] of Object.entries(powers)) m[id] = Math.max(m[id] ?? 0, time); // repetir lo renueva, no lo suma
    g.spend(p); g.emit('put', p); g.emit('ate', p, { id: p.id });
    g.emit('emote', p, { id: p.id, e: '😋 ' + Object.keys(powers).map((id) => PLANTS[id].power.icon).join('') });
  },

  speed: (p, inp, s) => (hasPower(p, 'chili') && running(p, inp, s) ? EFFECT.run : 1),
  skill: (p) => (hasPower(p, 'pumpkin') ? EFFECT.work : 1),

  move(p, inp, s) {
    const m = p.mod.soups, e = p.mod.stamina;
    if (!m || !isOpen(s)) return; // fuera de la jornada el tiempo se para
    // stamina.js ya ha gastado la energía de este paso: se devuelve una parte
    if (e && hasPower(p, 'turnip') && running(p, inp, s) && Math.hypot(inp.x, inp.z) > 0.15) e.now = Math.min(STAMINA.max, e.now + STAMINA.max * STEP / STAMINA.drain * (1 - EFFECT.drain));
    for (const id of Object.keys(m)) if ((m[id] -= STEP) <= 0) delete m[id];
  },
};
