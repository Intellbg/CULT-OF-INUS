// La cocina: pantalla. Raciones a la vista junto a cada olla, luz en el suelo según cómo esté y aviso desde cualquier zona. Tarea C7.
import { ITEMS, PLANTS, STATIONS, isMeal } from '../../shared/tasks.js';
import { BAL } from '../../shared/balance.js';
import { CHAIRS } from '../../shared/features/temple.js';
import { isLocked } from '../../shared/features/zones.js';
import { LOOKS } from '../looks/index.js';

const POTS = STATIONS.map((st, i) => ({ st, i })).filter(({ st }) => st.type === 'pot');
/** Cómo está una olla: null = vacía */
const stateOf = (q) => (!q.item ? null : q.item === 'burnt' ? 'burnt' : !isMeal(q.item) ? 'cooking' : q.prog > 0.5 ? 'burning' : 'ready');
const LIGHTS = { cooking: '#FFC857', ready: '#56D6A0', burning: '#EF5350', burnt: '#2a2430' };
const looks = new Map(); // nº de estación -> { bowls, lights }

/** Iconos: ingredientes que cuecen y poderes de una sopa hecha */
const part = (k) => PLANTS[ITEMS[k]?.cutOf]?.icon ?? ITEMS[k]?.icon ?? '';
const powers = (k) => Object.keys(ITEMS[k]?.powers ?? {}).map((id) => PLANTS[id].power.icon).join('');

// los platos, del color de la sopa; con la olla grande hay más y van más juntos
const serve = (scene, M, st, k, size) => Array.from({ length: size }, (_, n) => {
  const b = M.item(k); b.scale.setScalar(0.42); b.position.set(st.x + (n - (size - 1) / 2) * Math.min(0.32, 1.28 / size), 0.8, st.z + 0.48); scene.add(b); return b;
});
function make(scene, M, st) {
  const lights = Object.entries(LIGHTS).map(([k, c]) => {
    const m = M.box(st.w, 0.04, 0.45, c, st.x, 0.03, st.z + 1, k === 'burnt' ? 0 : 0.6); m.castShadow = false; scene.add(m); return [k, m];
  });
  return { bowls: [], soup: null, lights };
}

export default {
  build(g, M) {
    if (LOOKS.kitchen) { LOOKS.kitchen.furnish(g, CHAIRS); return; }
    g.add(M.box(6.4, 0.04, 1.9, '#a8433a', -2.5, 0.02, 0.3), M.box(7, 0.04, 4.6, '#5b7a6a', 4.9, 0.02, 1.2)); // alfombra bajo la mesa
    for (const x of [-6.7, 0.4]) { // estantes con tarros en la pared del fondo
      g.add(M.box(2.4, 0.12, 0.5, '#8a5a35', x, 1.45, -4.1));
      ['#56D6A0', '#EF5350', '#FFC857', '#c99bff'].forEach((c, i) => g.add(M.cyl(0.18, 0.18, 0.36, c, x - 0.81 + i * 0.54, 1.68, -4.1), M.cyl(0.12, 0.12, 0.08, '#6b432c', x - 0.81 + i * 0.54, 1.9, -4.1)));
    }
    for (const [x, z] of CHAIRS) g.add(M.cyl(0.3, 0.26, 0.12, '#a8693f', x, 0.3, z), M.cyl(0.08, 0.1, 0.3, '#8a5a35', x, 0.12, z));
    // barriles: cortan el paso en rooms/kitchen.js. En la otra esquina va la nevera (storage.js)
    for (const x of [7.6, 8.4]) g.add(M.cyl(0.38, 0.38, 0.9, '#8a5a35', x, 0.45, 3.4), M.cyl(0.4, 0.4, 0.1, '#5b5470', x, 0.6, 3.4));
  },

  hud(s) {
    if (!s) return '';
    return POTS.filter(({ st }) => !isLocked(st, s)).map(({ i }) => {
      const q = s.stations[i];
      switch (stateOf(q)) {
        case 'cooking': return `🍳 ${part(q.item)} + ${q.mod?.second ? part(q.mod.second) : '<small>¿otro?</small>'}`;
        case 'ready': return `🍲 <span class="g">Olla lista</span> ×${q.n} ${powers(q.item)}`;
        case 'burning': return `🔥 <span class="r">¡Se quema!</span> ×${q.n}`;
        case 'burnt': return '💀 <span class="r">Olla quemada:</span> a la basura';
      }
      return '';
    }).filter(Boolean).join('<br>');
  },

  draw({ s, scene, M, t }) {
    for (const { st, i } of POTS) {
      if (!looks.has(i)) looks.set(i, make(scene, M, st));
      const look = looks.get(i), { lights } = look, q = s.stations[i], state = isLocked(st, s) ? null : stateOf(q);
      if (isMeal(q.item) && (look.soup !== q.item || q.n > look.bowls.length)) { look.bowls.forEach((b) => scene.remove(b)); look.bowls = serve(scene, M, st, q.item, Math.max(BAL.potServings, q.n)); look.soup = q.item; }
      look.bowls.forEach((b, n) => { b.visible = !!state && isMeal(q.item) && n < q.n; });
      for (const [k, m] of lights) {
        m.visible = k === state;
        m.scale.x = state === 'cooking' ? Math.max(0.05, q.prog) : state === 'burning' ? 1 + Math.sin(t * 12) * 0.12 : 1;
      }
    }
  },
};
