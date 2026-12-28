// El taller: pantalla. Banco de amuletos, telar de túnicas y sus carteles con lo que pagan. Lo que no se ha comprado es un hueco acordonado. Tareas A7 y C17.
import { ITEMS } from '../../shared/tasks.js';
import { room } from '../../shared/rooms/index.js';
import { BENCHES } from '../../shared/features/workshop.js';
import { UPGRADES, owns } from '../../shared/features/upgrades.js';
import { TABLE } from '../../shared/features/wild.js';
import { LOOKS } from '../looks/index.js';

const SPOTS = BENCHES; // cosa que se compra -> su sitio
const benches = {}, ropes = {}; // lo que se ve comprado y sin comprar

/** Hueco reservado: suelo marcado, cuatro postes y una cuerda */
function rope(M, { x, z, w, d }) {
  const look = LOOKS.workshop?.rope({ w, d });
  if (look) { look.position.set(x - room('workshop').x, 0, z); return look; }
  const g = M.box(w, 0.04, d, '#6b432c', x - room('workshop').x, 0.03, z), a = w / 2 - 0.08, b = d / 2 - 0.08;
  for (const i of [-1, 1]) {
    g.add(M.box(a * 2, 0.05, 0.05, '#EF5350', 0, 0.5, i * b), M.box(0.05, 0.05, b * 2, '#EF5350', i * a, 0.5, 0));
    for (const j of [-1, 1]) g.add(M.cyl(0.05, 0.07, 0.65, '#FFC857', i * a, 0.32, j * b));
  }
  return g;
}

export default {
  build(g, M) {
    // mesa de reliquias: medidas en `solids`, en shared/rooms/workshop.js
    const tx = TABLE.x - room('workshop').x, show = [M.item('idol'), M.item('crown')];
    g.add(M.box(TABLE.w - 0.1, 0.66, TABLE.d - 0.1, '#4a3a6e', tx, 0.33, TABLE.z), M.box(TABLE.w, 0.14, TABLE.d, '#8df2e2', tx, 0.7, TABLE.z)); show.forEach((o, i) => { o.position.set(tx + (i - 0.5) * 0.9, 0.77, TABLE.z); g.add(o); });
    for (const [id, o] of Object.entries(SPOTS)) g.add(ropes[id] = rope(M, o));
    const look = LOOKS.workshop;
    if (look) {
      for (const [id, o] of Object.entries(BENCHES)) {
        const b = benches[id] = look.bench(id, o), it = M.item(id); // de muestra, lo que se hace en él
        b.position.set(o.x - room('workshop').x, 0, o.z); it.position.set(id === 'amulet' ? 0.5 : 0, 0.78, id === 'amulet' ? 0 : 0.25); b.add(it); g.add(b);
      }
      look.furnish(g); return;
    }
    const bench = (id, side, top) => {
      const { x, z, w, d } = BENCHES[id], b = M.box(w - 0.1, 0.7, d - 0.1, side, x - room('workshop').x, 0.35, z);
      b.add(M.box(w, 0.16, d, top, 0, 0.35, 0)); g.add(b); benches[id] = b;
      return (o, dx, y, dz) => { o.position.set(dx, y, dz); b.add(o); };
    };
    const jewel = bench('amulet', '#5b7a6a', '#8fc7a8');
    jewel(M.item('amulet'), 0.5, 0.43, 0); jewel(M.box(0.5, 0.2, 0.4, '#4a3427', 0, 0, 0), -0.5, 0.53, 0); jewel(M.ball(0.1, '#FFC857', 0, 0, 0, 0.4), -0.5, 0.68, 0);
    const loom = bench('robe', '#6b4aa3', '#9254DE');
    for (const dx of [-0.8, 0.8]) loom(M.box(0.12, 1.2, 0.12, '#a8693f', 0, 0, 0), dx, 1, -0.3);
    loom(M.box(1.8, 0.12, 0.12, '#a8693f', 0, 0, 0), 0, 1.6, -0.3); loom(M.box(1.4, 0.95, 0.06, '#c99bff', 0, 0, 0), 0, 1.05, -0.3); loom(M.item('robe'), 0, 0.43, 0.25);
    // alfombra: solo adorno
    g.add(M.box(6, 0.04, 2.2, '#7a4fb0', 0, 0.02, 0.6));
  },

  draw({ s, sign }) {
    for (const [id, o] of Object.entries(SPOTS)) {
      const have = owns(s, id);
      ropes[id].visible = !have; if (benches[id]) benches[id].visible = have;
      if (!have) sign('buy-' + id, `<i>🔒 ${UPGRADES[id].icon} ${UPGRADES[id].name}<br>Se compra en la plaza</i>`, o.x, 1.4, o.z);
    }
    for (const [id, b] of Object.entries(BENCHES)) {
      if (!owns(s, id)) continue;
      const p = s.mod.workshop?.prog[id] ?? 0, { icon, name } = ITEMS[id];
      sign('bench-' + id, `<i>${icon} ${name[0].toUpperCase() + name.slice(1)}<br><small>🌱 Trae ${b.from}</small></i>${p > 0 ? `<div class="bar"><b style="width:${Math.round(p * 100)}%"></b></div>` : ''}`, b.x, id === 'robe' ? 2.9 : 1.6, b.z);
    }
  },
};
