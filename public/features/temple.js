// El anfitrión: pantalla. Qué dice cada persona, a dónde mandarla, la mesa grande con sus platos, la catequesis (B19) y los gestos de la gente (C18). Los sonidos están en summary.js.
import { ITEMS, PLANTS, STATIONS } from '../../shared/tasks.js';
import { place } from '../../shared/rooms/index.js';
import { pending } from '../../shared/features/promises.js';
import { roleOf } from '../../shared/features/roles.js';
import { hasPower } from '../../shared/features/soups.js';
import { owns } from '../../shared/features/upgrades.js';
import { say, symbolOf } from '../../shared/religion.js';
import { CHAIRS, DESTINY, LESSONS, crowds, guest, noRoom, placeInfo, ruledOut } from '../../shared/features/temple.js';
import { stride } from '../characters.js';
import { LOOKS } from '../looks/index.js';

const NEED = { kitchen: '🍲', garden: '🌱', school: '📖' };
const HINT = { kitchen: 'Comer', workshop: 'Llevarse algo', school: 'Resolver sus dudas', garden: 'Ayudar' };
const at = STATIONS.findIndex((st) => st.type === 'table'), TABLE = STATIONS[at];
let plates = [], shown = '';

// ---------- gestos ----------
const EAT = 3, BITS = 6; // segundos que va comiendo de camino al templo y trocitos que saltan al atender a alguien
// lo que dicen mientras los atienden: al empezar, a la mitad y al final
const CHAT = {
  garden: [['¿Esto es una raíz o un dedo?', 'He pisado algo. Se ha movido', '¿Tiro de aquí?'], ['¡Tira, tira!', 'Esto no sale ni rezando', 'Creo que me ha mordido un nabo'], ['¡Ya sale, ya sale!', '¡Soy el campo!', 'Mi espalda, mi pobre espalda']],
  workshop: [['¿Eso es oro?', '¿Va con garantía?', '¿Me lo haces en azul?'], ['¡Más brillo!', '¿Eso era mi dedo?', '¿Seguro que sabes?'], ['¡Qué arte, qué manos!', 'Casi parece caro', '¡Lo voy a llevar en la boda!']],
};
// ---------- la catequesis ----------
// mientras esperan sentados, levantan la mano por turnos
const RAISE = [
  '¿Esto entra en el examen?', '¿Puedo ir al baño?', '¿Y eso quién lo vio?', '¿Hay recreo?', 'Se me ha dormido una pierna', '¿Se puede copiar?',
  '¿Dan diploma?', 'Mi primo dice que no', '¿Falta mucho para el milagro?', 'He traído merienda para uno', '¿Esto desgrava?', 'Profe, me está mirando',
];
const SEE = ['¡Ahora lo veo!', '¡Tiene todo el sentido!', '¿Dónde firmo?', '¡Que lo tatúen!', 'Lloro, y no sé por qué', '¡Toma castaña!'];
const HAND = { every: 9, show: 2.8 }; // segundos: cada cuánto levanta alguien la mano y cuánto se ve
const pupils = (s) => s.npcs.filter((n) => n.mod?.temple?.st === 'there' && n.mod.temple.want === 'school');
const lessonOf = (s) => LESSONS[s.mod?.temple?.lesson] ?? LESSONS[0];
/** Lo que dice un alumno: espera, escucha la pregunta, contesta y lo ve claro */
function pupil(n, s) {
  const { prog, seat } = n.mod.temple, now = performance.now() / 1000;
  if (!prog) { const k = now + seat * HAND.every / 3; return k % HAND.every < HAND.show ? `✋ ${RAISE[(Math.floor(k / HAND.every) + n.id) % RAISE.length]}` : ''; }
  // habla uno cada vez: están muy juntos y los globos se taparían
  const all = pupils(s), turn = s.mod.temple.lesson ?? 0, mine = (k) => all[(turn + k) % all.length]?.id === n.id;
  return prog < 0.3 ? '🤔' : prog < 0.75 ? (mine(0) ? say(lessonOf(s).say[n.id % 3], s) : '🤔') : mine(1) ? `💡 ${SEE[n.id % SEE.length]}` : '💡';
}
const BOARD = { ...place('temple', 5.9, 0.7), turn: -Math.PI / 4 }; // en la esquina, mirando a los cojines y a la cámara
let board = null, drawn = '', god = null;
/** Pizarra con el dios del grupo dibujado, que se anima durante la clase */
function classroom({ s, scene, M, t, sign }) {
  if (!board) {
    board = M.box(1.7, 1.1, 0.08, '#2f5d46', 0, 0, 0);
    board.add(M.box(1.8, 0.1, 0.12, '#a8693f', 0, 0.56, 0), M.box(1.8, 0.1, 0.18, '#a8693f', 0, -0.56, 0.03), M.box(0.2, 0.05, 0.05, '#ffffff', 0.5, -0.48, 0.12), M.box(0.3, 0.08, 0.08, '#EF5350', -0.5, -0.47, 0.12));
    for (const k of [-1, 1]) board.add(M.cyl(0.04, 0.05, 0.7, '#6b432c', k * 0.7, -0.85, 0));
    for (const [y, w] of [[0.28, 0.5], [0.12, 0.62], [-0.04, 0.42], [-0.2, 0.56]]) board.add(M.box(w, 0.03, 0.02, '#e8f5ec', 0.4, y, 0.05)); // apuntes ilegibles
    board.position.set(BOARD.x, 1.2, BOARD.z); board.rotation.y = BOARD.turn; scene.add(board);
  }
  if (drawn !== s.religion.symbol) { // el dibujo es la estatua, aplastada contra la pizarra
    if (god) board.remove(god);
    drawn = s.religion.symbol; god = M.statue(drawn); god.position.set(-0.4, -0.38, 0.06); god.scale.set(0.55, 0.55, 0.08); board.add(god);
  }
  const list = s.phase === 'play' && s.part === 'work' ? pupils(s) : [], on = list.some((n) => n.mod.temple.prog > 0);
  god.rotation.z = on ? Math.sin(t * 8) * 0.18 : 0;
  if (!list.length) return;
  const { ask, board: sum } = lessonOf(s), icon = symbolOf(s).icon;
  sign('school-board', on ? `<div class="bub"><small>${say(ask, s)}<br>${sum.replaceAll('{yo}', icon)}</small></div>` : `<i>📖 Catequesis: ${list.length}/3 sentados</i>`, BOARD.x - 0.4, on ? 4.2 : 2.5, BOARD.z);
}

