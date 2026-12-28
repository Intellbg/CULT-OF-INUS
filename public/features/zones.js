// Puertas con llave: pantalla. Tablones y cartel con el precio; desaparecen al abrir. Tarea A4.
import { DOORS, GATES, isShut, zonePrice } from '../../shared/features/zones.js';

const planks = []; // tablones de cada puerta cerrada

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
      const d = DOORS[q.id], cost = zonePrice(s, q.id), prog = m?.prog[q.id] ?? 0;
      sign('gate-' + i, `<i>🔒 ${d.icon} <span class="${s.money >= cost ? 'g' : 'r'}">${cost} $</span></i>${prog ? `<div class="bar"><b style="width:${Math.min(100, prog * 100)}%"></b></div>` : ''}`, q.x, 1.5, q.z);
    });
  },
};
