// El anfitrión: pantalla. Qué dice cada persona, a dónde mandarla, la mesa grande con sus platos y los gestos de la gente (C18). Los sonidos están en summary.js.
import { ITEMS, STATIONS } from '../../shared/tasks.js';
import { pending } from '../../shared/features/promises.js';
import { roleOf } from '../../shared/features/roles.js';
import { hasPower } from '../../shared/features/soups.js';
import { CHAIRS, DESTINY, crowds, guest, noRoom, placeInfo, ruledOut } from '../../shared/features/temple.js';

const NEED = { kitchen: '🍲', garden: '🌱', school: '📖' };
const HINT = { kitchen: 'Comer', workshop: 'Llevarse algo', school: 'Resolver sus dudas', garden: 'Ayudar' };
const at = STATIONS.findIndex((st) => st.type === 'table'), TABLE = STATIONS[at];
let plates = [], shown = '';

// ---------- gestos ----------
const EAT = 3, BITS = 6; // segundos que va comiendo de camino al templo y trocitos que saltan al atender a alguien
// lo que dicen mientras los atienden: al empezar, a la mitad y al final
const CHAT = {
  school: [['¿Esto entra en el examen?', '¿Puedo ir al baño?', '¿Y eso quién lo vio?'], ['Ah... ¿sí?', 'Eso lo explica todo', 'Apunto: «porque sí»'], ['¡Ahora lo veo!', '¡Tiene todo el sentido!', '¿Dónde firmo?']],
  garden: [['¿Esto es una raíz o un dedo?', 'He pisado algo. Se ha movido', '¿Tiro de aquí?'], ['¡Tira, tira!', 'Esto no sale ni rezando', 'Creo que me ha mordido un nabo'], ['¡Ya sale, ya sale!', '¡Soy el campo!', 'Mi espalda, mi pobre espalda']],
  workshop: [['¿Eso es oro?', '¿Va con garantía?', '¿Me lo haces en azul?'], ['¡Más brillo!', '¿Eso era mi dedo?', '¿Seguro que sabes?'], ['¡Qué arte, qué manos!', 'Casi parece caro', '¡Lo voy a llevar en la boda!']],
};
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
      const dx = n.x - o.x, dz = n.z - o.z, d = Math.hypot(dx, dz), m = Math.min(d, d > 20 ? d : dt * 4), on = t - o.from < EAT, [b] = o.parts;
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
  npc(n) {
    const t = n.mod?.temple;
    if (!t) return '';
    if (t.st === 'oops') return `<div class="bub"><small>💢 ${t.say}</small></div>`;
    if (eating.has(n.id)) return '<div class="bub"><small>😋 ¡Ñam, ñam!</small></div>';
    if (['leave', 'join', 'come'].includes(t.st)) return t.say.length > 3 ? `<div class="bub"><small>${t.say}</small></div>` : t.say ? `<span style="font-size:22px">${t.say}</span>` : '';
    if (t.st === 'go') return '';
    // la barra solo sale cuando empieza a correr prisa
    const left = t.t / t.max, bar = t.prog > 0 ? [t.prog, '#56D6A0'] : left < 0.5 ? [left, left < 0.25 ? '#EF5350' : '#FFC857'] : null;
    const chat = t.st === 'there' && t.prog > 0 && CHAT[t.want], line = chat && chat[Math.min(2, Math.floor(t.prog * 3))];
    // en la mesa el globo es pequeño: grande, tapaba los platos
    const icon = t.st === 'wait' ? '💬' : line ? `<small>${line[n.id % line.length]}</small>` : t.want === 'kitchen' ? `<small>${NEED.kitchen}</small>` : t.want === 'workshop' ? ITEMS[t.order].icon : NEED[t.want];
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
    gestures(api);
    const dishes = s.stations[at].mod?.dishes ?? [], key = dishes.map((d) => d.k).join();
    if (key === shown) return;
    shown = key; plates.forEach((g) => scene.remove(g));
    plates = dishes.map((d, i) => { const g = M.item(d.k); g.scale.setScalar(0.6); g.position.set(TABLE.x + (i % 4 - 1.5) * 1.2, 0.84, TABLE.z + (i < 4 ? -0.28 : 0.28)); scene.add(g); return g; });
  },

  build(g, M) {
    // estatua al fondo, tres filas de alfombrillas para los fieles, pasillo y recibidor
    g.add(M.box(8, 0.04, 2.6, '#5b3f8f', 0, 0.02, -5.6), M.box(1, 0.04, 9, '#b8433f', 0, 0.021, 2.6), M.box(8.6, 0.04, 3, '#56D6A0', 0, 0.02, 5));
    for (const x of [-4.1, -2.5, -0.9, 0.9, 2.5, 4.1]) for (const z of [-2.9, -1.55, -0.2]) g.add(M.box(1.2, 0.05, 0.9, '#b8433f', x, 0.03, z));
    // la esquina de la catequesis: alfombra, pizarra y tres cojines
    g.add(M.box(4.2, 0.04, 1.9, '#4a7fb5', 4.2, 0.022, 1.3), M.box(0.1, 1.1, 1.6, '#2f5d46', 6.35, 1.1, 1.3));
    for (const x of [2.9, 4.2, 5.5]) g.add(M.box(0.9, 0.06, 0.8, '#FFC857', x, 0.04, 1.3));
    for (const x of [-5.4, 5.4]) for (const z of [-6.4, -5.2]) g.add(M.cyl(0.12, 0.16, 0.7, '#fff7e0', x, 0.35, z), M.ball(0.1, '#FFA53D', x, 0.78, z, 1.4));
  },
};
export { CHAIRS };