// ---------- el templo crece con las compras (C23) ----------
const SEATS_X = [-0.9, 0.9, -2.5, 2.5, -4.1, 4.1]; // en el orden en que se sientan: seatPos, en shared/config.js
const GLASS = ['#EF5350', '#3D8BFF', '#56D6A0', '#FFC857', '#c99bff'];
const rugs = [], grown = {}; // alfombrillas, una por sitio; y lo que solo se ve al comprarlo: { altar, glass }
function grow(g, M) {
  const look = LOOKS.temple;
  for (let i = 0; i < 18; i++) { const x = SEATS_X[i % 6], z = -2.9 + Math.floor(i / 6) * 1.35; g.add(rugs[i] = look ? look.cushion(x, z) : M.box(1.2, 0.05, 0.9, '#b8433f', x, 0.03, z)); }
  // altar de lujo: escalón dorado, dos columnas y un halo detrás de la estatua
  const altar = grown.altar = M.box(2.7, 0.1, 2.7, '#FFC857', 0, 0.05, -5.9);
  for (const k of [-1, 1]) altar.add(M.cyl(0.13, 0.16, 2.3, '#fff7e0', k * 0.85, 1.4, -0.85), M.ball(0.2, '#FFC857', k * 0.85, 2.65, -0.85, 0.4));
  for (let i = 0; i < 11; i++) { const a = i / 10 * Math.PI; altar.add(M.ball(0.09, '#FFE680', Math.cos(a) * 0.85, 2.65 + Math.sin(a) * 0.8, -0.85, 1.2)); }
  if (look) { grown.glass = look.glass(g); g.add(altar); altar.visible = false; return; }
  // vidrieras: cuatro ventanales sobre la pared del fondo
  const glass = grown.glass = M.box(11.6, 0.12, 0.3, '#4b3570', 0, 1.42, -7.75);
  [-4.8, -2.7, 2.7, 4.8].forEach((x, n) => {
    glass.add(M.box(1.5, 2.1, 0.14, '#4b3570', x, 1.05, 0), M.cyl(0.75, 0.75, 0.14, '#4b3570', x, 2.1, 0));
    glass.children.at(-1).rotation.x = Math.PI / 2;
    for (let i = 0; i < 6; i++) glass.add(M.box(0.58, 0.56, 0.1, GLASS[(i * 2 + n) % 5], x + (i % 2 ? 0.32 : -0.32), 0.42 + Math.floor(i / 2) * 0.62, 0.06, 0.55));
    glass.add(M.ball(0.26, GLASS[(n + 3) % 5], x, 2.4, 0.06, 0.7));
    const light = M.box(1.1, 0.01, 2.2, GLASS[n], x, -1.37, 1.75, 0.25); light.castShadow = false; glass.add(light); // la luz de color en el suelo
  });
  g.add(altar, glass); altar.visible = glass.visible = false;
}
/** Enseña solo lo que ya tiene el grupo */
function growth(s) {
  rugs.forEach((r, i) => { r.visible = i < s.seats; });
  for (const id of Object.keys(grown)) grown[id].visible = owns(s, id);
}

