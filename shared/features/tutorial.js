// El ensayo: tutorial jugable antes del día 1, sin reloj ni prisas. Reglas y textos. Archivo de A.
// Un paso lo cumple el grupo entero: basta con que lo haga uno. Mientras dura existe g.mod.tutorial = { step, n, was, guest, end }.
import { STEP } from '../balance.js';
import { isMeal } from '../tasks.js';
import { isBroken } from './repair.js';
import { WELL, isDry } from './garden.js';

const all = (s, type) => s.stations.filter((q) => q.type === type && !q.zone);
const holds = (s, f) => s.players.some((p) => p.held && f(p.held));
const stains = (s) => s.items.filter((i) => i.k === 'stain');
const guest = (s) => s.npcs.find((n) => n.mod?.temple)?.mod.temple;
const cooking = (s) => all(s, 'pot').some((q) => q.item);
const cut = (s) => cooking(s) || holds(s, (k) => k === 'chopped') || all(s, 'board').some((q) => q.item === 'chopped');
const fixed = (s, type) => all(s, type).some((q) => !isBroken(q));

// at(s): adónde señala la flecha. how(s): qué hacer, con <kbd> para las teclas. done(g, m): ¿ya está?
export const STEPS = [
  { icon: '🏃', title: 'Daos una vuelta', how: () => '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> o flechas para moverte · <kbd>Shift</kbd> para correr', at: () => null,
    done: (g, m) => (m.n += Math.max(0, ...g.players.map((p) => Math.hypot(p.vx, p.vz))) * STEP) > 6 },
  { icon: '🧽', title: 'Limpiad una mancha', how: () => 'Acércate y <b>mantén</b> <kbd>Espacio</kbd> o el clic izquierdo', at: (s) => stains(s)[0],
    done: (g, m) => { const n = stains(g).length, ok = !n || n < m.was; m.was = n; return ok; } },
  { icon: '🔧', title: 'Arreglad la tabla de cortar', how: () => 'Está en la cocina. Cruza la puerta y <b>mantén</b> <kbd>Espacio</kbd> a su lado', at: (s) => all(s, 'board')[0], done: (g) => fixed(g, 'board') },
  { icon: '🍲', title: 'Arreglad una olla', how: () => 'Igual: <b>mantén</b> <kbd>Espacio</kbd> a su lado', at: (s) => all(s, 'pot')[0], done: (g) => fixed(g, 'pot') },
  { icon: '🌱', title: 'Preparad una parcela', how: () => 'En el huerto, <b>mantén</b> <kbd>Espacio</kbd> junto a la tierra', at: (s) => all(s, 'garden')[0], done: (g) => fixed(g, 'garden') },
  { icon: '💧', title: 'Regadla', how: (s) => (holds(s, (k) => k === 'can') ? 'Ahora <b>mantén</b> <kbd>Espacio</kbd> junto a la parcela' : 'Llena la regadera: <b>mantén</b> <kbd>Espacio</kbd> junto al pozo'),
    at: (s) => (holds(s, (k) => k === 'can') ? all(s, 'garden').find(isDry) : WELL), done: (g) => all(g, 'garden').some((q) => !isBroken(q) && !isDry(q)) },
  { icon: '🥕', title: 'Recoged el nabo', how: () => 'Espera a que crezca y <b>mantén</b> <kbd>Espacio</kbd>. Con la regadera en la mano no puedes: suéltala con <kbd>E</kbd>', at: (s) => all(s, 'garden').find((q) => !isBroken(q)),
    done: (g) => cut(g) || holds(g, (k) => k === 'turnip') || all(g, 'board').some((q) => q.item) },
  { icon: '🔪', title: 'Picadlo en la tabla', how: () => '<kbd>E</kbd> para dejarlo en la tabla y <b>mantén</b> <kbd>Espacio</kbd> para picar', at: (s) => all(s, 'board')[0], done: cut },
  { icon: '🔥', title: 'Echadlo a la olla', how: () => 'Cógelo con <kbd>E</kbd> y déjalo en la olla con <kbd>E</kbd>. Se cocina solo', at: (s) => (holds(s, (k) => k === 'chopped') ? all(s, 'pot').find((q) => !isBroken(q)) : all(s, 'board')[0]), done: cooking },
  { icon: '💬', title: 'Recibid a vuestra primera visita', how: () => 'Está en la entrada de Rezo. Acércate, lee lo que dice y mándala a la zona que le toca. <b>Pista: tiene hambre</b>', guest: true,
    at: (s) => s.npcs.find((n) => n.mod?.temple), done: (g) => { const t = guest(g); return g.stats.converts > 0 || (!!t && t.dest === t.want && ['go', 'there', 'join'].includes(t.st)); } },
  { icon: '🍽️', title: 'Dadle de comer', how: (s) => (holds(s, isMeal) ? 'Déjala en la <b>mesa grande</b> de la cocina con <kbd>E</kbd>' : 'Coge la sopa de la olla con <kbd>E</kbd>'), guest: true,
    at: (s) => (holds(s, isMeal) ? all(s, 'table')[0] : all(s, 'pot').find((q) => isMeal(q.item)) ?? all(s, 'pot').find((q) => !isBroken(q))), done: (g) => g.stats.converts > 0 || guest(g)?.st === 'join' },
  { icon: '🙏', title: 'Rezad ante la estatua', how: () => 'Vuelve a Rezo y <b>mantén</b> <kbd>Espacio</kbd> junto a la estatua: los fieles recuperan la fe', at: (s) => all(s, 'altar')[0], done: (g, m) => m.n > 2 },
];
const END = 6; // segundos para leer el final

function finish(g) { delete g.mod.tutorial; g.religion.tutorial = false; g.goPart('dawn'); }

export default {
  start(g) { if (g.live && g.guided && g.religion.tutorial) g.mod.tutorial = { step: 0, n: 0, was: 0, guest: false, end: 0 }; },

  tick(g) {
    const m = g.mod.tutorial;
    if (!m) return;
    const q = STEPS[m.step];
    if (!q) { if ((m.end -= STEP) <= 0) finish(g); return; }
    m.guest = !!q.guest; // temple.js trae entonces a una sola persona, con hambre
    if (!q.done(g, m)) return;
    m.step++; m.n = 0; m.was = 0; m.end = END; m.guest = false;
    g.emit('guide', null, { step: m.step });
  },

  work(p, o, rate, g) { if (g.mod.tutorial && o.feature === 'pray' && STEPS[g.mod.tutorial.step]?.icon === '🙏') g.mod.tutorial.n += rate; },
  // aprendiendo no se quema nada
  burn: (st, g) => (g.mod.tutorial ? 0 : 1),
  pick(p, id, g) { if (id === 'skip' && g.mod.tutorial) finish(g); },
};
