// El huerto: pantalla. Lo que crece en cada parcela, camino y adornos. La caja está en storage.js. Tareas C8 y C12.
import { PLANTS, STATIONS, plantOf } from '../../shared/tasks.js';
import { isLocked } from '../../shared/features/zones.js';
import { isBroken } from '../../shared/features/repair.js';

const PLOTS = STATIONS.map((st, i) => ({ st, i, key: '', g: null })).filter(({ st }) => st.type === 'garden');

/** Una parcela: planta en su tamaño de ahora, que brilla al estar lista, y cartel */
function plot(o, { s, scene, M, t, sign }) {
  const { st, i } = o, q = s.stations[i], id = isLocked(st, s) || isBroken(q) ? '' : plantOf(q), p = PLANTS[id];
  const done = p ? Math.max(0, Math.min(1, 1 - q.grow / (q.mod?.time ?? p.grow))) : 0, stage = done >= 1 ? 2 : done >= 0.5 ? 1 : 0, key = p ? id + stage : '';
  if (o.key !== key) {
    if (o.g) scene.remove(o.g);
    o.key = key; o.g = p ? M.crop(id, stage) : null;
    if (o.g) {
      o.g.position.set(st.x, 0, st.z); scene.add(o.g);
      if (stage === 2) for (const x of [-1, 1]) for (const z of [-1, 1]) o.g.add(M.ball(0.07, '#FFE680', x * 0.68, 0.62, z * 0.68, 1.5));
    }
  }
  if (o.g && stage === 2) o.g.position.y = Math.abs(Math.sin(t * 3 + i)) * 0.07;
  if (id === '') return; // zona cerrada
  sign('plot' + i, !p ? '<i>Vacía: planta una semilla 🌰</i>' : stage === 2 ? `<i>✨ ${p.icon}</i>` : `<i>${p.icon}</i><div class="bar"><b style="width:${Math.round(done * 100)}%"></b></div>`, st.x, 0, st.z + st.d / 2 + 0.3);
}

export default {
  build(g, M) {
    g.add(M.box(1.8, 0.04, 4.2, '#c9a26b', -3, 0.02, -1.9), M.box(6.8, 0.04, 1.6, '#c9a26b', -0.5, 0.021, -0.5), M.box(1.8, 0.04, 4.4, '#c9a26b', 2, 0.02, 1.8)); // camino entre las dos puertas
    // matas y flores por los bordes, sin cortar el paso
    for (const [bx, bz, c] of [[-6, 3.6, '#FFC857'], [-3.2, 3.6, '#ff8d8a'], [0, 3.6, '#ffffff'], [4.4, 3.6, '#c99bff'], [5.9, 3.4, '#FFC857'], [5.9, 0.4, '#ff8d8a']]) {
      g.add(M.ball(0.22, '#4f8f4a', bx, 0.1, bz), M.ball(0.17, '#5fa556', bx + 0.24, 0.08, bz + 0.08), M.ball(0.08, c, bx, 0.34, bz), M.ball(0.07, c, bx + 0.27, 0.26, bz + 0.1));
    }
  },

  draw(api) { for (const o of PLOTS) plot(o, api); },
};
