// El anfitrión: reglas. La gente entra con una pregunta, un jugador adivina qué quiere y la manda a una zona.
// Si acierta y la atienden allí, vuelve al templo y se une. Si falla, protesta y vuelve a la entrada: solo se pierde tiempo.
import { CREED_POWER } from '../religion.js';
import { STEP } from '../balance.js';
import { place, room, roomOf } from '../rooms/index.js';
import ages, { ageOf } from './ages.js';
import { ITEMS, PLANTS, plantOf } from '../tasks.js';
import { owns, valueOf } from './upgrades.js';
import { isLocked, isShut } from './zones.js';
import { route } from './helpers.js';
import { offer } from './promises.js';
import { extraFaith, levelOf } from './roles.js';
import { count } from './missions.js';
import { isDry } from './garden.js';
import { isBroken } from './repair.js';

export const HOST = {
  first: 3, every: [16, 22, 16, 13, 11],  // segundos hasta la primera persona y entre una y otra, según los jugadores
  queue: 3, max: 9,                       // cuántas esperan en la entrada y cuántas hay a la vez en todo el mapa
  wait: 60, serve: 70,                    // paciencia en la entrada y en la zona a la que van
  reach: 1.9, walk: 3.6, oops: 2.6,       // distancia para hablarle, velocidad y segundos que protesta
  faith: 5,                               // fe por atender en el huerto, el taller y la catequesis
  money: [1, 2],                          // lo que deja quien ya no cabe en el culto
  rush: [1, 0.92, 0.84, 0.77, 0.7],       // cada día llega gente más seguido
  hard: [0, 0.3, 0.55, 0.75, 0.9],        // parte de frases difíciles, cada día
  crave: { chance: 0.7, faith: 4, money: 2 }, // antojos: cuántos piden una sopa concreta, de lo que tengáis plantado, y lo que dan de más
  order: 1.75,                            // en el taller pagan esto por el precio de la plaza
};
// easy: el día 1 solo salen estas; hard: se mezclan desde el día 2, y el último día salen casi siempre
// school es la catequesis: una esquina de Rezo donde se convence a los que dudan
export const WANTS = {
  kitchen: {
    easy: [
      'Qué bien huele aquí...', '¿A qué hora se cena en esta religión?',
      'Tengo antojo de pan bendito, tío', 'Me ruge algo, y no es la fe',
      '¿Es verdad que dais de comer?', 'No me dieron mi desayuno escolar',
      'Me he saltado el desayuno por venir', 'Tengo hambre',
    ],
    hard: [
      'Sé que estoy gordo, pero necesito comida', 'Para orar primero hay que comer',
      '¿Hay un locro de papa para un desvalido?', '¿Me da mi pavo de Navidad?',
      'Necesito algo en mi tripa', 'Vengo a que me calentéis, y no la cabeza, sino el estómago',
      'Mi abuela me mandó a comer', 'En mi antigua secta ponían pan y todo',
    ],
  },
  workshop: {
    easy: [
      'Mi abuela tenía un collar igualito', '¿Vendéis imanes de nevera?',
      'Si no me llevo un recuerdo, nadie me cree', 'Quiero algo que brille',
      '¿Tenéis tienda de regalos?', 'Busco un detalle para mi suegra',
      'Colecciono amuletos. Me faltan tres', '¿Hay camisetas con vuestro dios?',
    ],
    hard: [
      'Necesito algo a lo que agarrarme', 'Quiero llevar la fe siempre encima',
      'He venido con las manos vacías, y así no me voy', 'Creer está bien, pero me gusta poder tocarlo',
      'Lo mío con la fe tiene que verse desde lejos', 'Me falta algo aquí, a la altura del cuello',
      'Mañana ya no me acordaré de vosotros, y sería una pena', 'Que me protejan, sí, pero que quepa en el bolsillo',
    ],
  },
  school: {
    easy: [
      'Mi cuñado dice que esto es una secta', 'No sé yo si me creo todo esto...',
      '¿Y esto quién lo ha demostrado?', 'A ver, convénceme',
      'Esto me huele a timo', '¿Y por qué vuestro dios y no otro?',
      'Tengo muchas preguntas. Muchas', 'Solo he entrado a mirar',
    ],
    hard: [
      'No duermo desde que vi la factura de la luz', 'He leído los comentarios de internet',
      'Antes de firmar nada, quiero ver la letra pequeña', 'Mi horóscopo me ha dicho que no venga',
      'Con ese cuento ya me vendieron una enciclopedia', 'Esa historia me cuesta tragarla',
      'Me lo creería mejor con dibujos', 'Seguro que tenéis respuesta para todo. A ver',
    ],
  },
  garden: {
    easy: [
      'Necesito sentirme útil', 'Quiero sembrar, lo llevo en la sangre',
      'Tengo buena mano con las plantas', 'En casa no me dejan ni regar',
      '¿Necesitáis que os echen una mano?', 'Me he traído mis propios guantes de jardinería',
      'Soy del pueblo, sé sembrar', 'Soy viejo y me gustan las plantas',
    ],
    hard: [
      'Quiero echar raíces en algún sitio', 'Siento que no crezco como persona',
      'Vengo a ensuciarme las manos por la causa', 'Lo que se siembra se recoge, ¿no?',
      'Quiero tocar pasto, solo juego Dota 2', 'Mi vida necesita un buen abono',
      'Quiero ver brotar algo bueno, para variar', 'Me han dejado plantado. Otra vez',
    ],
  },
};
export const DESTINY = Object.keys(WANTS);
// con qué frecuencia quieren ir a cada zona
const LIKELY = ['kitchen', 'kitchen', 'garden', 'garden', 'workshop', 'workshop', 'school', 'school'];
// lo que dicen al llegar a una zona que no era
const WRONG = {
  kitchen: [
    '¿Una olla? ¿Me vais a cocer?', 'Yo no he pedido el menú del día',
    'Huele a trampa. Y a cebolla', 'He venido cenado. Dos veces',
    'El cocinero me mira como a un ingrediente', '¿Aquí se reza o se friega?',
  ],
  workshop: [
    '¿Y cuánto cuesta esto en la fábrica?', '¿Aquí se trabaja? Me voy',
    'He tocado algo y se ha caído', 'Tengo cera hasta en las cejas',
    '¿Los milagros los hacéis a mano?', 'Me han dado un martillo. ¿Por qué?',
  ],
  school: [
    '¿Hay examen? Me voy', 'Yo dudas no tenía. Ahora sí',
    'Me he dormido y he soñado con un recreo', 'Ya hice la comunión. Dos veces',
    '¿Me vais a sacar a la pizarra?', 'He copiado los apuntes y no entiendo nada',
  ],
  garden: [
    'Me he comido un nabo crudo. Fatal', 'Tengo tierra hasta en las ideas',
    'Una lombriz me ha mirado mal', 'Estos zapatos eran nuevos',
    'He regado algo que no era una planta', 'Soy alérgico al campo. A todo el campo',
  ],
};
// lo que se hace con Espacio junto a la persona, donde no hay sopa ni charla
// (en el taller hay que llevar en la mano lo que pide: n.mod.temple.order)
const JOBS = { garden: { time: 2.5, verb: () => 'enseñarle a regar' }, workshop: { time: 0.4, verb: (n) => `darle: ${ITEMS[n.mod.temple.order].name}` }, school: { time: 4, verb: () => 'dar catequesis a todos' } };

