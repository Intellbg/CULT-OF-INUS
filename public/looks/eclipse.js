// Plaza del Eclipse: el aspecto de la plaza. Losas malva, piedra azul noche, granate y oro, con lunas y ventanas encendidas.
import * as THREE from 'three';
import { dice, pile, plant, sides, steps } from './kit.js';

const FLOOR = ['#96647a', '#8d5d73', '#9e6c81', '#926178'], INLAY = '#75485f', SLATE = ['#3d466e', '#465079', '#363f64'], SLATE2 = '#59638f', NIGHT = '#2c2b42';
const WINE = '#7d2741', WINE2 = '#96304d', NAVY = '#33436b', NAVY2 = '#3d4f7c', GOLD = '#e3a33c', CREAM = '#e6c9a4', CREAM2 = '#c9a47e', DARK = '#4a2a26', TEAL = '#2c7f78', TEAL2 = '#37958c';
const CYAN = '#6fe6ee', LILAC = '#d79bff', FLAME = '#ffd277', LEAVES = ['#a82c48', '#c23a56', '#8b203b'];

/** Lo que está encendido: brilla igual de día y de noche */
const lit = () => new THREE.MeshBasicMaterial({ vertexColors: true });
const solid = (s, depth) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
const poly = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
/** Arco en punta: media anchura, altura de los lados y altura de la punta */
const gothic = (r, h, top) => { const s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, h); s.quadraticCurveTo(-r * 0.85, h + top * 0.7, 0, h + top); s.quadraticCurveTo(r * 0.85, h + top * 0.7, r, h); s.lineTo(r, 0); return s; };
const moon = (r) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0.75, Math.PI * 2 - 0.35, false); s.absarc(r * 0.36, r * 0.08, r * 0.74, -0.75, 0.95, true); return s; };
const star = (r, q = 0.24) => poly(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, k = i % 2 ? r * q * 1.4 : r; return [Math.sin(a) * k, Math.cos(a) * k]; }));
const gem = (r) => poly([[0, r], [r * 0.62, 0], [0, -r], [-r * 0.62, 0]]);
const flat = [-Math.PI / 2, 0, 0];

