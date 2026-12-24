// El huerto: pantalla. Lo que crece en cada parcela, almacén con los nabos a la vista, camino y adornos. Tareas C8 y C12.
import { PLANTS, STATIONS, plantOf } from '../../shared/tasks.js';
import { isLocked } from '../../shared/features/zones.js';
import { STORE } from '../../shared/features/garden.js';
import { room } from '../../shared/rooms/index.js';

let turnips = null; // los 12 huecos del almacén
const PLOTS = STATIONS.map((st, i) => ({ st, i, key: '', g: null })).filter(({ st }) => st.type === 'garden');

/** Una parcela: planta en su tamaño de ahora, que brilla al estar lista, y cartel */
function plot(o, { s, scene, M, t, sign }) {
  const { st, i } = o, q = s.stations[i], id = isLocked(st, s) ? '' : plantOf(q), p = PLANTS[id];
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
    // almacén abierto por delante: cajón, postes y tejado al fondo
    const x = STORE.x - room('garden').x, { z, w, d } = STORE;
    g.add(M.box(w, 0.55, d, '#8a5a35', x, 0.27, z), M.box(w - 0.25, 0.1, d - 0.25, '#4a3427', x, 0.54, z), M.box(w, 1.5, 0.15, '#a8693f', x, 0.95, z - d / 2 + 0.05));
    for (const side of [-1, 1]) g.add(M.box(0.16, 1.7, 0.16, '#6b432c', x + side * (w / 2 - 0.08), 0.85, z - d / 2 + 0.2));
    const roof = M.box(w + 0.4, 0.14, 0.9, '#c23f3d', x, 1.85, z - d / 2 + 0.2); roof.rotation.x = 0.35; g.add(roof);
    // matas y flores por los bordes, sin cortar el paso
    for (const [bx, bz, c] of [[-6, 3.6, '#FFC857'], [-3.2, 3.6, '#ff8d8a'], [0, 3.6, '#ffffff'], [4.4, 3.6, '#c99bff'], [5.9, 3.4, '#FFC857'], [5.9, 0.4, '#ff8d8a']]) {
      g.add(M.ball(0.22, '#4f8f4a', bx, 0.1, bz), M.ball(0.17, '#5fa556', bx + 0.24, 0.08, bz + 0.08), M.ball(0.08, c, bx, 0.34, bz), M.ball(0.07, c, bx + 0.27, 0.26, bz + 0.1));
    }
  },

  draw(api) {
    const { s, scene, M, me, sign } = api;
    for (const o of PLOTS) plot(o, api);
    const stock = s.mod.garden?.stock ?? 0;
    turnips ??= Array.from({ length: STORE.max }, (_, i) => {
      const n = M.item('turnip'); n.scale.setScalar(0.75);
      n.position.set(STORE.x + ((i % 6) - 2.5) * 0.39, 0.58, STORE.z + (i < 6 ? -0.2 : 0.35)); scene.add(n); return n;
    });
    turnips.forEach((n, i) => { n.visible = i < stock; });
    const prog = me.mod?.garden?.prog ?? 0;
    sign('store', `<i>🥕 Almacén ${stock}/${STORE.max}${stock >= STORE.max ? ' <span class="r">lleno</span>' : ''}</i>${prog ? `<div class="bar"><b style="width:${Math.min(100, prog * 100)}%"></b></div>` : ''}`, STORE.x, 0, STORE.z + 1.1);
  },
};
