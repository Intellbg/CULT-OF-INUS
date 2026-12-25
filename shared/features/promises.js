// Mentiras que recordar: reglas. Al convencer a alguien se le promete algo, y otro día pregunta qué fue. Tarea B12.
import { PARTS, STEP } from '../balance.js';
import { place } from '../rooms/index.js';

// para añadir una promesa, una línea más y ya sale
export const PROMISES = [
  { icon: '📶', text: 'el cielo tiene wifi' }, { icon: '📅', text: 'nunca más será lunes' },
  { icon: '🐔', text: 'tendrás un pollo propio' }, { icon: '🧦', text: 'aparecerán todos tus calcetines' },
  { icon: '🍞', text: 'la tostada caerá siempre del lado bueno' }, { icon: '🚦', text: 'los semáforos se pondrán verdes al verte' },
  { icon: '🍮', text: 'el postre irá antes que la sopa' }, { icon: '🥸', text: 'te quedará bien el bigote' },
  { icon: '🔋', text: 'tu móvil no se quedará sin batería' }, { icon: '🛋️', text: 'habrá siesta con sueldo' },
];
export const PROMISE = {
  choose: 15,                     // segundos para elegir qué se promete; si no, se le escapa una al azar
  at: [0.5, 0.25], wait: 40,      // cuándo preguntan (parte de la jornada que queda) y segundos que esperan
  reach: 2,                       // a qué distancia se les contesta
  faith: 4, zeal: 20, doubt: 5,   // fe por acertar; al fallar, en cuánto se queda su fe y cuánto sube la duda
};
const STAND = place('temple', 0, 1.4); // donde se levanta a preguntar: el pasillo

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function shuffle(g, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(g.rng() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
const ALL = PROMISES.map((_, i) => i);
const working = (s) => s.phase === 'play' && s.part === 'work';

/** El jugador `p` acaba de convencer a `f`: le sale el menú para prometerle algo */
export function offer(g, p, f) { p.mod.promises.push({ who: f.id, name: f.name, opts: shuffle(g, ALL).slice(0, 3), t: PROMISE.choose }); }
/** Lo que tiene que prometer ahora este jugador, o null */
export const pending = (p, s) => (working(s) && p.mod?.promises?.[0]) || null;
/** El fiel que está preguntando, o null */
export const asker = (s) => (working(s) && s.mod.promises?.ask && s.followers.find((f) => f.id === s.mod.promises.ask.who)) || null;
export const canAnswer = (p, s, extra = 0) => { const f = asker(s); return !!f && dist(f, p) < PROMISE.reach + extra; };

function promise(g, p, i) {
  const { who } = p.mod.promises.shift(), f = [...g.followers, ...g.npcs].find((q) => q.id === who); // aún puede ir de camino al templo
  if (!f) return; // ya se ha marchado
  f.mod.promises = { id: i, day: g.day, asked: false };
  g.emit('promise', f, { n: f.name, i }); // se anuncia una vez, a todos
}
function stand(g) {
  const ready = g.followers.filter((f) => f.mod.promises && f.mod.promises.day < g.day && !f.mod.promises.asked && !f.mod.helper); // los ayudantes están trabajando
  if (!ready.length) return;
  const f = ready[Math.floor(g.rng() * ready.length)], right = f.mod.promises.id;
  // las falsas, mejor si se prometieron a otro: así se confunden
  const told = [...new Set(g.followers.filter((q) => q.mod.promises).map((q) => q.mod.promises.id))].filter((i) => i !== right);
  const wrong = [...shuffle(g, told), ...shuffle(g, ALL.filter((i) => i !== right && !told.includes(i)))].slice(0, 2);
  f.mod.promises.asked = true; g.mod.promises.n++;
  g.mod.promises.ask = { who: f.id, opts: shuffle(g, [right, ...wrong]), t: PROMISE.wait, home: { x: f.x, z: f.z } };
  Object.assign(f, STAND);
}
function sit(g) {
  const { ask } = g.mod.promises, f = ask && g.followers.find((q) => q.id === ask.who);
  if (f) Object.assign(f, ask.home);
  g.mod.promises.ask = null;
}
/** Acaba la pregunta. `p` es quien ha contestado; sin él, nadie ha ido */
function solve(g, f, good, p) {
  g.emit('emote', f, { id: f.id, e: good ? '🥹 ¡Eso era!' : p ? '🤨 ¡Eso no fue!' : '😒 Nadie se acuerda' });
  g.emit('answer', f, { good });
  if (good) { f.zeal = 100; g.addFaith(PROMISE.faith, f, p); }
  else { f.zeal = Math.min(f.zeal, PROMISE.zeal); g.mod.doubt.now = Math.min(100, g.mod.doubt.now + PROMISE.doubt); }
  sit(g);
}
const fresh = (g) => { g.mod.promises = { n: 0, ask: null }; }; // preguntas de hoy y la que está en marcha

export default {
  // en el jugador, p.mod.promises: lista de { who, name, opts, t }; en el fiel, f.mod.promises: { id, day, asked }
  player(p) { p.mod.promises = []; },
  start: fresh,
  dawn: fresh,
  // lo que quede a medias al acabar el día no cuenta
  night(g) { for (const p of g.players) p.mod.promises = []; sit(g); },

  tick(g) {
    for (const p of g.players) {
      const q = p.mod.promises[0];
      if (q && (q.t -= STEP) <= 0) promise(g, p, q.opts[Math.floor(g.rng() * q.opts.length)]);
    }
    const m = g.mod.promises;
    if (!m.ask) { if (m.n < PROMISE.at.length && g.time <= PARTS.work.time * PROMISE.at[m.n]) stand(g); return; }
    const f = asker(g);
    if (!f) m.ask = null; // ha perdido la fe mientras preguntaba
    else if ((m.ask.t -= STEP) <= 0) solve(g, f, false);
  },

  // id: 'say-<promesa>' al prometer y 'ans-<promesa>' al contestar
  pick(p, id, g) {
    const [what, n] = id.split('-'), i = Number(n);
    if (what === 'say' && pending(p, g)?.opts.includes(i)) promise(g, p, i);
    if (what === 'ans' && canAnswer(p, g, 0.6) && g.mod.promises.ask.opts.includes(i)) { const f = asker(g); solve(g, f, i === f.mod.promises.id, p); }
  },
};
