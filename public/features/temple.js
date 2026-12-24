// La zona de rezo: pantalla. Icono de quien reza, lo que se le puede pedir cuando estás a su lado y adornos. Tarea B6.
import { PRAY, askable, isFull } from '../../shared/features/temple.js';

export default {
  npc(n) {
    const t = n.mod?.temple;
    if (!t || t.st === 'come') return '';
    if (t.st === 'leave') return `<div class="bub">${t.icon}</div>`;
    return `<div class="bub">🙏</div><div class="bar"><b style="width:${Math.max(0, t.t / PRAY.time * 100)}%"></b></div>`;
  },

  draw({ s, me, sign }) {
    const n = askable(me, s);
    if (!n) return;
    const join = isFull(s) ? '<span class="r">sin sitio</span>' : '🙋 que se una';
    sign('ask', `<div class="bub"><small><b>1</b> 💰 dinero · <b>2</b> ${join} · <b>3</b> 🥕 comida</small></div>`, n.x, 3.3, n.z);
  },

  // alfombrillas para rezar y velas a los lados de la estatua
  build(g, M) {
    for (const x of [-2.4, 2.4]) for (const z of [-0.7, -2.9]) g.add(M.box(1.1, 0.04, 0.8, '#c99bff', x, 0.05, z));
    for (const x of [-4, 4]) for (const z of [-5.8, -4.9]) g.add(M.cyl(0.12, 0.16, 0.7, '#fff7e0', x, 0.35, z), M.ball(0.1, '#FFA53D', x, 0.78, z, 1.4));
  },
};
