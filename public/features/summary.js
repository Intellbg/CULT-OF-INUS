// Resumen del día y sonido: solo pantalla. Tareas C3 y C18. Ganchos disponibles: ver index.js.
// Los sonidos se fabrican en el navegador: no hay archivos de audio. La música de fondo está en public/music.js.
import { muteMusic, startMusic } from '../music.js';
import { isMeal } from '../../shared/tasks.js';
import { roomOf } from '../../shared/rooms/index.js';

// ---------- resumen ----------
let base = null; // cómo empezó el día; null si entraste con el día empezado
const start = (s) => ({ day: s.day, faith: s.faith, converts: s.stats.converts, lost: s.stats.lost });

/** El día en casillas grandes, para la noche */
export function summary(s, b) {
  if (!b || b.day !== s.day) return '';
  const n = Math.round(s.faith - b.faith), tile = (icon, v, what, c = '') => `<div>${icon} <b class="${c}">${v}</b><small>${what}</small></div>`;
  return `<div class="tiles">${tile('✨', (n < 0 ? '' : '+') + n, 'fe hoy', n < 0 ? 'r' : 'g')}${tile('🙋', s.stats.converts - b.converts, 'fieles nuevos')}${tile('👋', s.stats.lost - b.lost, 'se han ido')}${tile('🪙', `${s.money} $`, 'en la caja')}</div>`;
}

