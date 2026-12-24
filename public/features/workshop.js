// El taller: pantalla. Banco de amuletos, telar de túnicas y sus carteles con lo que pagan. Tarea A7.
import { ITEMS } from '../../shared/tasks.js';
import { room } from '../../shared/rooms/index.js';
import { BENCHES } from '../../shared/features/workshop.js';

export default {
  build(g, M) {
    const bench = (id, side, top) => {
      const { x, z, w, d } = BENCHES[id], b = M.box(w - 0.1, 0.7, d - 0.1, side, x - room('workshop').x, 0.35, z);
      b.add(M.box(w, 0.16, d, top, 0, 0.35, 0)); g.add(b);
      return (o, dx, y, dz) => { o.position.set(dx, y, dz); b.add(o); };
    };
    const jewel = bench('amulet', '#5b7a6a', '#8fc7a8');
    jewel(M.item('amulet'), 0.5, 0.43, 0); jewel(M.box(0.5, 0.2, 0.4, '#4a3427', 0, 0, 0), -0.5, 0.53, 0); jewel(M.ball(0.1, '#FFC857', 0, 0, 0, 0.4), -0.5, 0.68, 0);
    const loom = bench('robe', '#6b4aa3', '#9254DE');
    for (const dx of [-0.8, 0.8]) loom(M.box(0.12, 1.2, 0.12, '#a8693f', 0, 0, 0), dx, 1, -0.3);
    loom(M.box(1.8, 0.12, 0.12, '#a8693f', 0, 0, 0), 0, 1.6, -0.3); loom(M.box(1.4, 0.95, 0.06, '#c99bff', 0, 0, 0), 0, 1.05, -0.3); loom(M.item('robe'), 0, 0.43, 0.25);
    // alfombra y cajas: solo adorno
    g.add(M.box(8, 0.04, 3.4, '#7a4fb0', 0, 0.02, 3.4), M.box(0.9, 0.9, 0.9, '#a8693f', -9, 0.45, -5.6), M.box(0.7, 0.7, 0.7, '#d79a5f', -8, 0.35, -5.8));
  },

  draw({ s, sign }) {
    for (const [id, b] of Object.entries(BENCHES)) {
      const p = s.mod.workshop?.prog[id] ?? 0, { icon, name, price } = ITEMS[id];
      sign('bench-' + id, `<i>${icon} ${name[0].toUpperCase() + name.slice(1)} <span class="g">${price}$</span></i>${p > 0 ? `<div class="bar"><b style="width:${Math.round(p * 100)}%"></b></div>` : ''}`, b.x, id === 'robe' ? 2.9 : 1.6, b.z);
    }
  },
};