/** Remate dorado en punta */
const spike = (p, x, y, z, k = 1) => { p.ball(0.07 * k, GOLD, [x, y + 0.04 * k, z]); p.cyl(0.1 * k, 0.03 * k, 0.12 * k, GOLD, [x, y + 0.14 * k, z], 6); p.cyl(0, 0.1 * k, 0.26 * k, '#f2bd5a', [x, y + 0.33 * k, z], 6); };
/** Ventana en punta, mirando hacia delante */
function pane(p, glow, x, y, z, r, h, color, frame = CREAM2) {
  p.add(solid(gothic(r + 0.07, h + 0.02, r * 1.3 + 0.07), 0.07), frame, [x, y - 0.05, z]); glow.add(solid(gothic(r, h, r * 1.3), 0.03), color, [x, y, z + 0.06]);
  p.box(0.03, h + r, 0.03, frame, [x, y + (h + r) / 2, z + 0.1]); p.box(r * 2, 0.03, 0.03, frame, [x, y + h * 0.75, z + 0.1]);
}
/** Tejado a cuatro aguas, curvado y por hileras. a, b: medias medidas abajo; ridge: media cumbrera */
function roof(p, x, y, z, a, b, ridge, h, colors) {
  const N = 6, at = (t) => { const k = Math.pow(1 - t, 1.55); return [ridge + (a - ridge) * k, 0.03 + (b - 0.03) * k, h * t]; };
  for (let i = 0; i < N; i++) {
    const [a0, b0, y0] = at(i / N), [a1, b1, y1] = at((i + 1) / N), L = 0.05, pts = [];
    const lo = [[-a0 - L, y0 - 0.05, b0 + L], [a0 + L, y0 - 0.05, b0 + L], [a0 + L, y0 - 0.05, -b0 - L], [-a0 - L, y0 - 0.05, -b0 - L]], hi = [[-a1, y1, b1], [a1, y1, b1], [a1, y1, -b1], [-a1, y1, -b1]];
    for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; pts.push(...lo[k], ...lo[n], ...hi[n], ...lo[k], ...hi[n], ...hi[k]); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); p.add(g, colors[i % 2], [x, y, z]);
  }
  p.box(a * 2 + 0.06, 0.1, b * 2 + 0.06, NIGHT, [x, y - 0.06, z]);
  if (ridge > 0.1) p.box(ridge * 2 + 0.1, 0.08, 0.1, GOLD, [x, y + h, z]);
}
/** Frontón: pared en triángulo con su tejadillo a dos aguas y filo dorado. `front`: su z */
function gable(p, x, y, front, w, h, long, wall, tile) {
  p.add(solid(poly([[-w / 2, 0], [w / 2, 0], [0, h]]), long), wall, [x, y, front - long]);
  const len = Math.hypot(w / 2, h) + 0.16, a = Math.atan2(h, w / 2);
  for (const s of [-1, 1]) { const at = (d, z) => [x + s * w / 4 + s * Math.sin(a) * d + s * 0.04, y + h / 2 + Math.cos(a) * d - 0.05, z]; p.box(len, 0.1, long + 0.14, tile, at(0.06, front - long / 2 + 0.07), [0, 0, -s * a]); p.box(len + 0.02, 0.09, 0.07, GOLD, at(0.07, front + 0.16), [0, 0, -s * a]); }
}
/** Puerta de madera con marco de piedra clara */
function gate(p, x, z, r, h) {
  p.add(solid(gothic(r + 0.17, h, r + 0.12), 0.12), CREAM, [x, 0, z]); p.add(solid(gothic(r, h - 0.04, r * 0.85), 0.05), DARK, [x, 0, z + 0.1]);
  for (const k of [-0.5, 0, 0.5]) p.box(0.025, h, 0.02, '#331b19', [x + k * r, h / 2, z + 0.15]);
  p.ball(0.035, GOLD, [x + r * 0.62, h * 0.55, z + 0.17]);
  for (const s of [-1, 1]) p.box(0.26, 0.22, 0.26, CREAM, [x + s * (r + 0.14), 0.1, z + 0.08]);
}
/** Casa: w x d son las paredes */
function house(p, glow, { x, z, w, d, h, tall, ridge, tiles, light, big }) {
  const f = z + d / 2;
  p.box(w, h, d, WINE, [x, h / 2, z], undefined, 0.06); p.box(w + 0.12, 0.3, d + 0.12, SLATE2, [x, 0.13, z], undefined, 0.25);
  for (const s of [-1, 1]) p.box(0.16, h, 0.1, SLATE[1], [x + s * (w / 2 - 0.06), h / 2, f]);
  roof(p, x, h, z, w / 2 + 0.24, d / 2 + 0.2, ridge, tall, tiles);
  if (ridge > 0.1) for (const s of [-1, 1]) spike(p, x + s * ridge, h + tall, z, 0.9); else spike(p, x, h + tall - 0.05, z);
  if (!big) {
    gable(p, x, h - 0.12, f + 0.12, 0.86, 0.84, 0.9, WINE2, tiles[0]); pane(p, glow, x, h + 0.02, f + 0.13, 0.14, 0.2, light);
    gate(p, x, f, 0.2, 0.62); for (const s of [-1, 1]) { p.box(0.17, 0.32, 0.05, CREAM2, [x + s * (w / 2 - 0.17), 0.62, f + 0.02]); glow.box(0.11, 0.25, 0.05, FLAME, [x + s * (w / 2 - 0.17), 0.62, f + 0.04]); }
    return;
  }
  gate(p, x, f + 0.04, 0.32, 0.74);
  for (const s of [-1, 1]) pane(p, glow, x + s * w * 0.35, 0.5, f, 0.2, 0.34, light);
}
/** Farola con una luna colgada. `s`: hacia dónde mira */
function lamp(p, glow, x, y, z, s) {
  p.cyl(0.05, 0.07, 1, GOLD, [x, y + 0.5, z], 8); p.add(new THREE.TorusGeometry(0.24, 0.045, 6, 14, Math.PI), GOLD, [x + s * 0.24, y + 1, z]); p.cyl(0.14, 0.18, 0.14, GOLD, [x, y + 0.05, z], 8);
  const m = solid(moon(0.27), 0.09); glow.add(m, '#ffe29a', [x + s * 0.5, y + 0.72, z], [0, s < 0 ? 0 : Math.PI, 0.35]);
}
/** Cartel granate con filo de oro, detrás del texto de cada puesto y sobre las puertas */
function plaque(p, x, y, z, w, h) {
  const s = (m) => { const a = w / 2 - m, b = h / 2 - m, q = new THREE.Shape(); q.moveTo(-a + 0.12, -b); q.lineTo(a - 0.12, -b); q.lineTo(a, -b + 0.14); q.lineTo(a, b - 0.2); q.quadraticCurveTo(a - 0.14, b - 0.16, a - 0.18, b); q.lineTo(0.3, b); q.quadraticCurveTo(0.1, b + 0.04, 0, b + 0.2); q.quadraticCurveTo(-0.1, b + 0.04, -0.3, b); q.lineTo(-a + 0.18, b); q.quadraticCurveTo(-a + 0.14, b - 0.16, -a, b - 0.2); q.lineTo(-a, -b + 0.14); q.closePath(); return q; };
  p.add(solid(s(0), 0.08), GOLD, [x, y, z]); p.add(solid(s(0.06), 0.04), '#5e1c33', [x, y, z + 0.06]);
}
/** Dibujo dorado de cada puerta: a dónde lleva */
const ICON = {
  garden(p, x, y, z) { p.box(0.05, 0.3, 0.05, GOLD, [x, y - 0.08, z]); for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 10, 6); g.scale(0.2, 0.1, 0.04); p.add(g, GOLD, [x + s * 0.17, y + 0.12, z], [0, 0, s * 0.55]); } },
  temple(p, x, y, z, glow) { p.box(0.28, 0.06, 0.08, GOLD, [x, y - 0.17, z]); p.box(0.3, 0.06, 0.08, GOLD, [x, y + 0.13, z]); for (const s of [-1, 0, 1]) p.box(0.03, 0.28, 0.06, GOLD, [x + s * 0.11, y - 0.02, z]); glow.box(0.2, 0.22, 0.04, FLAME, [x, y - 0.02, z]); p.add(new THREE.TorusGeometry(0.06, 0.02, 5, 10), GOLD, [x, y + 0.2, z]); },
  workshop(p, x, y, z) { p.box(0.05, 0.4, 0.05, GOLD, [x - 0.18, y - 0.02, z], [0, 0, 0.6]); p.box(0.28, 0.13, 0.08, GOLD, [x - 0.28, y + 0.14, z], [0, 0, 0.6]); p.add(new THREE.TorusGeometry(0.11, 0.045, 5, 14), GOLD, [x + 0.22, y - 0.02, z]); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.box(0.06, 0.06, 0.06, GOLD, [x + 0.22 + Math.cos(a) * 0.18, y - 0.02 + Math.sin(a) * 0.18, z], [0, 0, a]); } },
};
const CLOTH = { tools: [TEAL, TEAL2], sell: [TEAL, TEAL2], buy: ['#a32f4c', '#b83c5a'], shop: ['#a32f4c', '#b83c5a'] };

