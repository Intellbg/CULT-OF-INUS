// La zona de rezo: pantalla. Icono de quien reza y adornos; la charla está en talk.js. Tareas B6 y B10.
import { PRAY } from '../../shared/features/temple.js';

export default {
  npc(n) {
    const t = n.mod?.temple;
    if (!t || t.st === 'come') return '';
    if (t.st === 'leave') return `<div class="bub">${t.icon}</div>`;
    return `<div class="bub">${n.hungry ? '🍲' : '🙏'}</div><div class="bar"><b style="width:${Math.max(0, t.t / PRAY.time * 100)}%"></b></div>`;
  },

  // alfombrillas para rezar y velas a los lados de la estatua
  build(g, M) {
    // alfombras: pasillo, bancos a los lados, estatua y sitio de los recién llegados
    g.add(M.box(1.8, 0.04, 7, '#b8433f', 0, 0.02, 4), M.box(4.6, 0.04, 3.8, '#5b3f8f', 0, 0.02, -1.2), M.box(3.6, 0.04, 2.5, '#56D6A0', 4.5, 0.02, 1));
    for (const x of [-4, 4]) for (const z of [3.4, 5.2]) g.add(M.box(4.6, 0.04, 1.2, '#b8433f', x, 0.02, z));
    for (const x of [-2.4, 2.4]) for (const z of [-0.1, -2.3]) g.add(M.box(1.1, 0.04, 0.8, '#c99bff', x, 0.05, z));
    for (const x of [-4, 4]) for (const z of [-5.8, -4.9]) g.add(M.cyl(0.12, 0.16, 0.7, '#fff7e0', x, 0.35, z), M.ball(0.1, '#FFA53D', x, 0.78, z, 1.4));
  },
};