// lecciones de la catequesis: lo que pregunta quien da la clase, la fórmula de la pizarra ({yo} es el símbolo del grupo) y lo que contesta cada alumno.
// En los textos vale todo lo de say(). Para añadir una lección, una línea más y ya sale
export const LESSONS = [
  { ask: '¿Cuántas croquetas caben en el infinito?', board: '{yo} + 🧆 = ♾️', say: ['¡Las que sobren!', 'Mi madre lo sabe', 'Depende del táper'] },
  { ask: '¿Quién hizo el lunes, y por qué?', board: '{yo} ≠ 📅', say: ['¡Yo no fui!', 'Alguien sin amigos', 'Eso fue un becario'] },
  { ask: 'Si {dios} estornuda, ¿qué se dice?', board: '{yo} 🤧 = 🌪️', say: ['«Salud», y a correr', 'Nada. Te agachas', '¿Eso fue el huracán?'] },
  { ask: '¿Por qué {dios} no contesta los mensajes?', board: '{yo} 📵 ✓✓', say: ['¡Está sin batería!', 'A mí me dejó en visto', 'No le va el wifi'] },
  { ask: '¿Qué había antes de que hubiera algo?', board: '❓ → {yo} → 🌍', say: ['Una cola larguísima', 'Obras', 'Un cartel de «vuelvo en 5 minutos»'] },
  { ask: '¿Adónde van los calcetines perdidos?', board: '🧦 − 🧦 = {yo}', say: ['¡Al más allá!', 'Los míos, al perro', 'Se jubilan'] },
  { ask: '¿{Dios} ronca?', board: '{yo} 💤 = ⛈️', say: ['Por eso hay truenos', 'Solo boca arriba', '¡Como mi marido!'] },
  { ask: '¿Se puede rezar con la boca llena?', board: '🙏 + 🍲 = {yo}❤️', say: ['Yo lo eftoy hafiendo', 'Si es sopa, sí', '¿Hay sopa?'] },
  { ask: '¿Cuánto mide el alma?', board: '{yo} = 📏 × 3', say: ['Dos palmos y medio', 'La mía encogió al lavarla', 'Sin zapatos, menos'] },
  { ask: 'Si nadie mira a {dios}, ¿qué hace?', board: '🙈 → {yo}💃', say: ['¡Baila!', 'Se come lo de la nevera', 'Lo mismo que yo: nada'] },
];

