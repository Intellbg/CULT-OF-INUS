// Periódico final: apunta lo que pasa en la partida y escribe la portada. Archivo de A.
import { STEP } from '../balance.js';
import { EVENTS } from './events.js';
import { say } from '../religion.js';

// premios: de qué dato salen y cuánto de ese dato es «mucho». Cada jugador se lleva el que más merece, sin repetir
export const AWARDS = {
  throw: { much: 8, icon: '🏐', name: 'Medalla olímpica de lanzamiento de nabo', of: (n) => `${n} objetos por los aires` },
  eat: { much: 3, icon: '🥣', name: 'Crítico gastronómico del año', of: (n) => `se comió ${n} ${n === 1 ? 'sopa que era' : 'sopas que eran'} para los pobres` },
  emote: { much: 8, icon: '💃', name: 'Premio a la expresión corporal', of: (n) => `${n} gestos sin venir a cuento` },
  bump: { much: 4, icon: '💥', name: 'Peatón más atropellado', of: (n) => `arrollado ${n} ${n === 1 ? 'vez' : 'veces'}` },
  idle: { much: 90, icon: '🛋️', name: 'Estatua honorífica', of: (n) => `${n} segundos sin mover un dedo` },
  walk: { much: 1500, icon: '👟', name: 'Maratón de la fe', of: (n) => `${n} metros para acabar en el mismo sitio` },
  work: { much: 220, icon: '🧽', name: 'Empleado del mes (sin sueldo)', of: (n) => `${n} segundos trabajando de verdad` },
  faith: { much: 110, icon: '😇', name: 'Santidad de imitación', of: (n) => `${n} de fe fabricada a mano` },
};
const add = (g, p, k, n = 1) => { const q = g.mod.news?.by[p?.id]; if (q) q[k] = (q[k] ?? 0) + n; };

export default {
  // mod.news: { by: { jugador: { throw, eat... } }, n: { burnt, leave, right, wrong } }
  start(g) { g.mod.news = { by: Object.fromEntries(g.players.map((p) => [p.id, {}])), n: {} }; },
  player(p, g) { if (g.live && g.mod.news) g.mod.news.by[p.id] ??= {}; },
  act(p, a, g) { if (a === 'emote' || (a === 'throw' && p.held)) add(g, p, a); },
  event(e, g) {
    const n = g.mod.news?.n;
    if (!n || !g.live) return;
    if (['burnt', 'leave', 'bump'].includes(e.k)) n[e.k] = (n[e.k] ?? 0) + 1;
    if (e.k === 'bump') add(g, g.players.find((p) => Math.hypot(p.x - e.x, p.z - e.z) < 0.02), 'bump');
    if (e.k === 'ate') add(g, g.players.find((p) => p.id === e.id), 'eat');
    if (e.k === 'inspector') n[e.how] = (n[e.how] ?? 0) + 1;
    if (e.k === 'miracle') n[`miracle-${e.how}`] = (n[`miracle-${e.how}`] ?? 0) + 1;
    if (e.k === 'answer') { const k = e.good ? 'right' : 'wrong'; n[k] = (n[k] ?? 0) + 1; }
  },
  tick(g) {
    for (const p of g.players) {
      const v = Math.hypot(p.vx, p.vz);
      add(g, p, 'walk', v * STEP);
      if (p.busy) add(g, p, 'work', STEP); else if (v < 0.2) add(g, p, 'idle', STEP);
    }
  },
};

/** La portada: { title, lead, news: [textos], prizes: [{ p, icon, name, text }] }. Los nombres van sin limpiar: en pantalla, con esc() */
export function front(s) {
  const n = s.mod.news?.n ?? {}, st = s.stats, win = s.phase === 'win', many = (v, one, more) => (v === 1 ? one : more.replace('#', v));
  const news = [
    [n.wrong ?? 0, 5, many(n.wrong, 'Un fiel pregunta por lo que le prometieron y nadie se acuerda', '# fieles preguntan por lo que les prometieron y nadie se acuerda')],
    [st.lost, 4, many(st.lost, 'Un fiel huye del culto: «Me prometieron merienda»', '# fieles huyen del culto: «Nos prometieron merienda»')],
    [n.burnt ?? 0, 4, many(n.burnt, 'Los bomberos ya saludan al cocinero por su nombre', 'Queman # ollas y lo llaman incienso')],
    [st.converts, 1, many(st.converts, 'Solo una persona pica: su madre está preocupada', '# personas se unen tras una charla de diez segundos')],
    [n.right ?? 0, 2, many(n.right, 'Cumplen una promesa por primera vez en la historia', 'Recuerdan # promesas: expertos investigan cómo')],
    [n['miracle-great'] ?? 0, 5, 'Milagro confirmado: tres testigos y un secador'],
    [n['miracle-bad'] ?? 0, 5, 'Se ve la cuerda en pleno milagro: el público pide que le devuelvan la fe'],
    [n.soup ?? 0, 4, 'Un inspector sale del templo con la boca llena y el informe vacío'],
    [n.ignored ?? 0, 4, 'Inspector ignorado: «Estuve 40 segundos mirando una pared»'],
    [n.dirty ?? 0, 4, 'Sanidad visita el templo y sale con las botas pegadas al suelo'],
    [st.meals, 0.3, many(st.meals, 'Reparten un plato de sopa y convocan rueda de prensa', '# platos de sopa gratis: la hostelería tiembla')],
    [st.rituals, 1.2, many(st.rituals, 'Los vecinos se quejan de una gallina humana al atardecer', '# rituales con gallinas humanas: los vecinos piden cortinas')],
    ...(s.mod.events?.seen ?? []).map((k, i) => [1, 2.5 - i * 0.2, EVENTS[k].paper]),
  ].filter(([v]) => v > 0).sort((a, b) => b[0] * b[1] - a[0] * a[1]).slice(0, 3).map((q) => q[2]);
  // reparto: de más a menos merecido, un premio por persona
  const data = (p, k) => (k === 'faith' ? s.mod.score?.[p.id]?.total ?? 0 : s.mod.news?.by[p.id]?.[k] ?? 0);
  const all = s.players.flatMap((p) => Object.entries(AWARDS).map(([k, a]) => ({ p, k, v: Math.round(data(p, k)), s: data(p, k) / a.much }))).sort((a, b) => b.s - a.s);
  const prizes = [];
  for (const q of all) if (q.v > 0 && !prizes.some((r) => r.p === q.p || r.k === q.k)) prizes.push(q);
  return {
    title: say(win ? '¡{Dios} EXISTE!' : '¡ERA TODO MENTIRA!', s),
    lead: say(win ? '«Nosotros ya lo sabíamos», mienten los fundadores de {nombre}' : '{nombre} cierra y deja a deber tres nabos', s),
    news, prizes: prizes.map(({ p, k, v }) => ({ p, icon: AWARDS[k].icon, name: AWARDS[k].name, text: AWARDS[k].of(v) })),
  };
}