// ---------- sonidos ----------
// nota: [frecuencia, cuándo empieza, cuánto dura, volumen, forma, frecuencia final]
const croak = (t) => Array.from({ length: 8 }, (_, i) => [150 - i * 5, t + i * 0.035, 0.034, 0.5, 'sawtooth', 80]);
const bell = (f, t = 0) => [[f, t, 1.2, 0.3], [f * 2.76, t, 0.5, 0.08]];
export const SOUNDS = {
  coin: [[988, 0, 0.07, 0.12, 'square'], [1319, 0.07, 0.2, 0.12, 'square']],
  faith: [[659, 0, 0.12, 0.2], [880, 0.08, 0.2, 0.2]],
  convert: [[523, 0, 0.14, 0.25, 'triangle'], [659, 0.1, 0.14, 0.25, 'triangle'], [784, 0.2, 0.3, 0.25, 'triangle']],
  leave: [[392, 0, 0.2, 0.25, 'triangle', 330], [262, 0.2, 0.4, 0.25, 'triangle', 196]],
  ritual: [...bell(147), ...bell(196, 0.35), ...bell(294, 0.7)],
  croak: [...croak(0), ...croak(0.42)],
  burnt: [[180, 0, 0.35, 0.2, 'sawtooth', 60]],
  bump: [[160, 0, 0.12, 0.35, 'sine', 60]],
  catch: [[440, 0, 0.12, 0.2, 'triangle', 880]],
  mission: [[784, 0, 0.12, 0.22, 'triangle'], [988, 0.1, 0.12, 0.22, 'triangle'], [1319, 0.2, 0.4, 0.22, 'triangle']],
  hit: [[220, 0, 0.07, 0.3, 'square', 110], [900, 0, 0.04, 0.1, 'triangle', 400]],
  chop: [[300, 0, 0.06, 0.25, 'triangle', 140]],
  kill: [[520, 0, 0.18, 0.22, 'square', 90]],
  hurt: [[200, 0, 0.2, 0.3, 'sawtooth', 80]],
  stomp: [[90, 0, 0.3, 0.5, 'sine', 40]],
  gather: [[784, 0, 0.06, 0.15, 'triangle'], [1175, 0.05, 0.1, 0.15, 'triangle']],
  haul: [[523, 0, 0.1, 0.2, 'triangle'], [784, 0.1, 0.2, 0.2, 'triangle']],
  level: [[523, 0, 0.1, 0.22, 'triangle'], [784, 0.1, 0.1, 0.22, 'triangle'], [1047, 0.2, 0.35, 0.22, 'triangle']],
  down: [[330, 0, 0.3, 0.25, 'triangle', 200], [180, 0.3, 0.5, 0.25, 'triangle', 90]],
  guide: [[659, 0, 0.12, 0.2, 'triangle'], [988, 0.1, 0.25, 0.2, 'triangle']],
  done: [[784, 0, 0.1, 0.18, 'triangle']],
  put: [[330, 0, 0.06, 0.18, 'triangle', 220]],
  emote: [[600, 0, 0.1, 0.15, 'sine', 900]],
  law: [[196, 0, 1.4, 0.16, 'triangle'], [294, 0.08, 1.3, 0.16, 'triangle'], [392, 0.16, 1.2, 0.16, 'triangle']],
  dawn: [...bell(523), ...bell(659, 0.3), ...bell(784, 0.6)],
  work: [...bell(784), ...bell(784, 0.25)],
  evening: [...bell(196), ...bell(147, 0.5)],
  night: [[330, 0, 0.5, 0.2], [262, 0.3, 0.5, 0.2], [220, 0.6, 0.9, 0.2]],
  win: [[523, 0, 0.15, 0.25, 'triangle'], [659, 0.15, 0.15, 0.25, 'triangle'], [784, 0.3, 0.15, 0.25, 'triangle'], [1047, 0.45, 0.8, 0.25, 'triangle']],
  nope: [[140, 0, 0.09, 0.2, 'square'], [110, 0.1, 0.12, 0.2, 'square']],
  offend: [[330, 0, 0.12, 0.2, 'triangle', 300], [247, 0.13, 0.25, 0.2, 'triangle', 185]],
  vote: [[587, 0, 0.08, 0.2, 'triangle'], [784, 0.06, 0.14, 0.2, 'triangle']],
  now: [[1319, 0, 0.09, 0.2, 'square'], [1760, 0.08, 0.16, 0.2, 'square']],
  miracle: [[523, 0, 0.5, 0.2, 'triangle'], [659, 0.1, 0.5, 0.2, 'triangle'], [784, 0.2, 0.5, 0.2, 'triangle'], [1047, 0.3, 0.9, 0.2, 'triangle']],
  flop: [[311, 0, 0.25, 0.25, 'triangle', 294], [294, 0.27, 0.25, 0.25, 'triangle', 277], [277, 0.54, 0.7, 0.25, 'triangle', 185]],
  scrub: [[900, 0, 0.09, 0.12, 'triangle', 500], [500, 0.1, 0.09, 0.12, 'triangle', 950]],
  tired: [[300, 0, 0.22, 0.2, 'triangle', 180], [280, 0.3, 0.22, 0.17, 'triangle', 170], [260, 0.6, 0.25, 0.14, 'triangle', 160]],
  hungry: [[95, 0, 0.18, 0.4, 'sawtooth', 65], [80, 0.2, 0.3, 0.4, 'sawtooth', 50]],
  burning: [[1175, 0, 0.09, 0.14, 'square'], [1175, 0.16, 0.09, 0.14, 'square']],
  tick: [[1000, 0, 0.04, 0.2, 'triangle']],
  cluck: [[520, 0, 0.05, 0.07, 'square', 380], [560, 0.11, 0.05, 0.07, 'square', 400], [500, 0.22, 0.14, 0.07, 'square', 820]],
  // la gente del anfitrión
  knock: [[988, 0, 0.25, 0.14, 'triangle'], [784, 0.16, 0.45, 0.14, 'triangle']],
  seated: [[392, 0, 0.09, 0.2, 'triangle', 523], [659, 0.1, 0.22, 0.2, 'triangle', 784]],
  protest: [[260, 0, 0.13, 0.14, 'sawtooth', 340], [310, 0.16, 0.12, 0.14, 'sawtooth', 220], [230, 0.31, 0.32, 0.14, 'sawtooth', 120]],
  munch: [0, 0.22, 0.44].flatMap((t) => [[240, t, 0.05, 0.25, 'square', 90], [500, t + 0.07, 0.06, 0.1, 'triangle', 260]]),
  dig: [[190, 0, 0.09, 0.22, 'sawtooth', 70], [420, 0.11, 0.08, 0.12, 'triangle', 760]],
  hammer: [[1400, 0, 0.07, 0.12, 'square', 1100], [1500, 0.17, 0.09, 0.1, 'square', 1150]],
  lose: [[294, 0, 0.35, 0.25, 'triangle'], [262, 0.35, 0.35, 0.25, 'triangle'], [196, 0.7, 1, 0.25, 'triangle', 147]],
};
const PART_SOUND = { dawn: 'dawn', work: 'work', ritual: 'evening', night: 'night' };

/** Qué suena con cada cosa que pasa; null = silencio */
export function soundFor(e) {
  if (e.k === 'part') return PART_SOUND[e.part] ?? null;
  if (e.k === 'miracle') return e.how === 'bad' ? 'flop' : 'miracle';
  if (e.k === 'faith') return e.v > 0 ? 'faith' : e.v > -2 ? 'offend' : null; // perder un fiel ya suena con la despedida
  return Object.hasOwn(SOUNDS, e.k) ? e.k : null;
}

/** Solo se oyen en tu zona; lo demás (alguien se va, la olla se quema, el ritual...) importa estés donde estés */
const LOCAL = new Set(['put', 'done', 'bump', 'catch', 'emote', 'nope', 'coin', 'faith', 'now', 'hit', 'chop', 'kill', 'hurt', 'stomp', 'gather']);
export const audible = (e, zone) => !LOCAL.has(e.k) || !zone || roomOf(e).id === zone;

