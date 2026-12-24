// Milagros falsos: reglas. Una vez al día, entre todos: cuerda, humo y voz, pulsando Espacio justo cuando sale ¡AHORA! Tarea B15.
import { BAL, STEP } from '../balance.js';
import { place } from '../rooms/index.js';
import { STATIONS } from '../tasks.js';

export const SHOW = {
  prayers: 2, followers: 4,       // público que hace falta: gente rezando o, si no, fieles
  hold: 0.5, need: 40,            // segundos de Espacio en la caja y jornada que debe quedar para que dé tiempo
  gather: 10, ready: 1.5,         // segundos para ponerse en los puestos; si ya están todos, se empieza antes
  rounds: 3, wait: [1, 4], now: 1.2, show: 1.8, end: 5, // espera al azar, tiempo para pulsar, para ver el resultado de cada ronda y el del milagro
  great: 0.8, fine: 0.5,          // parte de aciertos para que salga redondo o regular
  faith: { great: 12, fine: 5, bad: -5 }, doubt: 5,
  reach: 0.9,                     // a qué distancia se está en un puesto
};
// los puestos y lo que dice el público cuando se pulsa antes de tiempo o no se pulsa
export const TRICKS = [
  { id: 'rope', icon: '🪢', name: 'Cuerda', ...place('temple', -2.3, -4.5), early: '🙈 «¡He visto una cuerda!»', miss: '😶 «La estatua ni se mueve»' },
  { id: 'smoke', icon: '💨', name: 'Humo', ...place('temple', 2.3, -4.5), early: '🙈 «¿Eso es un secador?»', miss: '😶 «¿Y el humo?»' },
  { id: 'voice', icon: '🎺', name: 'Voz', ...place('temple', 0, -4.2), early: '🙈 «¡Hay alguien con un embudo!»', miss: '😶 «Se ha quedado sin voz»' },
];
export const BOX = { ...place('temple', 3.9, -6), w: 0.9, d: 0.7 };
const ALTAR = STATIONS.find((s) => s.type === 'altar');

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const working = (s) => s.phase === 'play' && s.part === 'work';
const praying = (s) => s.npcs.filter((n) => n.mod?.temple?.st === 'wait');
export const crowd = (s) => praying(s).length >= SHOW.prayers || s.followers.length >= SHOW.followers;
/** El milagro en marcha, o null */
export const running = (s) => (working(s) && s.mod.miracles?.run) || null;
/** ¿Puede haber todavía un milagro hoy? */
export const available = (s) => working(s) && !!s.mod.miracles && !s.mod.miracles.used && !running(s) && s.time > SHOW.need;

const reset = (g) => { g.mod.miracles = { used: false, hold: 0, run: null }; };
function begin(g) {
  const active = g.players.filter((p) => p.idle < BAL.idleTime).length;
  const posts = TRICKS.slice(0, Math.max(1, Math.min(TRICKS.length, active))).map(() => ({ by: null, mark: '' }));
  Object.assign(g.mod.miracles, { used: true, hold: 0, run: { st: 'gather', t: SHOW.gather, n: 0, posts, hits: {}, how: '' } });
}
function round(g, r) {
  const [from, to] = SHOW.wait;
  r.n++; r.st = 'wait'; r.t = from + g.rng() * (to - from);
  for (const q of r.posts) q.mark = '';
}
function finish(g, r) {
  const total = Object.values(r.hits).reduce((a, b) => a + b, 0), good = total / (SHOW.rounds * r.posts.length);
  r.how = good >= SHOW.great ? 'great' : good >= SHOW.fine ? 'fine' : 'bad'; r.st = 'end'; r.t = SHOW.end;
  const before = g.faith;
  g.addFaith(SHOW.faith[r.how], ALTAR);
  // a cada uno, su parte según los aciertos
  if (r.how !== 'bad') for (const p of g.players) if (r.hits[p.id]) g.credit(p, (g.faith - before) * r.hits[p.id] / total);
  if (r.how === 'great') {
    for (const f of g.followers) f.zeal = 100;
    for (const n of praying(g)) {
      if (g.followers.length >= g.seats) break;
      g.npcs = g.npcs.filter((q) => q !== n); n.mod = { ages: n.mod.ages }; g.convert(n);
    }
  }
  if (r.how === 'bad') g.mod.doubt.now = Math.min(100, g.mod.doubt.now + SHOW.doubt);
  g.emit('miracle', ALTAR, { how: r.how });
}
const mark = (g, q, i, what) => { q.mark = what; g.emit(what === 'ok' ? 'done' : 'poof', TRICKS[i]); if (what !== 'ok') g.emit('emote', TRICKS[i], { e: TRICKS[i][what] }); };

