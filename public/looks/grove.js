// Huerto de Bruma: el aspecto del huerto. Césped a cuadros, camino de losas crema, muros de piedra y madera.
import * as THREE from 'three';
import { arched, dice, lantern, pile, plant, shine, sides, steps } from './kit.js';

const GRASS = [['#7fae5c', '#86b562', '#78a656'], ['#97c270', '#9ec977', '#90bb6a']], PATH = ['#c9ab78', '#bf9f6c', '#d0b483'], CREAM = '#e0c896', CREAM2 = '#c7a873';
const STONE = ['#a98a68', '#b49472', '#9f805f'], SAGE = ['#7f9d86', '#88a68f', '#769480'], WOOD = '#8a5532', WOOD2 = '#a86b3f', DARK = '#5f3a26', SOIL = '#4a2d1f', ROCK = ['#7d8fa0', '#8b9dad', '#708293'];

/** Mata redonda con flores */
function bush(p, x, z, k, color) {
  for (const [dx, y, dz, r, c] of [[0, 0.13, 0, 0.27, '#4b8443'], [0.27, 0.1, 0.07, 0.2, '#5f9a4a'], [-0.23, 0.09, 0.08, 0.18, '#5f9a4a'], [0.05, 0.25, 0.05, 0.18, '#77b356']]) p.ball(r * k, c, [x + dx * k, y * k, z + dz * k]);
  for (const [dx, y, dz] of [[-0.2, 0.25, 0.14], [0.06, 0.42, 0.1], [0.32, 0.27, 0.15], [0.1, 0.22, 0.25]]) p.ball(0.055 * k, color, [x + dx * k, y * k, z + dz * k]);
}