const DOOR = place('temple', 0, 7.1), ALTAR = place('temple', 0, 1.6);
const QUEUE = [[0, 4], [-2.2, 4.8], [2.2, 4.8], [-3.6, 5.8], [3.6, 5.8]].map(([x, z]) => place('temple', x, z));
export const CHAIRS = [2.9, 4.2, 5.5, 6.8].flatMap((x) => [[x, 2.6], [x, -0.2]]);
const SPOTS = {
  kitchen: CHAIRS.map(([x, z]) => place('kitchen', x, z)),
  garden: [[-1, -0.3], [1.2, -0.2], [3.6, 0.6]].map(([x, z]) => place('garden', x, z)),
  workshop: [[-2.4, 0.6], [0, 0.6], [2.4, 0.6]].map(([x, z]) => place('workshop', x, z)),
  school: [[2.9, 1.3], [4.2, 1.3], [5.5, 1.3]].map(([x, z]) => place('temple', x, z)),
};
/** Nombre y dibujo de cada destino; `room`, la zona del mapa donde está */
export const placeInfo = (id) => (id === 'school' ? { icon: '📖', name: 'Catequesis', room: 'temple' } : { icon: room(id).icon, name: room(id).name, room: id });
const COLORS = ['#e08e45', '#4fa3a5', '#c0587e', '#8a9a5b'];

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const any = (g, list) => list[Math.floor(g.rng() * list.length)];
const mine = (s) => s.npcs.filter((n) => n.mod?.temple);
const waiting = (s) => mine(s).filter((n) => ['wait', 'there'].includes(n.mod.temple.st));
const inQueue = (s) => mine(s).filter((n) => ['come', 'wait'].includes(n.mod.temple.st));
export const isFull = (s) => s.followers.length >= s.seats;
/** Al taller solo viene gente cuando se ha abierto su puerta */
export const shopOpen = (s) => !isShut('workshop', s);
/** Lo que pagan en el taller por algo */
export const orderPrice = (k) => Math.round(ITEMS[k].price * HOST.order);
const free = (s, id) => SPOTS[id].findIndex((_, i) => !mine(s).some((n) => ['go', 'there', 'oops'].includes(n.mod.temple.st) && n.mod.temple.dest === id && n.mod.temple.seat === i));
const working = (s) => s.phase === 'play' && s.part === 'work';

