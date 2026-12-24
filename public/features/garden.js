// El huerto: pantalla. Almacén con los nabos a la vista, camino y adornos. Tarea C8.
import { STORE } from '../../shared/features/garden.js';
import { room } from '../../shared/rooms/index.js';

let turnips = null; // los 12 huecos del almacén

export default {
  build(g, M) {
    g.add(M.box(18, 0.04, 1.8, '#c9a26b', 0, 0.02, 0)); // camino entre las dos puertas
    // almacén abierto por delante: cajón, postes y tejado al fondo
    const x = STORE.x - room('garden').x, { z, w, d } = STORE;
    g.add(M.box(w, 0.55, d, '#8a5a35', x, 0.27, z), M.box(w - 0.25, 0.1, d - 0.25, '#4a3427', x, 0.54, z), M.box(w, 1.5, 0.15, '#a8693f', x, 0.95, z - d / 2 + 0.05));
    for (const side of [-1, 1]) g.add(M.box(0.16, 1.7, 0.16, '#6b432c', x + side * (w / 2 - 0.08), 0.85, z - d / 2 + 0.2));
    const roof = M.box(w + 0.4, 0.14, 0.9, '#c23f3d', x, 1.85, z - d / 2 + 0.2); roof.rotation.x = 0.35; g.add(roof);
    // matas y flores por los bordes, sin cortar el paso
    for (const [bx, bz, c] of [[-9.3, 5.9, '#FFC857'], [-6.2, 6, '#ff8d8a'], [0, 6, '#ffffff'], [6.4, 6, '#c99bff'], [9.3, 5.8, '#FFC857'], [-5.4, -6.2, '#ffffff'], [0, -6.1, '#ff8d8a']]) {
      g.add(M.ball(0.22, '#4f8f4a', bx, 0.1, bz), M.ball(0.17, '#5fa556', bx + 0.24, 0.08, bz + 0.08), M.ball(0.08, c, bx, 0.34, bz), M.ball(0.07, c, bx + 0.27, 0.26, bz + 0.1));
    }
  },

  draw({ s, scene, M, me, sign }) {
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