export const eclipse = {
  shell(g, r, door) {
    const [W, D] = r.size, { hx, hz } = r, rnd = dice(91), pick = (l) => l[Math.floor(rnd() * l.length)], p = pile(), glow = pile();
    const ivy = (x, y, z, k) => { for (const q of [1, 0.75, 0.5]) plant(p, x, y + (1 - q) * 0.15, z, k * q, rnd, LEAVES); }; // hojas rojas, espesas
    p.box(W + 2.5, 1, D + 2.3, NIGHT, [0, -0.66, 0], undefined, 0.1);
    p.box(W, 0.06, D, '#7d4a59', [0, -0.07, 0], undefined, 0.1);
    for (let i = 0; i < W * D; i++) p.box(0.96, 0.1, 0.96, pick(FLOOR), [i % W + 0.5 - hx, -0.05, Math.floor(i / W) + 0.5 - hz], undefined, 0.25);
    for (const [x, z] of [[0, -1.9], [6, -1.9], [-6, -1.9], [-6.7, 4.1], [6.7, 4.1], [0, 4.1]]) p.add(new THREE.ShapeGeometry(star(0.72)), INLAY, [x, 0.006, z], flat);

    const TALL = { back: 1.2, front: 0.36 };
    sides(r, door, (from, to, { side, flat: f, at }) => {
      const len = to - from, tall = TALL[side] ?? 0.85; if (len < 0.2) return;
      const n = Math.max(1, Math.round(len / 1.1)), step = len / n;
      for (let i = 0; i < n; i++) { const [x, z] = at(from + step * (i + 0.5), 0.5); p.box(f ? step - 0.03 : 0.86, tall, f ? 0.86 : step - 0.03, pick(SLATE), [x, tall / 2 - 0.1, z], undefined, 0.12); }
      const m = Math.max(1, Math.round(len / 1.5)), wide = len / m;
      for (let i = 0; i < m; i++) { const [x, z] = at(from + wide * (i + 0.5), 0.5); p.box(f ? wide - 0.03 : 1, 0.2, f ? 1 : wide - 0.03, i % 2 ? '#525c87' : SLATE2, [x, tall - 0.02, z], undefined, 0.3); }
    }, (u, { side, at }) => { // pilares de las puertas del fondo, con ventana encendida y punta de oro
      const [x, z] = at(u, 0.45); if (side !== 'back') return;
      p.box(0.56, 0.3, 0.9, SLATE2, [x, 0.08, z]); p.box(0.42, 1.8, 0.76, SLATE[0], [x, 0.85, z], undefined, 0.12); p.box(0.54, 0.16, 0.88, SLATE2, [x, 1.78, z]); spike(p, x, 1.86, z, 1.15);
      pane(p, glow, x, 0.62, z + 0.38, 0.09, 0.5, LILAC, SLATE2);
    });
    steps(p, r, door, '#b98e80', '#96695f');
    for (const d of r.doors) if (d.side === 'back') { // arco y cartel sobre cada salida
      const z = d.z - 0.55, a = new THREE.Shape(gothic(1.12, 1.1, 0.75).getPoints(10)); a.holes.push(new THREE.Path(gothic(0.9, 1.08, 0.6).getPoints(10)));
      (d.to === 'workshop' ? p : glow).add(solid(gothic(1, 1.08, 0.65), 0.04), { garden: '#4f7a5c', temple: '#f0b878' }[d.to] ?? '#241c30', [d.x, 0, z - 0.12]); // lo que se adivina al otro lado
      p.add(solid(a, 0.3), d.to === 'temple' ? CREAM : SLATE2, [d.x, 0, z - 0.15]); plaque(p, d.x, 2.12, z + 0.2, 1.55, 0.72); ICON[d.to]?.(p, d.x, 2.12, z + 0.32, glow);
    }
    for (const s of [-1, 1]) {
      const x = s * (hx + 0.42);
      for (const z of [-hz - 0.35, hz + 0.35]) { const h = z < 0 ? 1.45 : 0.62; p.cyl(0.62, 0.7, h, SLATE[0], [x, h / 2 - 0.1, z], 8); p.cyl(0.72, 0.66, 0.2, SLATE2, [x, h - 0.05, z], 8); lamp(p, glow, x, h, z, -s); }
      for (const z of [-1.6, 2]) { p.box(1.1, 0.95, 0.5, SLATE[1], [x + s * 0.08, 0.4, z]); p.box(1.2, 0.16, 0.6, SLATE2, [x + s * 0.08, 0.9, z]); }
      for (const [z, k] of [[-3.5, 1.5], [-2.9, 1.3], [-2.3, 1], [3.5, 1.2], [4.1, 1.5]]) ivy(x - s * 0.25, 0.95, z, k);
      ivy(s * 4.4, 1.25, -hz - 0.4, 1.2); ivy(s * (hx - 1), 0.4, hz + 0.45, 1.4); ivy(s * (hx - 0.4), 0.45, hz + 0.3, 1.2);
      for (const k of [2.1, 3.9]) ivy(s * k, 0.35, hz + 0.6, 1);
      // estandarte y arcos en la cara de fuera del muro de delante
      const f = hz + 1.16; p.box(0.96, 0.1, 0.14, GOLD, [s * 3, 0.36, f - 0.06]);
      for (const [m, c, o] of [[0, GOLD, 0], [0.06, WINE2, 0.03]]) p.add(solid(poly([[-0.42 + m, 0.3], [0.42 - m, 0.3], [0.42 - m, -0.5 + m], [0, -0.85 + m * 1.6], [-0.42 + m, -0.5 + m]]), 0.04), c, [s * 3, 0, f + o]); p.add(solid(star(0.2), 0.03), GOLD, [s * 3, -0.2, f + 0.07]);
      for (const k of [1.4, 4.7, 7.7]) { p.add(solid(gothic(0.42, 0.25, 0.4), 0.05), SLATE[0], [s * k, -1.1, f]); p.add(solid(gothic(0.3, 0.22, 0.3), 0.03), '#5e1c33', [s * k, -1.1, f + 0.04]); }
      p.add(solid(gem(0.22), 0.05), GOLD, [s * 6.2, -0.7, f]);
    }
    p.add(solid(gem(0.22), 0.05), GOLD, [0, -0.7, hz + 1.16]);
    g.add(p.mesh(), glow.mesh(lit(), false));
  },

  /** Ayuntamiento, casas y fuente: medidas iguales a las de `solids`, en shared/rooms/town.js */
  furnish(g) {
    const p = pile(), glow = pile(), blue = [NAVY, NAVY2], red = [WINE2, '#a63a58'];
    house(p, glow, { x: -6.7, z: 0.9, w: 3.8, d: 2, h: 1.5, tall: 1.5, ridge: 0.75, tiles: blue, light: LILAC, big: true });
    house(p, glow, { x: 7.2, z: 0.9, w: 2.8, d: 2, h: 1.4, tall: 1.4, ridge: 0.6, tiles: red, light: CYAN, big: true });
    house(p, glow, { x: -2.8, z: 0.9, w: 1.2, d: 2, h: 1.3, tall: 1.75, ridge: 0, tiles: blue, light: CYAN });
    house(p, glow, { x: 3.3, z: 0.9, w: 1.6, d: 2, h: 1.3, tall: 1.75, ridge: 0, tiles: red, light: CYAN });
    { // ayuntamiento: frontón con reloj, faroles y bandera
      const x = -6.7, f = 1.9; gable(p, x, 1.36, f + 0.14, 1.9, 1.42, 1.3, WINE2, NAVY2); spike(p, x, 2.8, f, 0.9);
      p.cyl(0.36, 0.36, 0.08, GOLD, [x, 1.86, f + 0.18], 24, [Math.PI / 2, 0, 0]); glow.cyl(0.29, 0.29, 0.03, '#fff0d0', [x, 1.86, f + 0.225], 24, [Math.PI / 2, 0, 0]);
      p.box(0.035, 0.22, 0.02, DARK, [x, 1.95, f + 0.25]); p.box(0.17, 0.035, 0.02, DARK, [x + 0.07, 1.87, f + 0.25], [0, 0, 0.3]);
      for (const s of [-1, 1]) { const u = x + s * 0.68; p.cyl(0.05, 0.08, 0.5, NIGHT, [u, 0.25, f + 0.2], 8); p.box(0.24, 0.05, 0.24, GOLD, [u, 0.52, f + 0.2]); glow.box(0.16, 0.24, 0.16, FLAME, [u, 0.66, f + 0.2]); p.cyl(0.02, 0.17, 0.14, GOLD, [u, 0.85, f + 0.2], 6); }
      p.cyl(0.035, 0.035, 1.1, DARK, [x, 3.45, 0.9], 8); p.ball(0.08, GOLD, [x, 4, 0.9]);
      p.add(solid(poly([[0, 0], [0.95, 0.04], [0.72, 0.23], [0.95, 0.42], [0, 0.46]]), 0.04), WINE2, [x + 0.03, 3.46, 0.9]); p.add(solid(star(0.14), 0.02), GOLD, [x + 0.38, 3.69, 0.94]);
    }
    { // casa grande: frontón con ventana y rombo sobre la puerta
      const x = 7.2, f = 1.9; gable(p, x, 1.26, f + 0.14, 1.5, 1.2, 1.3, WINE, red[1]); spike(p, x, 2.45, f, 0.9); pane(p, glow, x, 1.5, f + 0.15, 0.17, 0.24, CYAN);
    }
    { // fuente
      const z = 1.4; p.cyl(0.9, 0.98, 0.16, SLATE[0], [0, 0.07, z], 24); p.cyl(0.86, 0.88, 0.3, SLATE2, [0, 0.24, z], 24); p.add(new THREE.TorusGeometry(0.81, 0.08, 8, 28), '#787d9a', [0, 0.41, z], flat);
      glow.cyl(0.74, 0.74, 0.04, '#7a6cf0', [0, 0.4, z], 28); for (const q of [0.34, 0.54]) glow.add(new THREE.TorusGeometry(q, 0.014, 4, 28), '#b3a8ff', [0, 0.425, z], flat);
      p.turned([[0.2, 0.3], [0.13, 0.55], [0.1, 0.72], [0.28, 0.8], [0.3, 0.9], [0.1, 0.92], [0.08, 1.15]], SLATE2, [0, 0, z], 16); p.cyl(0.13, 0.08, 0.14, GOLD, [0, 1.18, z], 8);
      p.add(solid(moon(0.33), 0.1), GOLD, [0, 1.58, z - 0.05], [0, 0, 0.45]); glow.cyl(0, 0.08, 0.17, '#cfc4ff', [0.05, 1.7, z], 4); glow.cyl(0.08, 0, 0.17, '#a99aff', [0.05, 1.53, z], 4);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; p.box(0.13, 0.2, 0.24, GOLD, [Math.sin(a) * 0.83, 0.4, z + Math.cos(a) * 0.83], [0, a, 0]); }
    }
    g.add(p.mesh(), glow.mesh(lit(), false));
  },

  /** Puesto: mostrador, toldo y cartel. Lo que se vende se apoya a 0,78 m. Se dibuja con el centro en (0, 0) */
  stall({ w, d }, id) {
    const p = pile(), [c1, c2] = CLOTH[id] ?? CLOTH.shop, n = Math.round(w / 0.27), step = w / n;
    p.box(w - 0.1, 0.62, d - 0.1, WINE, [0, 0.31, 0], undefined, 0.06); p.box(w - 0.04, 0.14, d - 0.04, DARK, [0, 0.07, 0]); p.box(w, 0.16, d, CREAM, [0, 0.7, 0], undefined, 0.3);
    for (const s of [-1, 1]) { p.box(0.1, 0.56, 0.08, DARK, [s * (w / 2 - 0.1), 0.34, d / 2 - 0.05]); p.cyl(0.045, 0.045, 1.05, GOLD, [s * (w / 2 - 0.1), 1.25, -0.42], 8); }
    p.add(solid(gem(0.15), 0.04), GOLD, [0, 0.38, d / 2 - 0.05]);
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * step, c = i % 2 ? c1 : c2; p.box(step, 0.08, 0.72, c, [x, 1.78, -0.2], [0.3, 0, 0], 0.2); p.cyl(step / 2, step / 2, 0.05, c, [x, 1.64, 0.15], 14, [Math.PI / 2, 0, 0]); }
    p.box(w + 0.04, 0.05, 0.06, GOLD, [0, 1.69, 0.17]);
    plaque(p, 0, 2.3, -0.12, id === 'sell' ? w + 0.65 : Math.max(1.6, w + 0.1), 1.2); // «Compramos» lleva tres precios
    return p.mesh();
  },

  /** El puesto de velas es un mueble del mapa */
  station(s) {
    if (s.type !== 'shop') return null;
    const g = new THREE.Group(), p = pile(), glow = pile(); p.cyl(0.2, 0.16, 0.05, GOLD, [0, 0.81, 0.2], 16); p.cyl(0.1, 0.11, 0.3, '#fff0d2', [0, 0.97, 0.2], 14); glow.ball(0.06, '#ffc14d', [0, 1.19, 0.2]);
    g.add(eclipse.stall(s, 'shop'), p.mesh(), glow.mesh(lit(), false)); return g;
  },
};
