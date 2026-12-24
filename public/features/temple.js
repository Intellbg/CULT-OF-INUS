// PRUEBA DEL ANFITRIÓN: pantalla. Qué dice cada persona, a dónde mandarla y la mesa grande con sus platos.
import { room } from '../../shared/rooms/index.js';
import { STATIONS } from '../../shared/tasks.js';
import { roleOf } from '../../shared/features/roles.js';
import { CHAIRS, DESTINY, crowds, guest, noRoom, ruledOut } from '../../shared/features/temple.js';

const NEED = { kitchen: '🍲', workshop: '🎁', garden: '🌱' };
const HINT = { kitchen: 'Comer', workshop: 'Llevarse algo', town: 'Que le convenzan', garden: 'Ayudar' };
const at = STATIONS.findIndex((st) => st.type === 'table'), TABLE = STATIONS[at];
let plates = [], shown = '';

export default {
  npc(n) {
    const t = n.mod?.temple;
    if (!t) return '';
    if (t.st === 'oops') return `<div class="bub"><small>${t.say}</small></div>`;
    if (['leave', 'join', 'come'].includes(t.st)) return t.say ? `<span style="font-size:22px">${t.say}</span>` : '';
    if (t.st === 'go') return '';
    // la barra solo sale cuando empieza a correr prisa
    const left = t.t / t.max, bar = t.prog > 0 ? [t.prog, '#56D6A0'] : left < 0.5 ? [left, left < 0.25 ? '#EF5350' : '#FFC857'] : null;
    const icon = t.st === 'wait' ? '💬' : NEED[t.want];
    return `${icon ? `<div class="bub">${icon}</div>` : ''}${bar ? `<div class="bar"><b style="width:${Math.round(bar[0] * 100)}%;background:${bar[1]}"></b></div>` : ''}`;
  },

  menu(s, me) {
    const n = guest(me, s);
    if (!n) return null;
    const out = roleOf(me) === 'marketing' ? ruledOut(n) : '';
    return {
      title: `«${n.mod.temple.line}»`, text: `¿Adónde mandas a ${n.name}?`,
      options: DESTINY.map((id) => ({ id: `${n.id}-${id}`, icon: room(id).icon, name: room(id).name, text: HINT[id], off: noRoom(s, n, id) || (id === out ? 'Tu olfato dice que no' : '') })),
    };
  },

  // para saber desde cualquier zona dónde hace falta alguien
  hud(s) {
    if (s?.phase !== 'play' || s.part !== 'work') return '';
    const c = crowds(s), list = Object.keys(c).filter((id) => c[id]);
    return list.length ? `💬 Os esperan<br>${list.map((id) => `<small>${room(id).icon} ${room(id).name} <b class="r">${c[id]}</b></small>`).join(' · ')}` : '';
  },

  draw({ s, scene, M }) {
    const dishes = s.stations[at].mod?.dishes ?? [], key = dishes.map((d) => d.k).join();
    if (key === shown) return;
    shown = key; plates.forEach((g) => scene.remove(g));
    plates = dishes.map((d, i) => { const g = M.item(d.k); g.scale.setScalar(0.6); g.position.set(TABLE.x + (i % 4 - 1.5) * 1.2, 0.84, TABLE.z + (i < 4 ? -0.28 : 0.28)); scene.add(g); return g; });
  },

  build(g, M) {
    // estatua al fondo, tres filas de alfombrillas para los fieles, pasillo y recibidor
    g.add(M.box(8, 0.04, 2.6, '#5b3f8f', 0, 0.02, -5.6), M.box(1, 0.04, 9, '#b8433f', 0, 0.021, 2.6), M.box(8.6, 0.04, 3, '#56D6A0', 0, 0.02, 5));
    for (const x of [-4.1, -2.5, -0.9, 0.9, 2.5, 4.1]) for (const z of [-2.9, -1.55, -0.2]) g.add(M.box(1.2, 0.05, 0.9, '#b8433f', x, 0.03, z));
    for (const x of [-5.4, 5.4]) for (const z of [-6.4, -5.2]) g.add(M.cyl(0.12, 0.16, 0.7, '#fff7e0', x, 0.35, z), M.ball(0.1, '#FFA53D', x, 0.78, z, 1.4));
  },
};
export { CHAIRS };