const props = new Map(); // id de la persona -> lo que se dibuja a su lado
const eating = new Set(); // quién va comiendo ahora mismo
const kindOf = (t) => (t.st === 'join' && t.want === 'kitchen' ? 'bowl' : t.st !== 'there' ? '' : { kitchen: 'spoon', garden: 'dirt', workshop: 'sparks', school: 'sparks' }[t.want] ?? '');
function make(M, kind) {
  if (kind === 'bowl') { const g = M.item('meal'); g.scale.setScalar(0.55); return [g]; }
  if (kind === 'spoon') return [M.cyl(0.03, 0.03, 0.42, '#d8d8e0', 0, 0, 0), M.ball(0.08, '#d8d8e0', 0, 0, 0)];
  const bits = Array.from({ length: BITS }, (_, i) => (kind === 'dirt' ? M.ball(0.09, i % 2 ? '#6b432c' : '#8a5a35', 0, 0, 0) : M.ball(0.05, '#FFE680', 0, 0, 0, 1.5)));
  if (kind === 'dirt') { const k = M.item('turnip'); k.scale.setScalar(0.7); bits.push(k); }
  return bits;
}
function gestures({ s, scene, M, t, dt }) {
  const seen = new Set();
  for (const n of s.npcs) {
    const q = n.mod?.temple, kind = q ? kindOf(q) : '';
    if (!kind) continue;
    seen.add(n.id);
    let o = props.get(n.id);
    if (o?.kind !== kind) {
      o?.parts.forEach((p) => scene.remove(p));
      o = { kind, parts: make(M, kind), from: t, x: n.x, z: n.z, a: 0, prog: q.prog, moved: -1 };
      o.parts.forEach((p) => scene.add(p)); props.set(n.id, o);
    }
    if (kind === 'bowl') {
      // el cuenco sigue a la persona con el mismo paso con que la mueve main.js
      const dx = n.x - o.x, dz = n.z - o.z, d = Math.hypot(dx, dz), m = stride(d, dt), on = t - o.from < EAT, [b] = o.parts;
      if (d > 0.1) o.a = Math.atan2(dx, dz);
      if (d > 0.01) { o.x += dx / d * m; o.z += dz / d * m; }
      b.visible = on; b.position.set(o.x + Math.sin(o.a) * 0.42, 0.62 + Math.abs(Math.sin(t * 9)) * 0.14, o.z + Math.cos(o.a) * 0.42);
      if (on) eating.add(n.id); else eating.delete(n.id);
    } else if (kind === 'spoon') {
      // con hambre, golpea la mesa con la cuchara; más deprisa cuanto menos paciencia le queda
      const side = n.z > TABLE.z ? 1 : -1, y = 0.95 + Math.abs(Math.sin(t * (q.t / q.max < 0.5 ? 14 : 7) + n.id)) * 0.2, [stick, tip] = o.parts;
      stick.position.set(n.x + 0.4, y, TABLE.z + side * 0.5); tip.position.set(n.x + 0.4, y + 0.24, TABLE.z + side * 0.5);
    } else {
      if (q.prog !== o.prog) { o.prog = q.prog; o.moved = t; }
      const busy = o.moved >= 0 && t - o.moved < 0.3; // solo mientras alguien le atiende
      o.parts.forEach((p, i) => {
        const k = (t * (kind === 'dirt' ? 1.5 : 2.6) + i / o.parts.length) % 1, a = i * 2.4 + n.id, far = 0.3 + k * (kind === 'dirt' ? 0.8 : 0.6);
        p.visible = busy; p.position.set(n.x + Math.sin(a) * far, 0.3 + Math.sin(k * Math.PI) * (kind === 'dirt' ? 1.5 : 0.8), n.z + Math.cos(a) * far); p.rotation.x = t * 8;
      });
    }
  }
  for (const [id, o] of props) if (!seen.has(id)) { o.parts.forEach((p) => scene.remove(p)); props.delete(id); eating.delete(id); }
}

