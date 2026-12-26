// Zonas cerradas: pantalla. Valla de tablones y cartel con el precio; desaparecen al abrir. Tarea A4.
import { DOORS, GATES, ZONES, isShut, zonePrice } from '../../shared/features/zones.js';
import { costOf } from '../../shared/religion.js';
import { roomOf } from '../../shared/rooms/index.js';
import { LOOKS } from '../looks/index.js';

const planks = []; // tablones de cada puerta cerrada
const built = {}; // id -> valla ya creada

function fence(M, z) {
  const look = LOOKS[roomOf(z).id]?.fence?.(z);
  if (look) { look.position.set(z.x, 0.06, z.z); return look; }
  const g = M.box(z.w, 0.12, z.d, '#4a3427', 0, 0.06, 0);
  for (let x = -z.w / 2 + 0.15; x < z.w / 2; x += 0.36) g.add(M.box(0.26, 1 + (Math.round(x * 10) % 3) * 0.08, 0.1, '#a8693f', x, 0.5, z.d / 2 - 0.05));
  g.add(M.box(z.w, 0.12, 0.14, '#7a4a2c', 0, 0.7, z.d / 2));
  g.position.set(z.x, 0.06, z.z);
  return g;
}

export default {
  draw({ s, scene, M, sign }) {
    const m = s.mod.zones;
    GATES.forEach((q, i) => {
      if (!planks[i]) {
        const g = planks[i] = M.box(q.w, 0.06, q.d, '#4a3427', q.x, 0.05, q.z), side = q.d > q.w; // dos tablones cruzados
        for (const a of [-0.35, 0.35]) { const b = M.box(side ? 0.14 : 2.5, 0.28, side ? 2.5 : 0.14, '#a8693f', 0, 0.75, 0); b.rotation[side ? 'x' : 'z'] = a; g.add(b); }
        scene.add(g);
      }
      const closed = planks[i].visible = isShut(q.id, s);
      if (!closed) return;
      const d = DOORS[q.id], cost = costOf(s, d.price), prog = m?.prog[q.id] ?? 0;
      sign('gate-' + i, `<i>🔒 ${d.icon} <span class="${s.money >= cost ? 'g' : 'r'}">${cost} $</span></i>${prog ? `<div class="bar"><b style="width:${Math.min(100, prog * 100)}%"></b></div>` : ''}`, q.x, 1.5, q.z);
    });
    for (const [id, z] of Object.entries(ZONES)) {
      if (z.bought) continue;
      if (!built[id]) scene.add(built[id] = fence(M, z));
      const closed = !m?.open[id];
      built[id].visible = closed;
      if (!closed) continue;
      const prog = m?.prog[id] ?? 0, enough = s.money >= zonePrice(s, id);
      sign('zone-' + id, `<i>🔒 ${z.icon} <span class="${enough ? 'g' : 'r'}">${zonePrice(s, id)} $</span></i>${prog ? `<div class="bar"><b style="width:${Math.min(100, prog * 100)}%"></b></div>` : ''}`, z.x, 1.3, z.z + 0.5);
    }
  },
};
