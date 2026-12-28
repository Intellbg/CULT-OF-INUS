// Aspecto de las zonas salvajes: el bosque y la cueva. Archivo de A.
import * as THREE from 'three';
import { dice, pile, shine, sides, steps } from './kit.js';

/** Árbol de copas redondas; `k` es el tamaño */
function tree(p, x, z, k, rnd) {
  p.cyl(0.2 * k, 0.32 * k, 1.3 * k, '#6b432c', [x, 0.6 * k, z], 9);
  for (const [dx, y, dz, r, c] of [[0, 1.6, 0, 0.8, '#2f7a56'], [0.45, 1.35, 0.2, 0.5, '#3a8f63'], [-0.45, 1.4, 0.15, 0.52, '#28694b'], [0.05, 2.15, 0.02, 0.52, '#46a06f']]) p.ball(r * k * (0.92 + rnd() * 0.16), c, [x + dx * k, y * k, z + dz * k]);
}
const crystal = (p, x, z, k, rnd, colors) => { for (let i = 0; i < 4; i++) p.cyl(0, 0.16 * k, (0.7 + rnd() * 0.7) * k, colors[i % colors.length], [x + (rnd() - 0.5) * 0.6 * k, 0.4 * k, z + (rnd() - 0.5) * 0.5 * k], 6, [(rnd() - 0.5) * 0.7, 0, (rnd() - 0.5) * 0.7]); };

/** Suelo a cuadros suaves, borde y umbrales; igual en las dos zonas */
function ground(p, r, door, rnd, tones, base) {
  const [W, D] = r.size, pick = (l) => l[Math.floor(rnd() * l.length)];
  p.box(W + 2.5, 1, D + 2.3, base, [0, -0.66, 0], undefined, 0.3);
  for (let i = 0; i < W * D; i++) { const x = i % W, z = Math.floor(i / W); p.box(1, 0.1, 1, pick(tones), [x + 0.5 - r.hx, -0.05, z + 0.5 - r.hz], undefined, 0.08); }
  steps(p, r, door, '#cdb07c', '#a88a5a');
}

export const forest = {
  shell(g, r, door) {
    const rnd = dice(71), p = pile(), glow = pile();
    ground(p, r, door, rnd, ['#4c8a5a', '#478354', '#529262', '#4a8757'], '#33463f');
    // sendero entre las dos puertas
    for (let i = 0; i < 24; i++) { const k = i / 23; p.cyl(0.34 + rnd() * 0.14, 0.4, 0.05, i % 2 ? '#a98f63' : '#b89d70', [-r.hx + 0.6 + k * (r.hx * 2 - 1.2), 0.02, -3.4 * k * k + Math.sin(k * 9) * 0.35], 10); }
    // los bordes son bosque cerrado
    sides(r, door, (from, to, { side, at }) => {
      const len = to - from, n = Math.max(1, Math.round(len / 1.25));
      for (let i = 0; i < n; i++) {
        const [x, z] = at(from + len / n * (i + 0.5), 0.75);
        if (side === 'front') { p.ball(0.36, '#2f7a56', [x, 0.12, z]); p.ball(0.26, '#46a06f', [x + 0.35, 0.14, z + 0.05]); } else tree(p, x, z, side === 'back' ? 1.05 + rnd() * 0.25 : 0.8 + rnd() * 0.15, rnd);
      }
    }, (u, { side, at }) => { const [x, z] = at(u, 0.4), h = side === 'front' ? 0.6 : 1.5; p.box(0.4, h, 0.4, '#7d5f45', [x, h / 2, z]); glow.ball(0.17, '#ffd27a', [x, h + 0.14, z]); });
    for (const [x, z, w] of r.solids) tree(p, x, z, w * 0.85, rnd);
    for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * (r.size[0] - 1), z = (rnd() - 0.5) * (r.size[1] - 1); if (i % 4) for (const k of [-1, 0, 1]) p.cyl(0.004, 0.03, 0.2, '#7cc08a', [x + k * 0.06, 0.08, z], 5, [0, 0, -k * 0.4]); else { p.cyl(0.03, 0.04, 0.14, '#f0e2c8', [x, 0.06, z], 8); glow.ball(0.08, i % 8 ? '#8df2e2' : '#c99bff', [x, 0.16, z]); } }
    g.add(p.mesh(), glow.mesh(shine('#8df2e2', 0.35), false));
  },
};

export const cave = {
  shell(g, r, door) {
    const rnd = dice(37), p = pile(), glow = pile(), ROCK = ['#4a4070', '#544a7d', '#41385f'], SHINE = ['#8df2e2', '#b48cff', '#6fd6ff'], pick = (l) => l[Math.floor(rnd() * l.length)];
    ground(p, r, door, rnd, ['#5b5180', '#554b78', '#625788', '#584e7c'], '#251d3d');
    sides(r, door, (from, to, { side, at, flat }) => {
      const len = to - from, n = Math.max(1, Math.round(len / 1.4)), tall = { back: 2, front: 0.45 }[side] ?? 1.3;
      for (let i = 0; i < n; i++) { const [x, z] = at(from + len / n * (i + 0.5), 0.7); p.rock(flat ? len / n + 0.35 : 1.3, tall * (0.8 + rnd() * 0.45), flat ? 1.3 : len / n + 0.35, pick(ROCK), [x, -0.1, z], rnd); if (side !== 'front' && i % 2) { const [cx, cz] = at(from + len / n * (i + 0.5), 0.05); crystal(glow, cx, cz, 0.7, rnd, SHINE); } }
    }, (u, { side, at }) => { const [x, z] = at(u, 0.4); p.rock(0.6, side === 'front' ? 0.7 : 1.7, 0.6, '#6a5f98', [x, -0.1, z], rnd); });
    for (const [x, z, w, d] of r.solids) { p.rock(w, 1.25, d, '#6a5f98', [x, -0.05, z], rnd); crystal(glow, x + w * 0.3, z + d * 0.45, 0.45, rnd, SHINE); }
    for (let i = 0; i < 26; i++) p.rock(0.2 + rnd() * 0.15, 0.12, 0.2, pick(ROCK), [(rnd() - 0.5) * (r.size[0] - 1), 0, (rnd() - 0.5) * (r.size[1] - 1)], rnd);
    g.add(p.mesh(), glow.mesh(shine('#7fe6ff', 0.55), false));
  },
};