export default {
  npc(n, s) {
    const t = n.mod?.temple;
    if (!t) return '';
    if (t.st === 'oops') return `<div class="bub"><small>💢 ${t.say}</small></div>`;
    if (eating.has(n.id)) return '<div class="bub"><small>😋 ¡Ñam, ñam!</small></div>';
    if (['leave', 'join', 'come'].includes(t.st)) return t.say.length > 3 ? `<div class="bub"><small>${t.say}</small></div>` : t.say ? `<span style="font-size:22px">${t.say}</span>` : '';
    if (t.st === 'go') return '';
    // la barra solo sale cuando empieza a correr prisa
    const left = t.t / t.max, bar = t.prog > 0 ? [t.prog, '#56D6A0'] : left < 0.5 ? [left, left < 0.25 ? '#EF5350' : '#FFC857'] : null;
    const chat = t.st === 'there' && t.prog > 0 && CHAT[t.want], lesson = t.st === 'there' && t.want === 'school' && pupil(n, s), line = chat && chat[Math.min(2, Math.floor(t.prog * 3))];
    // en la mesa el globo es pequeño: grande, tapaba los platos
    const icon = t.st === 'wait' ? '💬' : lesson ? `<small>${lesson}</small>` : line ? `<small>${line[n.id % line.length]}</small>` : t.want === 'kitchen' ? `<small>${NEED.kitchen}${t.crave ? PLANTS[t.crave].icon : ''}</small>` : t.want === 'workshop' ? ITEMS[t.order].icon : NEED[t.want];
    return `${icon ? `<div class="bub">${icon}</div>` : ''}${bar ? `<div class="bar"><b style="width:${Math.round(bar[0] * 100)}%;background:${bar[1]}"></b></div>` : ''}`;
  },

  menu(s, me) {
    const n = guest(me, s);
    if (!n || pending(me, s)) return null; // primero, lo que tenga que prometer
    const out = ruledOut(s, n, (roleOf(me) === 'marketing' ? 1 : 0) + (hasPower(me, 'mushroom') ? 1 : 0));
    return {
      title: `«${n.mod.temple.line}»`, text: `¿Adónde mandas a ${n.name}?`,
      options: DESTINY.map((id) => ({ id: `${n.id}-${id}`, icon: placeInfo(id).icon, name: placeInfo(id).name, text: HINT[id], off: noRoom(s, n, id) || (out.includes(id) ? 'Tu olfato dice que no' : '') })),
    };
  },

  // para saber desde cualquier zona dónde hace falta alguien
  hud(s) {
    if (s?.phase !== 'play' || s.part !== 'work') return '';
    const c = crowds(s), list = Object.keys(c).filter((id) => c[id]);
    return list.length ? `💬 Os esperan<br>${list.map((id) => `<small>${id === 'temple' ? '🙏 Rezo' : `${placeInfo(id).icon} ${placeInfo(id).name}`} <b class="r">${c[id]}</b></small>`).join(' · ')}` : '';
  },

  draw(api) {
    const { s, scene, M } = api;
    gestures(api); classroom(api); growth(s);
    const dishes = s.stations[at].mod?.dishes ?? [], key = dishes.map((d) => d.k).join();
    if (key === shown) return;
    shown = key; plates.forEach((g) => scene.remove(g));
    plates = dishes.map((d, i) => { const g = M.item(d.k); g.scale.setScalar(0.6); g.position.set(TABLE.x + (i % 4 - 1.5) * 1.2, 0.84, TABLE.z + (i < 4 ? -0.28 : 0.28)); scene.add(g); return g; });
  },

  build(g, M) {
    if (LOOKS.temple) { LOOKS.temple.furnish(g); grow(g, M); return; }
    // estatua al fondo, alfombrillas para los fieles, pasillo y recibidor
    g.add(M.box(8, 0.04, 2.6, '#5b3f8f', 0, 0.02, -5.6), M.box(1, 0.04, 9, '#b8433f', 0, 0.021, 2.6), M.box(8.6, 0.04, 3, '#56D6A0', 0, 0.02, 5));
    grow(g, M);
    // la esquina de la catequesis: alfombra y tres cojines; la pizarra la pone classroom()
    g.add(M.box(4.2, 0.04, 1.9, '#4a7fb5', 4.2, 0.022, 1.3));
    for (const x of [2.9, 4.2, 5.5]) g.add(M.box(0.9, 0.06, 0.8, '#FFC857', x, 0.04, 1.3));
    for (const x of [-5.4, 5.4]) for (const z of [-6.4, -5.2]) g.add(M.cyl(0.12, 0.16, 0.7, '#fff7e0', x, 0.35, z), M.ball(0.1, '#FFA53D', x, 0.78, z, 1.4));
  },
};
export { CHAIRS };