/** Quien está en la entrada con una pregunta, lo bastante cerca. Vale para la partida y para la pantalla */
export const guest = (p, s, extra = 0) => (working(s) ? inQueue(s).filter((n) => n.mod.temple.st === 'wait' && dist(n, p) < HOST.reach + extra).sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null : null);
/** Por qué no se le puede mandar ahí; '' = sí se puede */
export const noRoom = (s, n, id) => (id === 'workshop' && !shopOpen(s) ? 'Está cerrado' : n.mod.temple.tried.includes(id) ? 'Ya ha estado y no era' : free(s, id) < 0 ? 'Ahora no cabe nadie más' : '');
/** `k` zonas que seguro que no son: una con el rol de Marketing y otra con el poder de la seta */
export function ruledOut(s, n, k) {
  const list = DESTINY.filter((id) => id !== n.mod.temple.want && !noRoom(s, n, id)), from = n.id % (list.length || 1);
  return [...list.slice(from), ...list.slice(0, from)].slice(0, k);
}
/** Cuántas personas esperan en cada zona */
export const crowds = (s) => Object.fromEntries(['temple', ...DESTINY].map((id) => [id, mine(s).filter((n) => (id === 'temple' ? n.mod.temple.st === 'wait' : n.mod.temple.st === 'there' && n.mod.temple.dest === id)).length]));

// ---------- andar de una zona a otra ----------
const NEXT = {}; // 'de>a' -> zona por la que se empieza
function towards(a, b) {
  const key = `${a}>${b}`;
  if (NEXT[key]) return NEXT[key];
  const first = { [a]: a }, queue = [a];
  for (const id of queue) for (const d of room(id).doors) if (!first[d.to]) { first[d.to] = id === a ? d.to : first[id]; queue.push(d.to); }
  return (NEXT[key] = first[b]);
}
function plan(g, n) {
  const t = n.mod.temple, here = roomOf(n), goal = roomOf(t.to);
  t.leg = here === goal ? '' : towards(here.id, goal.id);
  const d = here.doors.find((q) => q.to === t.leg);
  t.path = route(g, n, d ? { x: here.x + d.x - d.dx * 0.45, z: d.z - d.dz * 0.45 } : t.to);
}
function go(g, n, st, to) { Object.assign(n.mod.temple, { st, to: { x: to.x, z: to.z } }); plan(g, n); }
/** Da un paso; false si ya ha llegado */
function walk(g, n) {
  const t = n.mod.temple, [to] = t.path;
  if (to) {
    const d = dist(n, to), step = HOST.walk * STEP;
    if (d <= step) { n.x = to.x; n.z = to.z; t.path.shift(); } else { n.x += (to.x - n.x) / d * step; n.z += (to.z - n.z) / d * step; }
    return true;
  }
  if (!t.leg) return false;
  const { twin } = roomOf(n).doors.find((q) => q.to === t.leg), r = room(t.leg);
  n.x = r.x + twin.x - twin.dx * 0.9; n.z = twin.z - twin.dz * 0.9;
  plan(g, n);
  return true;
}