export default {
  // g.mod.miracles: { used: ya se ha hecho hoy, hold, run: null o { st: 'gather' | 'wait' | 'now' | 'show' | 'end', t, n: ronda, posts: [{ by: jugador, mark: '' | 'ok' | 'early' | 'miss' }], hits, how } }
  // mod.miracles del jugador: { down: tiene Espacio pulsado, n: veces que lo ha pulsado, seen: las ya contadas }
  start: reset,
  dawn: reset,
  night: reset,
  player(p) { p.mod.miracles = { down: false, n: 0, seen: 0 }; },
  // aquí solo se cuentan las pulsaciones; si llegan a tiempo se decide en tick, que solo está en el servidor
  move(p, inp) {
    const m = p.mod.miracles;
    if (!m) return;
    if (inp.w && !m.down) m.n++;
    m.down = !!inp.w;
  },

  targets(p, s) {
    const r = running(s);
    if (r) return r.st === 'end' ? [] : r.posts.map((_, i) => ({ x: TRICKS[i].x, z: TRICKS[i].z, w: 0.6, d: 0.6, feature: 'miracles', id: TRICKS[i].id, verb: 'hacer el truco cuando salga ¡AHORA!' }));
    return available(s) && crowd(s) ? [{ ...BOX, feature: 'miracles', id: 'box', verb: 'preparar un milagro' }] : [];
  },
  work(p, o, rate, g) {
    if (o.feature !== 'miracles' || o.id !== 'box' || !available(g)) return;
    if ((g.mod.miracles.hold += rate) >= SHOW.hold) begin(g);
  },

  tick(g) {
    const pressed = new Set();
    for (const p of g.players) { const m = p.mod.miracles; if (m.n !== m.seen) pressed.add(p.id); m.seen = m.n; }
    const all = g.mod.miracles, r = all.run;
    if (!r) { all.hold = Math.max(0, all.hold - STEP / 2); return; } // al soltar la caja, se va perdiendo lo pulsado
    r.t -= STEP;
    if (r.st === 'gather') {
      r.posts.forEach((q, i) => { q.by = g.players.filter((p) => dist(p, TRICKS[i]) < SHOW.reach).sort((a, b) => dist(a, TRICKS[i]) - dist(b, TRICKS[i])).find((p) => !r.posts.some((o, j) => j < i && o.by === p.id))?.id ?? null; });
      if (r.posts.every((q) => q.by !== null)) r.t = Math.min(r.t, SHOW.ready);
      if (r.t > 0) return;
      if (r.posts.some((q) => q.by !== null)) round(g, r);
      else { all.run = null; all.used = false; g.emit('emote', ALTAR, { e: '🥱 No ha venido nadie' }); } // se puede volver a intentar
      return;
    }
    if (r.st === 'wait' || r.st === 'now') {
      r.posts.forEach((q, i) => {
        const p = g.players.find((o) => o.id === q.by);
        if (q.mark || !p || !pressed.has(p.id) || dist(p, TRICKS[i]) > SHOW.reach + 0.4) return;
        if (r.st === 'wait') { mark(g, q, i, 'early'); return; }
        mark(g, q, i, 'ok'); r.hits[p.id] = (r.hits[p.id] ?? 0) + 1;
      });
      if (r.st === 'wait') { if (r.t <= 0) { r.st = 'now'; r.t = SHOW.now; g.emit('now', ALTAR); } return; }
      if (r.t > 0 && r.posts.some((q) => !q.mark)) return;
      r.posts.forEach((q, i) => { if (!q.mark) mark(g, q, i, 'miss'); }); // un puesto vacío también falla
      r.st = 'show'; r.t = SHOW.show;
      return;
    }
    if (r.t > 0) return;
    if (r.st === 'show') { if (r.n < SHOW.rounds) round(g, r); else finish(g, r); } else all.run = null;
  },
};
