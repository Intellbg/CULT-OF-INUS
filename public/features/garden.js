// El huerto: pantalla. Lo que crece en cada parcela, agua, pozo, camino y adornos. La caja está en storage.js. Tareas C8, C12 y B18.
import { PLANTS, STATIONS, plantOf } from '../../shared/tasks.js';
import { isLocked } from '../../shared/features/zones.js';
import { isBroken } from '../../shared/features/repair.js';
import { WELL, isDry, loadsOf } from '../../shared/features/garden.js';
import { room } from '../../shared/rooms/index.js';
import { LOOKS } from '../looks/index.js';

const PLOTS = STATIONS.map((st, i) => ({ st, i, key: '', g: null, soil: null, wet: null, drops: null, from: -9 })).filter(({ st }) => st.type === 'garden');

const crack = (M, w, x, z, a) => { const c = M.box(w, 0.03, 0.05, '#7d5a35', x, 0.075, z); c.rotation.y = a; return c; };
/** La tierra: clara y agrietada si está seca, oscura si está regada. Al regarla salpica */
function soil(o, { s, scene, M, t }) {
  const { st, i } = o, q = s.stations[i], wet = isLocked(st, s) || isBroken(q) ? null : !isDry(q);
  if (o.wet !== wet) {
    if (o.soil) scene.remove(o.soil);
    if (o.wet === false && wet && q.mod?.wet) o.from = t;
    o.wet = wet; o.soil = null;
    if (wet !== null) {
      o.soil = M.box(st.w - 0.24, 0.1, st.d - 0.24, wet ? '#3b2318' : '#c29a66', 0, 0, 0);
      if (!wet) o.soil.add(crack(M, 0.8, -0.2, -0.1, 0.5), crack(M, 0.6, 0.35, 0.3, -0.7), crack(M, 0.5, 0.3, -0.42, 0.2), crack(M, 0.45, -0.42, 0.42, -0.3));
      o.soil.position.set(st.x, 0.43, st.z); scene.add(o.soil);
    }
  }
  const k = (t - o.from) / 0.7;
  if (k < 1 && !o.drops) { o.drops = Array.from({ length: 10 }, () => M.ball(0.07, '#6fc3e8', 0, 0, 0, 0.4)); o.drops.forEach((d) => scene.add(d)); }
  if (k >= 1 && o.drops) { o.drops.forEach((d) => scene.remove(d)); o.drops = null; }
  o.drops?.forEach((d, n) => { const a = n * 2.4, far = 0.2 + k * (0.5 + n % 3 * 0.2); d.position.set(st.x + Math.sin(a) * far, 0.6 + Math.sin(k * Math.PI) * 0.8, st.z + Math.cos(a) * far); });
}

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
  if (o.g) o.g.scale.y = isDry(q) ? 0.6 : 1; // sin agua, mustia
  if (id === '') return; // zona cerrada
  sign('plot' + i, !p ? '<i>Vacía: planta una semilla 🌰</i>' : stage === 2 ? `<i>✨ ${p.icon}</i>` : isDry(q) ? `<div class="bub"><small>${p.icon} Seca: riégala 💧</small></div>` : `<i>${p.icon}</i><div class="bar"><b style="width:${Math.round(done * 100)}%"></b></div>`, st.x, 0, st.z + st.d / 2 + 0.3);
}

export default {
  hud(s, me) {
    if (me?.held !== 'can') return '';
    const n = loadsOf(me);
    return n ? `🪣 Regadera: ${'💧'.repeat(n)}<br><small>Espacio junto a una parcela seca</small>` : '🪣 Regadera vacía<br><small>Llénala en el pozo del huerto</small>';
  },

  build(g, M) {
    // pozo: medidas iguales a las de `solids`, en shared/rooms/garden.js
    const x = WELL.x - room('garden').x, { z } = WELL;
    if (LOOKS.garden) { LOOKS.garden.furnish(g, { ...WELL, x }); return; }
    g.add(M.cyl(0.62, 0.65, 0.7, '#8f8aa3', x, 0.35, z), M.cyl(0.5, 0.5, 0.06, '#6fc3e8', x, 0.7, z, 0.2));
    for (const k of [-1, 1]) g.add(M.cyl(0.06, 0.06, 1.2, '#a8693f', x + k * 0.55, 1.2, z));
    const beam = M.cyl(0.05, 0.05, 1.1, '#6b432c', x, 1.45, z); beam.rotation.z = Math.PI / 2;
    g.add(beam, M.cyl(0.015, 0.015, 0.4, '#FFF1D0', x, 1.25, z), M.cyl(0.14, 0.11, 0.2, '#4fa3d1', x, 0.98, z));
    for (const k of [-1, 1]) { const roof = M.box(1.6, 0.08, 0.6, '#c23f3d', x, 1.95, z + k * 0.24); roof.rotation.x = k * 0.6; g.add(roof); }
    g.add(M.box(1.8, 0.04, 4.2, '#c9a26b', -3, 0.02, -1.9), M.box(6.8, 0.04, 1.6, '#c9a26b', -0.5, 0.021, -0.5), M.box(1.8, 0.04, 4.4, '#c9a26b', 2, 0.02, 1.8)); // camino entre las dos puertas
    // matas y flores por los bordes, sin cortar el paso
    for (const [bx, bz, c] of [[-6, 3.6, '#FFC857'], [-3.2, 3.6, '#ff8d8a'], [0, 3.6, '#ffffff'], [4.4, 3.6, '#c99bff'], [5.9, 3.4, '#FFC857'], [5.9, 0.4, '#ff8d8a']]) {
      g.add(M.ball(0.22, '#4f8f4a', bx, 0.1, bz), M.ball(0.17, '#5fa556', bx + 0.24, 0.08, bz + 0.08), M.ball(0.08, c, bx, 0.34, bz), M.ball(0.07, c, bx + 0.27, 0.26, bz + 0.1));
    }
  },

  draw(api) {
    for (const o of PLOTS) { soil(o, api); plot(o, api); }
    const { me, sign } = api, m = me.mod?.garden, on = me.busy && m?.at === 'well' && m.prog > 0;
    sign('well', `<i>💧 Pozo</i>${on ? `<div class="bar"><b style="width:${Math.round(m.prog * 100)}%"></b></div>` : ''}`, WELL.x, 2.5, WELL.z);
  },
};