// ---------- lo que le pasa a cada persona ----------
// n.mod.temple: { st: 'come' | 'wait' | 'go' | 'there' | 'oops' | 'join' | 'leave', want: zona buena, line, tried: zonas falladas, dest, seat, spot, t: paciencia, max, prog, say, by }
function patience(n, seconds) { const t = n.mod.temple; t.max = t.t = seconds * ageOf(n).patience ** 0.5; }
function queueUp(g, n) {
  const t = n.mod.temple, used = inQueue(g).filter((q) => q !== n).map((q) => q.mod.temple.spot);
  t.spot = Math.max(0, QUEUE.findIndex((_, i) => !used.includes(i)));
  go(g, n, 'come', QUEUE[t.spot]);
}
function arrive(g, only = '') {
  const n = g.addNpc({ ...DOOR, color: any(g, COLORS) }), want = only || any(g, LIKELY.filter((id) => id !== 'workshop' || shopOpen(g))), { easy, hard } = WANTS[want];
  ages.visitor(n, g);
  const line = any(g, g.rng() < HOST.hard[Math.min(HOST.hard.length, g.day) - 1] ? hard : easy);
  n.mod.temple = { st: 'come', want, line, tried: [], dest: '', seat: 0, spot: 0, t: 0, max: 1, prog: 0, say: '', by: 0, path: [], leg: '', to: null };
  if (want === 'workshop') n.mod.temple.order = any(g, ['candle', ...['amulet', 'robe'].filter((id) => owns(g, id))]);
  patience(n, HOST.wait); queueUp(g, n);
}
function leave(g, n, icon) { n.hungry = false; n.mod.temple.say = icon; go(g, n, 'leave', DOOR); }
function pay(g, n) { const [from, to] = HOST.money, v = from + Math.floor(g.rng() * (to - from + 1)); g.money += v; g.emit('coin', n, { v }); leave(g, n, '💰'); }
/** Bien atendido: vuelve contento al templo. `p`: quién le ha atendido */
function happy(g, n, p) {
  n.hungry = false; n.mod.temple.by = p?.id ?? 0; count(g, 'served');
  if (p && !isFull(g) && !g.mod.tutorial) offer(g, p, n); // con la persona aún delante, se le promete algo
  n.mod.temple.say = '😊';
  go(g, n, 'join', ALTAR);
}
function join(g, n) {
  if (isFull(g)) { pay(g, n); return; }
  const p = g.players.find((q) => q.id === n.mod.temple.by);
  g.npcs = g.npcs.filter((q) => q !== n); n.mod = { ages: n.mod.ages, ...(n.mod.promises && { promises: n.mod.promises }) }; g.convert(n, p);
  if (p && extraFaith(p)) g.addFaith(extraFaith(p), n, p);
}
function reached(g, n) {
  const t = n.mod.temple;
  if (t.st === 'come') t.st = 'wait';
  else if (t.st === 'leave') g.npcs = g.npcs.filter((q) => q !== n);
  else if (t.st === 'join') join(g, n);
  else if (t.dest !== t.want) { t.st = 'oops'; t.say = any(g, WRONG[t.dest]); t.oops = HOST.oops; t.tried.push(t.dest); }
  else {
    t.st = 'there'; t.prog = 0; patience(n, HOST.serve * (t.calm ? 2 : 1));
    if (t.want === 'kitchen') { n.hungry = true; const k = craving(g); if (k) t.crave = k; }
  }
}
/** Un antojo: algo que no sea nabo y que tengáis plantado; undefined = le vale cualquier sopa */
function craving(g) {
  const grown = [...new Set(g.stations.filter((q) => q.type === 'garden' && !isLocked(q, g) && !isBroken(q)).map(plantOf))].filter((k) => PLANTS[k] && k !== 'turnip');
  return grown.length && !g.mod.tutorial && g.rng() < HOST.crave.chance ? any(g, grown) : undefined;
}
/** ¿Es esa sopa la que se le ha antojado? */
const likes = (n, k) => !!n.mod.temple.crave && !!ITEMS[k]?.powers?.[n.mod.temple.crave];
/** La mesa grande: quien está sentado coge su plato; si hay algo de su antojo, eso primero */
function table(g) {
  const st = g.stations.find((q) => q.type === 'table'), dishes = st.mod.dishes ??= [];
  if (!dishes.length) return;
  const all = mine(g).filter((q) => q.hungry).sort((a, b) => a.mod.temple.t - b.mod.temple.t);
  const n = all.find((q) => dishes.some((d) => likes(q, d.k))) ?? all[0];
  if (!n) return;
  const [{ by, k }] = dishes.splice(Math.max(0, dishes.findIndex((d) => likes(n, d.k))), 1); // fuera del find: si no, gasta un plato por jugador
  g.feed(n, g.players.find((p) => p.id === by), k);
}

const clear = (g) => { g.npcs = g.npcs.filter((n) => !n.mod.temple); g.mod.temple = { next: HOST.first, extra: 0, lesson: g.mod.temple?.lesson ?? 0 }; }; // lesson: la última de LESSONS que se ha dado

