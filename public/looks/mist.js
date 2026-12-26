// Cocina de Bruma: el aspecto de la cocina. Baldosas verde agua, muros de piedra crema, cobre y madera.
import * as THREE from 'three';
import { dice, pile, rug, shine, sides, steps } from './kit.js';

const TILE = [['#8fb59a', '#97bca1', '#88ae94'], ['#c3d8bb', '#cbdec3', '#bcd2b4']], SAGE = ['#7fa38c', '#88ab94', '#769983'], CREAM = '#e0c896', CREAM2 = '#c7a873';
const WOOD = '#8a5532', WOOD2 = '#a86b3f', DARK = '#5f3a26', COPPER = '#cf6f3c', IRON = '#454155', BRASS = '#e2a33a';

const UP = 1.05; // altura de las ventanas: por encima de las ollas
/** Ventana en arco: marco y cristal van en montones distintos porque el cristal brilla */
function window3(p, glass, x) {
  const shape = (rx, h, ry) => { const s = new THREE.Shape(); s.moveTo(-rx, 0); s.lineTo(-rx, h); for (let i = 0; i <= 16; i++) { const t = Math.PI * (1 - i / 16); s.lineTo(Math.cos(t) * rx, h + Math.sin(t) * ry); } s.lineTo(rx, 0); return s; };
  p.add(new THREE.ExtrudeGeometry(shape(0.62, 0.62, 0.55), { depth: 0.3, bevelEnabled: false }), CREAM, [x, UP, -4.22]);
  p.add(new THREE.ExtrudeGeometry(shape(0.48, 0.62, 0.42), { depth: 0.04, bevelEnabled: false }), '#4d6b62', [x, UP + 0.08, -3.95]);
  for (const [dx, y, w, h, c] of [[-0.23, 0.68, 0.4, 0.27, '#4fd8c8'], [0.23, 0.68, 0.4, 0.27, '#74ead9'], [-0.23, 0.99, 0.4, 0.27, '#8df2e2'], [0.23, 0.99, 0.4, 0.27, '#4fd8c8']]) glass.add(new THREE.BoxGeometry(w, h, 0.03).translate(0, h / 2, 0), c, [x + dx, y - 0.55 + UP, -3.89]);
  for (const k of [0, 1]) { const s = new THREE.Shape(); s.moveTo(0.03, 0); s.lineTo(0.43, 0); for (let i = 0; i <= 8; i++) { const t = i / 16 * Math.PI; s.lineTo(Math.max(0.03, Math.cos(t) * 0.43), Math.sin(t) * 0.36); } s.closePath(); glass.add(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }).translate(0, 0, -0.015), k ? '#74ead9' : '#5fe0d0', [x, UP + 0.75, -3.89], [0, k ? Math.PI : 0, 0]); }
  p.box(1.4, 0.14, 0.4, CREAM2, [x, UP, -4.05]);
}
/** Mata de hojas que cuelga del muro */
function plant(p, x, y, z, k, rnd) {
  for (let i = 0; i < 13; i++) {
    const a = rnd() * Math.PI * 2, far = (0.1 + rnd() * 0.32) * k, g = new THREE.SphereGeometry(1, 7, 5); g.scale(0.17 * k, 0.05 * k, 0.09 * k);
    p.add(g, ['#5f9a4a', '#77b356', '#4b8443'][i % 3], [x + Math.cos(a) * far, y + (rnd() - 0.35) * 0.4 * k, z + Math.sin(a) * far * 0.7], [rnd() - 0.5, a, rnd() - 0.5], true);
  }
}

