// El pueblo: pantalla. Tiendas con sus carteles, ayuntamiento, casas con gente que pide comida y fuente. Tareas B7 y B11.
import { ITEMS } from '../../shared/tasks.js';
import { place, room } from '../../shared/rooms/index.js';
import { HOME, STALLS, priceOf } from '../../shared/features/town.js';

const HALL = place('town', -6.7, 0.9);
const goods = (s) => Object.keys(ITEMS).filter((k) => ITEMS[k].price).map((k) => `${ITEMS[k].icon} ${priceOf(k, s)}$`).join(' · ');

export default {
  npc(n) {
    const h = n.mod?.home;
    if (!h) return '';
    if (h.icon) return `<div class="bub">${h.icon}</div>`;
    return `<div class="bub">${n.hungry ? '🍲' : '💬'}</div><div class="bar"><b style="width:${Math.max(0, Math.round(h.t / HOME.wait * 100))}%"></b></div>`;
  },

  // se ve desde cualquier zona: si no, nadie sabría que hay que ir
  hud(s) {
    const n = s.phase === 'play' && s.part === 'work' ? s.npcs.filter((q) => q.mod?.home && q.hungry).length : 0;
    return n ? `🏪 ${n === 1 ? 'Alguien pide' : `${n} piden`} 🍲 en la Plaza` : '';
  },

  build(g, M) {
    // edificios: medidas iguales a las de `solids`, en shared/rooms/town.js
    const house = (x, z, w, h, d, wall, roof) => {
      g.add(M.box(w, h, d, wall, x, h / 2, z), M.box(w + 0.3, 0.3, d + 0.3, roof, x, h + 0.1, z), M.box(0.6, 1, 0.1, '#4a3427', x, 0.5, z + d / 2));
      if (w > 2) for (const s of [-1, 1]) g.add(M.box(0.5, 0.45, 0.1, '#FFE2A0', x + s * w * 0.3, h * 0.6, z + d / 2, 0.5));
      else g.add(M.box(0.5, 0.3, 0.1, '#FFE2A0', x, h - 0.25, z + d / 2, 0.5)); // casa estrecha: una ventana encima de la puerta
    };
    house(-6.7, 0.9, 3.8, 2.1, 2, '#e8dcc8', '#5f7fa8'); // ayuntamiento
    for (const x of [-8.2, -7.4, -6, -5.2]) g.add(M.cyl(0.11, 0.13, 1.9, '#ffffff', x, 0.95, 2));
    g.add(M.box(0.06, 1.2, 0.06, '#4a3427', -6.7, 2.8, 0.9), M.box(0.7, 0.4, 0.05, '#EF5350', -6.35, 3.2, 0.9));
    house(7.2, 0.9, 2.8, 1.7, 2, '#d79a5f', '#c23f3d'); // casas
    house(-2.8, 0.9, 1.2, 1.6, 2, '#a9c18c', '#8a5a3c');
    house(3.3, 0.9, 1.6, 1.7, 2, '#d9a0b0', '#6d4a7c');

    const stall = (id, color, things) => {
      const x = STALLS[id].x - room('town').x, { z, w, d } = STALLS[id];
      g.add(M.box(w - 0.1, 0.7, d - 0.1, color, x, 0.35, z), M.box(w, 0.16, d, '#FFF1D0', x, 0.7, z), M.box(w, 0.14, 0.7, color, x, 1.75, z - 0.2));
      for (const s of [-1, 1]) g.add(M.cyl(0.05, 0.05, 1, '#a8693f', x + s * (w / 2 - 0.15), 1.25, z - 0.4));
      things.forEach((k, i) => { const o = M.item(k); o.position.set(x + (i - (things.length - 1) / 2) * 0.7, 0.78, z + 0.2); g.add(o); });
    };
    stall('sell', '#3f8f6b', ['candle', 'amulet', 'robe']);
    stall('buy', '#d98236', ['seed_chili', 'seed_pumpkin', 'seed_mushroom']);

    // fuente en la plaza
    g.add(M.cyl(0.9, 0.9, 0.4, '#8f8aa3', 0, 0.2, 1.4), M.cyl(0.75, 0.75, 0.06, '#6fc3e8', 0, 0.4, 1.4, 0.2), M.cyl(0.14, 0.18, 0.9, '#8f8aa3', 0, 0.75, 1.4), M.ball(0.2, '#6fc3e8', 0, 1.25, 1.4, 0.2));
  },

  draw({ s, me, sign }) {
    const m = me.mod?.town;
    const stall = (id, text) => {
      const prog = me.busy && m?.at === id ? m.prog : 0;
      sign('stall-' + id, `<i>${text}</i>${prog > 0 ? `<div class="bar"><b style="width:${Math.round(prog * 100)}%"></b></div>` : ''}`, STALLS[id].x, 2.5, STALLS[id].z);
    };
    stall('sell', `💰 Compramos<br>${goods(s)}`);
    stall('buy', '🌱 Semillas');
    sign('town-hall', '<i>🏛️ Ayuntamiento</i>', HALL.x, 0, HALL.z + 1.9);
  },
};