/** Sonidos de lo que no avisa por sí solo: se compara el estado anterior con el nuevo. `me` = id de tu jugador */
export function changes(a, b, me) {
  const out = [];
  if (!a || a.phase !== b.phase) return out;
  const rises = (list, value, limit) => b[list].some((o, i) => {
    const old = list === 'stations' ? a[list][i] : a[list].find((q) => q.id === o.id);
    return old && value(old) <= limit && value(o) > limit;
  });
  const tired = (s) => !!s.players.find((p) => p.id === me)?.mod.stamina?.tired;
  if (!tired(a) && tired(b)) out.push('tired');
  if (a.vote && b.vote && JSON.stringify(a.vote.by) !== JSON.stringify(b.vote.by)) out.push('vote');
  if ([0, 0.2, 0.4, 0.6, 0.8].some((n) => rises('items', (i) => i.prog ?? 0, n))) out.push('scrub');
  if (rises('followers', (f) => -f.zeal, -30)) out.push('hungry'); // cuando a un fiel le queda poca fe
  if (rises('stations', (q) => (isMeal(q.item) ? q.prog : 0), 0.5)) out.push('burning'); // la olla empieza a quemarse
  if (b.part === 'work' && b.time <= 10 && b.time > 0 && b.time !== a.time) out.push('tick');
  return out;
}

const HEARD = new Set(['knock', 'seated', 'protest']); // interesan a quien los ha mandado, esté donde esté
const JOB = { garden: 'dig', workshop: 'hammer' };
/** Sonidos de la gente del anfitrión: llega a la entrada, se sienta contenta, protesta, come o la están atendiendo */
export function guests(a, b, here) {
  const out = [];
  if (!a || a.phase !== b.phase || a.part !== b.part) return out;
  for (const n of b.npcs ?? []) {
    const now = n.mod?.temple, old = a.npcs?.find((q) => q.id === n.id)?.mod?.temple;
    if (!now || !old) continue;
    const add = (name) => { if (HEARD.has(name) || !here || roomOf(n).id === here) out.push(name); };
    if (old.st !== now.st) {
      if (now.st === 'wait' && !now.tried.length) add('knock');
      if (old.st === 'go' && now.st === 'there') add('seated');
      if (now.st === 'oops') add('protest');
      if (now.st === 'join' && now.want === 'kitchen') add('munch');
    }
    if (now.st === 'there' && JOB[now.want] && [0, 0.25, 0.5, 0.75].some((q) => old.prog <= q && now.prog > q)) add(JOB[now.want]);
  }
  return out;
}

/** Programa un sonido en `ctx`, desde el segundo `t` */
export function schedule(ctx, name, t) {
  for (const [f, at, dur, vol, type = 'sine', to] of SOUNDS[name]) {
    const o = ctx.createOscillator(), g = ctx.createGain(), a = t + at;
    o.type = type; o.frequency.setValueAtTime(f, a);
    if (to) o.frequency.exponentialRampToValueAtTime(to, a + dur);
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(vol * 0.9, a + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, a + dur);
    o.connect(g).connect(ctx.destination); o.start(a); o.stop(a + dur + 0.02);
  }
}

let ctx = null, muted = false, phase = null, before = null, cluckIn = 8, zone = null;
const last = {};
function play(name) {
  if (!name || muted || ctx?.state !== 'running') return; // en pausa no se programa nada: sonaría todo de golpe al volver
  if (ctx.currentTime - (last[name] ?? -1) < 0.08) return; // varios a la vez: suena uno
  last[name] = ctx.currentTime; schedule(ctx, name, ctx.currentTime + 0.01);
}

if (typeof document !== 'undefined') {
  // el navegador solo deja sonar después de una tecla o un clic
  const unlock = () => { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); startMusic(); };
  addEventListener('keydown', unlock); addEventListener('pointerdown', unlock);
  try { muted = localStorage.cultMuted === '1'; } catch { /* sin almacenamiento */ }
  muteMusic(muted);
  addEventListener('keydown', (e) => {
    if (e.code !== 'KeyM' || e.repeat || e.target.tagName === 'INPUT') return;
    muted = !muted; muteMusic(muted);
    try { localStorage.cultMuted = muted ? '1' : '0'; } catch { /* idem */ }
    play('done');
  });
}

export default {
  event(e, s) {
    if (e.k === 'part' && e.part === 'dawn') base = start(s);
    if (audible(e, zone)) play(e.k === 'ritual' && s.religion.symbol === 'frog' ? 'croak' : soundFor(e));
  },
  draw({ s, me, dt }) {
    zone = roomOf(me).id;
    if (s !== before) { guests(before, s, zone).forEach(play); changes(before, s, me.id).filter((n) => n !== 'scrub' || zone === 'temple').forEach(play); before = s; } // las manchas solo salen en el templo
    if (s.part === 'work' && s.chickens.some((c) => roomOf(c).id === zone) && (cluckIn -= dt) <= 0) { cluckIn = 8 + Math.random() * 12; play('cluck'); }
    if (phase === 'play' && (s.phase === 'win' || s.phase === 'lose')) play(s.phase);
    phase = s.phase;
  },
  night: (s) => summary(s, base),
  hud: (s) => (muted ? '🔇 M: activar sonido' : s?.part === 'dawn' ? '🔊 M: quitar sonido' : ''),
};