export const mist = {
  shell(g, r, door) {
    const [W, D] = r.size, { hx, hz } = r, rnd = dice(31), pick = (l) => l[Math.floor(rnd() * l.length)], p = pile(), glass = pile(), fire = pile();
    p.box(W + 2.5, 1, D + 2.3, '#4a3a5c', [0, -0.66, 0], undefined, 0.3);
    p.box(W, 0.06, D, '#6f9080', [0, -0.07, 0], undefined, 0.1); // juntas
    for (let i = 0; i < W * D; i++) { const x = i % W, z = Math.floor(i / W); p.box(0.96, 0.1, 0.96, pick(TILE[(x + z) % 2]), [x + 0.5 - hx, -0.05, z + 0.5 - hz], undefined, 0.3); }
    const TALL = { back: 1.15, front: 0.34 };
    sides(r, door, (from, to, { side, flat, at }) => { // sillares verdes con remate de piedra crema
      const len = to - from, tall = TALL[side] ?? 0.85; if (len < 0.2) return;
      const n = Math.max(1, Math.round(len / 1.15)), step = len / n;
      for (let i = 0; i < n; i++) { const [x, z] = at(from + step * (i + 0.5), 0.5); p.box(flat ? step - 0.03 : 0.86, tall, flat ? 0.86 : step - 0.03, pick(SAGE), [x, tall / 2 - 0.1, z], undefined, 0.12); }
      const m = Math.max(1, Math.round(len / 1.9)), wide = len / m;
      for (let i = 0; i < m; i++) { const [x, z] = at(from + wide * (i + 0.5), 0.5); p.box(flat ? wide - 0.03 : 1, 0.22, flat ? 1 : wide - 0.03, i % 2 ? '#d8bd88' : CREAM, [x, tall - 0.02, z], undefined, 0.4); }
      const [x, z] = at((from + to) / 2, 0.06); p.box(flat ? len : 0.12, 0.16, flat ? 0.12 : len, CREAM2, [x, 0.05, z], undefined, 0.3); // rodapié
    }, (u, { side, flat, at }) => {
      const [x, z] = at(u, 0.45), h = side === 'front' ? 0.6 : 1.4;
      p.box(flat ? 0.38 : 0.95, h, flat ? 0.95 : 0.38, CREAM, [x, h / 2 - 0.1, z]); p.box(flat ? 0.48 : 1.05, 0.16, flat ? 1.05 : 0.48, CREAM2, [x, h - 0.12, z]);
    });
    steps(p, r, door, CREAM, CREAM2);
    for (const s of [-1, 1]) { // esquinas redondas, faroles con jarrón y plantas
      p.turned([[0.95, -0.1], [0.92, 0.6], [0.92, 1.25], [1.02, 1.35], [0.98, 1.5], [0, 1.52]], CREAM, [s * (hx + 0.35), 0, -hz - 0.35]);
      p.turned([[0.85, -0.1], [0.82, 0.3], [0.9, 0.4], [0.84, 0.52], [0, 0.54]], CREAM, [s * (hx + 0.35), 0, hz + 0.35]);
      const x = s * (hx + 0.42), z = -hz + 1.25;
      p.box(0.5, 0.12, 0.5, WOOD, [x, 0.95, z]); p.box(0.4, 0.07, 0.4, DARK, [x, 1.04, z]); p.box(0.46, 0.09, 0.46, DARK, [x, 1.48, z]);
      for (const a of [-1, 1]) for (const b of [-1, 1]) p.box(0.06, 0.4, 0.06, DARK, [x + a * 0.17, 1.26, z + b * 0.17]);
      fire.box(0.26, 0.34, 0.26, '#ffc65a', [x, 1.25, z]);
      p.turned([[0.1, 0], [0.17, 0.12], [0.14, 0.26], [0.07, 0.32], [0.1, 0.38]], '#3f9a86', [x, 1.52, z], 16);
      plant(p, s * (hx - 0.1), 1.45, -hz - 0.35, 1.25, rnd);
    }
    plant(p, 2.4, 1.2, -hz - 0.35, 0.9, rnd); plant(p, 6.2, 1.2, -hz - 0.35, 1.15, rnd);
    for (const x of [-4.5, -3.15, -1.8]) window3(p, glass, x);
    g.add(p.mesh(), glass.mesh(shine('#2fc9b8', 0.4), false), fire.mesh(shine('#ff9a2e', 0.9), false));
  },

  /** Alfombras, estantes, taburetes y barriles: en los mismos sitios que siempre. `chairs`: [x, z] de cada taburete */
  furnish(g, chairs) {
    const zigzag = (x, w, h, m, color) => { x.fillStyle = color; for (let u = m; u < w - m; u += 22) for (const y of [m, h - m]) { x.beginPath(); x.arc(u + 11, y, 5, 0, 7); x.fill(); } for (let u = m; u < h - m; u += 22) for (const y of [m, w - m]) { x.beginPath(); x.arc(y, u + 11, 5, 0, 7); x.fill(); } };
    const frame = (edge, base, line) => (x, w, h) => {
      x.fillStyle = edge; x.fillRect(0, 0, w, h); zigzag(x, w, h, 17, line); x.fillStyle = base; x.fillRect(34, 34, w - 68, h - 68); x.strokeStyle = line; x.lineWidth = 4; x.strokeRect(34, 34, w - 68, h - 68);
      x.lineWidth = 3; x.strokeStyle = edge === base ? line : edge; x.globalAlpha = 0.8; for (const cx of [62, w - 62]) for (const cy of [62, h - 62]) for (const q of [16, 7]) { x.beginPath(); x.moveTo(cx, cy - q); x.lineTo(cx + q, cy); x.lineTo(cx, cy + q); x.lineTo(cx - q, cy); x.closePath(); x.stroke(); } x.globalAlpha = 1;
    };
    g.add(rug(6.4, 1.9, [-2.5, 0.005, 0.3], frame('#b8432f', '#b8432f', '#f2cf9a')), rug(7, 4.6, [4.9, 0.005, 1.2], frame('#c4523a', '#d9b982', '#f0d9a8')));
    const p = pile(), jars = pile();
    for (const x of [-6.7, 0.4]) {
      p.box(2.5, 0.13, 0.5, WOOD2, [x, 1.45, -4.1]); for (const k of [-1, 1]) p.box(0.12, 0.3, 0.36, DARK, [x + k * 1.02, 1.26, -4.12]);
      ['#4fcf9a', '#ef5a4c', '#ffc23f', '#b07ce8'].forEach((c, i) => { const at = [x - 0.81 + i * 0.54, 1.51, -4.1]; jars.turned([[0.13, 0], [0.2, 0.08], [0.2, 0.24], [0.13, 0.33]], c, at, 16); p.cyl(0.13, 0.13, 0.09, CREAM2, [at[0], 1.88, -4.1]); });
    }
    for (const [x, z] of chairs) { p.cyl(0.33, 0.29, 0.14, '#e08b42', [x, 0.3, z], 20); p.cyl(0.24, 0.24, 0.02, '#f0a860', [x, 0.375, z], 20); p.cyl(0.1, 0.16, 0.26, WOOD, [x, 0.12, z]); }
    for (const x of [7.6, 8.4]) { p.turned([[0.31, 0], [0.4, 0.28], [0.4, 0.62], [0.32, 0.9], [0, 0.9]], WOOD2, [x, 0, 3.4], 14); for (const y of [0.2, 0.7]) p.cyl(0.4, 0.4, 0.08, IRON, [x, y, 3.4]); p.cyl(0.26, 0.26, 0.03, WOOD, [x, 0.905, 3.4]); }
    g.add(p.mesh(), jars.mesh(shine('#403020', 0.25)));
  },

  /** Muebles, con las medidas y alturas de siempre: encima van las cosas */
  station(s, { cyl }) {
    const g = new THREE.Group(), p = pile(), legs = (h, color) => { for (const a of [-1, 1]) for (const b of [-1, 1]) p.box(0.16, h, 0.16, color, [a * (s.w / 2 - 0.13), h / 2, b * (s.d / 2 - 0.13)]); };
    switch (s.type) {
      case 'trash': p.turned([[0.001, 0.02], [0.36, 0.04], [0.5, 0.35], [0.46, 0.7], [0.5, 0.8], [0.42, 0.82]], IRON, [0, 0, 0]); p.cyl(0.43, 0.43, 0.05, '#17131f', [0, 0.77, 0]); p.cyl(0.505, 0.505, 0.06, '#5d5872', [0, 0.36, 0], 24); for (const k of [-1, 1]) p.box(0.1, 0.2, 0.18, '#5d5872', [k * 0.5, 0.6, 0]); break;
      case 'board': legs(0.62, DARK); p.box(s.w - 0.06, 0.34, s.d - 0.06, WOOD2, [0, 0.5, 0]); p.box(s.w, 0.14, s.d, CREAM, [0, 0.71, 0]); p.box(0.8, 0.08, 0.66, '#d79a5c', [-0.08, 0.81, 0]); p.box(0.09, 0.05, 0.4, '#e9f0f4', [0.47, 0.83, 0.08]); p.box(0.1, 0.08, 0.24, DARK, [0.47, 0.84, -0.24]); break;
      case 'pot': { // fogón de piedra con dibujo de latón y olla de cobre
        p.box(s.w - 0.06, 0.7, s.d - 0.06, IRON, [0, 0.35, 0], undefined, 0.12); p.box(s.w, 0.14, s.d, '#5d5872', [0, 0.71, 0]);
        for (const [q, c] of [[0.3, BRASS], [0.19, '#2c2838']]) p.box(q, q, 0.04, c, [0, 0.36, s.d / 2 - (c === BRASS ? 0.02 : 0.01)], [0, 0, Math.PI / 4], 0.1);
        p.turned([[0.28, 0.82], [0.43, 0.94], [0.46, 1.1], [0.41, 1.22], [0.46, 1.27], [0.39, 1.28], [0.36, 1.18]], COPPER, [0, 0, 0]); p.cyl(0.37, 0.37, 0.03, '#3a2420', [0, 1.17, 0]);
        for (const k of [-1, 1]) p.add(new THREE.TorusGeometry(0.1, 0.03, 6, 12), BRASS, [k * 0.48, 1.12, 0], [0, 0, 0]);
        const glow = cyl(0.42, 0.42, 0.06, '#ff7a3d', 0, 0.8, 0, 1); g.add(glow); g.userData.glow = glow; break;
      }
      case 'counter': p.box(s.w - 0.1, 0.66, s.d - 0.14, WOOD2, [0, 0.33, 0], undefined, 0.1); p.box(s.w - 0.36, 0.36, 0.04, WOOD, [0, 0.34, s.d / 2 - 0.06]); p.box(0.18, 0.05, 0.06, BRASS, [0, 0.42, s.d / 2 - 0.03]); p.box(s.w - 0.02, 0.15, s.d, '#ecd9ae', [0, 0.71, 0]); break;
      case 'table': legs(0.65, WOOD); p.box(s.w - 0.3, 0.16, s.d - 0.3, WOOD2, [0, 0.6, 0]); for (let i = 0; i < 4; i++) p.box(s.w / 4 - 0.02, 0.14, s.d, i % 2 ? '#d3a868' : '#c99b5a', [(i - 1.5) * s.w / 4, 0.71, 0], undefined, 0.3); break;
      default: return null;
    }
    g.add(p.mesh()); return g;
  },
};