export default {
  start(g) { g.mod.temple = null; clear(g); },
  dawn: clear,
  // al atardecer, quien ya volvía contento se une y los demás se van a casa
  evening(g) { for (const n of mine(g)) if (n.mod.temple.st === 'join' && !isFull(g)) join(g, n); clear(g); },

  // extra: turistas que faltan por llegar (events.js)
  tick(g) {
    const m = g.mod.temple, lesson = g.mod.tutorial;
    if (lesson) { if (lesson.guest && !mine(g).length && !g.stats.converts) arrive(g, 'kitchen'); } // en el ensayo, una sola persona y con hambre
    else if ((m.next -= STEP) <= 0) {
      if (inQueue(g).length < HOST.queue && mine(g).length < HOST.max) {
        m.next = m.extra > 0 ? 1.5 : 1 / valueOf(g, 'posters', 1) * (HOST.every[g.players.length] ?? 16) * (HOST.rush[g.day - 1] ?? 0.65) * (g.has('open') ? 0.5 : 1) * (g.has('trial') ? 2 : 1);
        if (m.extra > 0) m.extra--;
        arrive(g);
      } else m.next = 1;
    }
    table(g);
    const rate = lesson ? 0 : STEP * (g.religion.teach === 'door' ? CREED_POWER.wait : 1) * (g.has('open') ? 1.6 : 1) * (g.has('nowork') ? 0.5 : 1);
    for (const n of mine(g)) {
      const t = n.mod.temple;
      if (t.st === 'oops') { if ((t.oops -= STEP) <= 0) { t.say = '🙄'; patience(n, HOST.wait * 0.7); queueUp(g, n); } continue; }
      if (t.st !== 'wait' && t.st !== 'there') { if (!walk(g, n)) reached(g, n); continue; }
      if ((t.t -= rate) <= 0) leave(g, n, '😒');
    }
  },

  // id: '<persona>-<zona>'
  pick(p, id, g) {
    const [who, dest] = id.split('-'), n = g.npcs.find((q) => q.id === Number(who)), t = n?.mod.temple;
    if (!t || t.st !== 'wait' || !working(g) || !DESTINY.includes(dest) || dist(n, p) > HOST.reach + 0.6 || noRoom(g, n, dest)) return;
    t.dest = dest; t.seat = free(g, dest); t.say = '';
    t.calm = levelOf(p, 'talk') >= 2; // Labia, nivel 2
    go(g, n, 'go', SPOTS[dest][t.seat]); g.emit('done', n);
  },

  targets(p, s) {
    if (!working(s)) return [];
    return mine(s).filter((n) => n.mod.temple.st === 'there' && JOBS[n.mod.temple.want] && (n.mod.temple.want !== 'workshop' || p.held === n.mod.temple.order))
      .map((n) => ({ x: n.x, z: n.z, w: 0.5, d: 0.5, feature: 'temple', id: n.id, verb: JOBS[n.mod.temple.want].verb(n) }));
  },
  work(p, o, rate, g) {
    if (o.feature !== 'temple') return;
    const one = g.npcs.find((q) => q.id === o.id), want = one?.mod.temple?.want;
    if (one?.mod.temple?.st !== 'there') return;
    // la catequesis es para todos los que estén sentados
    const group = want === 'school' ? mine(g).filter((q) => q.mod.temple.st === 'there' && q.mod.temple.want === 'school') : [one];
    // clase nueva, lección nueva: nunca la misma dos veces seguidas
    if (want === 'school' && group.every((q) => !q.mod.temple.prog)) g.mod.temple.lesson = ((g.mod.temple.lesson ?? 0) + 1 + Math.floor(g.rng() * (LESSONS.length - 1))) % LESSONS.length;
    for (const n of group) {
      const t = n.mod.temple;
      if ((t.prog += rate / JOBS[want].time) < 1) continue;
      g.addFaith(HOST.faith, n, p);
      if (want === 'garden') for (const st of g.stations) if (isDry(st) && !isLocked(st, g)) { st.mod.wet = true; g.emit('put', st); } // riega lo que esté seco: ayuda, pero no regala la cosecha
      if (want === 'school') count(g, 'school');
      if (want === 'workshop') { const v = orderPrice(t.order); p.held = null; g.money += v; g.emit('coin', n, { v }); g.addFaith(ITEMS[t.order].price / 2, n, p); } // cuanto más vale, más fe
      happy(g, n, p);
    }
  },

  fed(p, n, g, k) {
    if (n.mod.temple?.st !== 'there') return;
    if (likes(n, k)) { g.addFaith(HOST.crave.faith, n, p); g.money += HOST.crave.money; g.emit('coin', n, { v: HOST.crave.money }); count(g, 'crave'); }
    happy(g, n, p);
  },
};
/** Rezar calma a quien espera: les devuelve paciencia */
export const calm = (s, v) => { for (const n of waiting(s)) { const t = n.mod.temple; t.t = Math.min(t.max, t.t + v); } };
export const nervous = (s) => waiting(s).some((n) => n.mod.temple.t < n.mod.temple.max - 2);
