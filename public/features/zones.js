// Zonas cerradas: pantalla. Valla de tablones y cartel con el precio; desaparecen al abrir. Tarea A4.
import { ZONES } from '../../shared/features/zones.js';
import { costOf } from '../../shared/religion.js';

const built = {}; // id -> valla ya creada

function fence(M, z) {
  const g = M.box(z.w, 0.12, z.d, '#4a3427', 0, 0.06, 0);
  for (let x = -z.w / 2 + 0.15; x < z.w / 2; x += 0.36) g.add(M.box(0.26, 1 + (Math.round(x * 10) % 3) * 0.08, 0.1, '#a8693f', x, 0.5, z.d / 2 - 0.05));
  g.add(M.box(z.w, 0.12, 0.14, '#7a4a2c', 0, 0.7, z.d / 2));
  g.position.set(z.x, 0.06, z.z);
  return g;
}

export default {
  draw({ s, scene, M, sign }) {
    const m = s.mod.zones;
    for (const [id, z] of Object.entries(ZONES)) {
      if (z.bought) continue;
      if (!built[id]) scene.add(built[id] = fence(M, z));
      const closed = !m?.open[id];
      built[id].visible = closed;
      if (!closed) continue;
      const prog = m?.prog[id] ?? 0, enough = s.money >= costOf(s, z.price);
      sign('zone-' + id, `<i>🔒 ${z.icon} <span class="${enough ? 'g' : 'r'}">${costOf(s, z.price)} $</span></i>${prog ? `<div class="bar"><b style="width:${Math.min(100, prog * 100)}%"></b></div>` : ''}`, z.x, 1.3, z.z + 0.5);
    }
  },
};