export const grove = {
  shell(g, r, door) {
    const onPath = (x, z) => (x > -4.1 && x < -1.9 && z < 0.5) || (x > -4.1 && x < 3.1 && z > -1.5 && z < 0.5) || (x > 0.9 && x < 3.1 && z > 0); // el de furnish
    const [W, D] = r.size, { hx, hz } = r, rnd = dice(53), pick = (l) => l[Math.floor(rnd() * l.length)], p = pile(), glass = pile(), fire = pile();
    p.box(W + 2.5, 1, D + 2.3, '#4a3a5c', [0, -0.66, 0], undefined, 0.3);
    p.box(W, 0.06, D, '#6a9550', [0, -0.07, 0], undefined, 0.1);
    for (let i = 0; i < W * D; i++) { const x = i % W, z = Math.floor(i / W); p.box(0.99, 0.1, 0.99, pick(GRASS[(x + z) % 2]), [x + 0.5 - hx, -0.05, z + 0.5 - hz], undefined, 0.15); }
    // hierbas sueltas, solo de adorno
    for (let i = 0; i < 26; i++) { const x = (rnd() - 0.5) * (W - 1), z = (rnd() - 0.5) * (D - 1); if (onPath(x, z)) continue; for (const k of [-1, 0, 1]) p.cyl(0.004, 0.025, 0.13, '#5f9a4a', [x + k * 0.05, 0.05, z], 5, [0, 0, -k * 0.4]); }
    const TALL = { back: 1.15, front: 0.34 };
    sides(r, door, (from, to, { side, flat, at }) => { // piedra tostada con remate crema
      const len = to - from, tall = TALL[side] ?? 0.85; if (len < 0.2) return;
      const n = Math.max(1, Math.round(len / 1.05)), step = len / n;
      for (let i = 0; i < n; i++) { const [x, z] = at(from + step * (i + 0.5), 0.5); p.box(flat ? step - 0.03 : 0.86, tall, flat ? 0.86 : step - 0.03, pick(flat ? STONE : SAGE), [x, tall / 2 - 0.1, z], undefined, 0.14); }
      const m = Math.max(1, Math.round(len / 1.7)), wide = len / m;
      for (let i = 0; i < m; i++) { const [x, z] = at(from + wide * (i + 0.5), 0.5); p.box(flat ? wide - 0.03 : 1, 0.24, flat ? 1 : wide - 0.03, i % 2 ? '#d8bd88' : CREAM, [x, tall - 0.02, z], undefined, 0.45); }
      const [x, z] = at((from + to) / 2, 0.06); p.box(flat ? len : 0.12, 0.16, flat ? 0.12 : len, '#7d5f45', [x, 0.05, z], undefined, 0.3);
    }, (u, { side, flat, at }) => {
      const [x, z] = at(u, 0.45), h = side === 'front' ? 0.6 : 1.4;
      p.box(flat ? 0.38 : 0.95, h, flat ? 0.95 : 0.38, CREAM, [x, h / 2 - 0.1, z]); p.box(flat ? 0.48 : 1.05, 0.16, flat ? 1.05 : 0.48, CREAM2, [x, h - 0.12, z]);
    });
    steps(p, r, door, '#cdb07c', '#a88a5a');
    for (const d of r.doors) if (d.side === 'front') for (const [q, c, y] of [[0.5, '#f0d9a8', 0.062], [0.38, '#c4523a', 0.07], [0.16, '#f0d9a8', 0.078]]) p.box(q, 0.02, q, c, [d.x, y, d.z + 0.1], [0, Math.PI / 4, 0], 0.1);
    for (const s of [-1, 1]) {
      p.turned([[0.95, -0.1], [0.92, 0.6], [0.92, 1.25], [1.02, 1.35], [0.98, 1.5], [0, 1.52]], CREAM, [s * (hx + 0.35), 0, -hz - 0.35]);
      p.turned([[0.85, -0.1], [0.82, 0.3], [0.9, 0.4], [0.84, 0.52], [0, 0.54]], CREAM, [s * (hx + 0.35), 0, hz + 0.35]);
      lantern(p, fire, s * (hx + 0.42), -hz + 1.25);
      plant(p, s * (hx - 0.1), 1.45, -hz - 0.35, 1.25, rnd);
    }
    plant(p, -5, 1.2, -hz - 0.35, 0.9, rnd); plant(p, 2.9, 1.2, -hz - 0.35, 1, rnd);
    for (const x of [-0.95, 0.4, 1.75]) arched(p, glass, x, -hz, 0.95);
    g.add(p.mesh(), glass.mesh(shine('#2fc9b8', 0.4), false), fire.mesh(shine('#ff9a2e', 0.9), false));
  },

  /** Pozo, camino entre las dos puertas y matas: en los mismos sitios que siempre. `well`: { x, z } dentro de la zona */
  furnish(g, { x, z }) {
    const p = pile(), water = pile(), rnd = dice(19), pick = (l) => l[Math.floor(rnd() * l.length)];
    const pave = (x0, x1, z0, z1) => { // losas de camino, de más o menos un metro
      const nx = Math.round((x1 - x0) / 0.95), nz = Math.max(1, Math.round((z1 - z0) / 0.85)), w = (x1 - x0) / nx, d = (z1 - z0) / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) p.box(w - 0.03, 0.05, d - 0.03, pick(PATH), [x0 + w * (i + 0.5), 0.022, z0 + d * (j + 0.5)], undefined, 0.3);
      p.box(x1 - x0 + 0.1, 0.03, z1 - z0 + 0.1, '#987a4e', [(x0 + x1) / 2, 0.008, (z0 + z1) / 2]);
    };
    pave(-3.9, -2.1, -4, -1.3); pave(-3.9, 2.9, -1.3, 0.3); pave(1.1, 2.9, 0.3, 4);

    for (const row of [0, 1, 2]) for (let i = 0; i < 12; i++) { const a = (i + row / 2) / 12 * Math.PI * 2; p.box(0.32, 0.23, 0.2, pick(ROCK), [x + Math.sin(a) * 0.55, 0.12 + row * 0.23, z + Math.cos(a) * 0.55], [0, a, 0], 0.3); }
    p.cyl(0.5, 0.5, 0.6, '#3a4656', [x, 0.3, z], 20); water.cyl(0.47, 0.47, 0.06, '#4fd0e0', [x, 0.62, z], 24); water.add(new THREE.TorusGeometry(0.24, 0.015, 5, 24), '#b8f4f6', [x, 0.655, z], [Math.PI / 2, 0, 0]);
    for (const k of [-1, 1]) p.box(0.12, 1.25, 0.12, DARK, [x + k * 0.57, 1.25, z]);
    p.cyl(0.05, 0.05, 1.1, WOOD, [x, 1.45, z], 10, [0, 0, Math.PI / 2]); p.cyl(0.015, 0.015, 0.4, CREAM, [x, 1.25, z]); p.cyl(0.14, 0.11, 0.2, WOOD2, [x, 0.98, z], 14); p.cyl(0.145, 0.14, 0.04, '#454155', [x, 1.05, z], 14);
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) p.box(0.31, 0.09, 0.62, i % 2 ? '#2f8f88' : '#3aa39a', [x + (i - 2) * 0.32, 1.95, z + k * 0.24], [k * 0.6, 0, 0], 0.3);
    p.box(1.7, 0.1, 0.14, CREAM2, [x, 2.13, z]);

    for (const [bx, bz, c] of [[-6, 3.6, '#ffffff'], [-3.2, 3.6, '#ffe08a'], [0, 3.6, '#ffffff'], [4.4, 3.6, '#ffffff'], [5.9, 3.4, '#ffb3c7'], [5.9, 0.4, '#ffffff']]) bush(p, bx, bz, 1, c);
    g.add(p.mesh(), water.mesh(shine('#2fb8c9', 0.35), false));
  },

  /** Parcela: cajón de tablas. La tierra y lo que crece los pone features/garden.js, a la altura de siempre */
  station(s) {
    if (s.type !== 'garden') return null;
    const g = new THREE.Group(), p = pile();
    p.box(s.w - 0.2, 0.44, s.d - 0.2, SOIL, [0, 0.22, 0], undefined, 0.05);
    for (const k of [-1, 1]) for (const [y, c] of [[0.12, WOOD], [0.36, WOOD2]]) { p.box(s.w - 0.06, 0.23, 0.12, c, [0, y, k * (s.d / 2 - 0.06)]); p.box(0.12, 0.23, s.d - 0.06, c, [k * (s.w / 2 - 0.06), y, 0]); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { p.box(0.2, 0.56, 0.2, DARK, [a * (s.w / 2 - 0.08), 0.28, b * (s.d / 2 - 0.08)]); p.ball(0.03, CREAM2, [a * (s.w / 2 - 0.08), 0.42, b * (s.d / 2 + 0.02)]); }
    g.add(p.mesh()); return g;
  },

  /** Caja de la cosecha: puesto de madera con tejadillo. Lo guardado se apoya a 0,58 m */
  chest({ w, d }) {
    const p = pile(), back = -d / 2, n = 6;
    p.box(w - 0.1, 0.5, d - 0.1, WOOD, [0, 0.25, 0], undefined, 0.05); p.box(w - 0.25, 0.1, d - 0.25, SOIL, [0, 0.54, 0]);
    for (const [y, c] of [[0.15, WOOD2], [0.42, '#b5774a']]) p.box(w, 0.25, 0.1, c, [0, y, d / 2 - 0.05]);
    for (const k of [-1, 1]) { p.box(0.1, 0.52, d, WOOD2, [k * (w / 2 - 0.05), 0.28, 0]); p.box(0.18, 0.62, 0.18, DARK, [k * (w / 2 - 0.07), 0.31, d / 2 - 0.07]); p.box(0.18, 1.75, 0.18, DARK, [k * (w / 2 - 0.08), 0.87, back + 0.2]); }
    for (let i = 0; i < n; i++) p.box(w / n - 0.02, 1.5, 0.12, i % 2 ? WOOD : '#7d4b2b', [(i - (n - 1) / 2) * w / n, 0.95, back + 0.06]);
    const m = 8, W = w + 0.4; for (let i = 0; i < m; i++) p.box(W / m - 0.01, 0.12, 0.92, i % 2 ? '#b4532f' : '#c4623a', [(i - (m - 1) / 2) * W / m, 1.85, back + 0.2], [0.35, 0, 0], 0.35);
    p.box(W + 0.08, 0.12, 0.12, CREAM2, [0, 1.7, back + 0.64]);
    return p.mesh();
  },

  /** Valla de la parte cerrada: estacas redondeadas */
  fence({ w, d }) {
    const p = pile(), n = Math.round(w / 0.36); p.box(w, 0.1, d, SOIL, [0, 0.05, 0]);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * w / n, h = 0.95 + (i % 3) * 0.07; p.box(w / n - 0.05, h, 0.13, i % 2 ? WOOD : '#7d4b2b', [x, h / 2, d / 2 - 0.07], undefined, 0.45); }
    for (const y of [0.35, 0.72]) p.box(w, 0.11, 0.1, DARK, [0, y, d / 2 + 0.03]);
    return p.mesh();
  },
};
