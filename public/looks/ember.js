// Taller de Ascuas: el aspecto del taller. Tablas de madera, piedra ciruela, cobre, engranajes y una fragua encendida.
import * as THREE from 'three';
import { arched, dice, lantern, pile, rug, shine, sides, steps } from './kit.js';

const PLANK = ['#8f5d40', '#85553a', '#996647', '#8a5a3f'], STONE = ['#57406b', '#614979', '#4e3960'], STONE2 = '#7b6296', CREAM = '#e0c08e', CREAM2 = '#bf9663';
const WOOD = '#8a5532', WOOD2 = '#a86b3f', DARK = '#4a2d24', IRON = '#454155', IRON2 = '#5d5872', COPPER = '#cf6f3c', BRASS = '#e2a33a', PLUM = '#6a3f8c', WAX = '#ffdf94';
const AMBER = ['#ffb64a', '#ffc766', '#ffd98a'];
const lit = () => new THREE.MeshBasicMaterial({ vertexColors: true });

/** Engranaje de pie, mirando hacia delante */
function gear(p, x, y, z, r, color, n = 9) {
  p.add(new THREE.TorusGeometry(r * 0.68, r * 0.17, 6, 20), color, [x, y, z]); p.cyl(r * 0.2, r * 0.2, r * 0.36, color, [x, y, z], 10, [Math.PI / 2, 0, 0]);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.box(r * 0.28, r * 0.24, r * 0.3, color, [x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, z], [0, 0, a]); }
  for (const a of [0, Math.PI / 2]) p.box(r * 1.3, r * 0.14, r * 0.16, color, [x, y, z], [0, 0, a + 0.4]);
}
/** Mesa de trabajo: patas, balda y tablero, a la altura `h` */
function desk(p, w, d, h, top) {
  for (const a of [-1, 1]) for (const b of [-1, 1]) { p.box(0.17, h - 0.08, 0.17, DARK, [a * (w / 2 - 0.12), (h - 0.08) / 2, b * (d / 2 - 0.12)]); p.box(0.2, 0.08, 0.2, COPPER, [a * (w / 2 - 0.12), 0.05, b * (d / 2 - 0.12)]); }
  p.box(w - 0.12, 0.3, d - 0.14, WOOD2, [0, h - 0.22, 0], undefined, 0.1); p.box(w - 0.3, 0.07, d - 0.2, WOOD, [0, 0.2, 0]);
  p.box(w, 0.16, d, top, [0, h, 0], undefined, 0.3); p.box(0.2, 0.05, 0.05, BRASS, [0, h - 0.2, d / 2 - 0.05]);
}

export const ember = {
  shell(g, r, door) {
    const [W, D] = r.size, { hx, hz } = r, rnd = dice(67), pick = (l) => l[Math.floor(rnd() * l.length)], p = pile(), glass = pile(), fire = pile(), glow = pile();
    p.box(W + 2.5, 1, D + 2.3, '#33213f', [0, -0.66, 0], undefined, 0.3);
    p.box(W, 0.06, D, '#4d2f22', [0, -0.07, 0], undefined, 0.1); // juntas
    for (let j = 0; j < D * 2; j++) for (let x = -hx; x < hx - 0.01;) { // tablas de largos distintos, con sus clavos
      const left = hx - x, w = left < 3 ? left : Math.min(left - 1.2, 1.5 + rnd() * 1.6), z = j / 2 + 0.25 - hz;
      p.box(w - 0.03, 0.1, 0.47, pick(PLANK), [x + w / 2, -0.05, z], undefined, 0.15); for (const k of [x + 0.12, x + w - 0.12]) p.cyl(0.022, 0.022, 0.01, '#5a3828', [k, 0.003, z], 6); x += w;
    }
    const TALL = { back: 1.2, front: 0.34 };
    sides(r, door, (from, to, { side, flat, at }) => { // piedra ciruela con remate claro y grapas de cobre
      const len = to - from, tall = TALL[side] ?? 0.85; if (len < 0.2) return;
      for (const row of side === 'back' ? [0, 1] : [0]) { const n = Math.max(1, Math.round(len / 1.05)), step = len / n, h = side === 'back' ? tall / 2 : tall; for (let i = 0; i < n; i++) { const [x, z] = at(from + step * (i + 0.5), 0.5); p.box(flat ? step - 0.03 : 0.86, h - 0.02, flat ? 0.86 : step - 0.03, pick(STONE), [x, h * (row + 0.5) - 0.1, z], undefined, 0.14); } }
      const m = Math.max(1, Math.round(len / 2.4)), wide = len / m;
      for (let i = 0; i < m; i++) { const [x, z] = at(from + wide * (i + 0.5), 0.5); p.box(flat ? wide - 0.02 : 1, 0.22, flat ? 1 : wide - 0.02, i % 2 ? '#735a8e' : STONE2, [x, tall - 0.02, z], undefined, 0.25); }
      for (let i = 1; i < m; i++) { const [x, z] = at(from + wide * i, 0.5); p.box(flat ? 0.16 : 1.04, 0.26, flat ? 1.04 : 0.16, COPPER, [x, tall - 0.02, z], undefined, 0.2); }
      const [x, z] = at((from + to) / 2, 0.06); p.box(flat ? len : 0.12, 0.16, flat ? 0.12 : len, DARK, [x, 0.05, z], undefined, 0.3);
    }, (u, { side, flat, at }) => {
      const [x, z] = at(u, 0.45), h = side === 'front' ? 0.6 : 1.4;
      p.box(flat ? 0.38 : 0.95, h, flat ? 0.95 : 0.38, WOOD2, [x, h / 2 - 0.1, z]); p.box(flat ? 0.48 : 1.05, 0.16, flat ? 1.05 : 0.48, COPPER, [x, h - 0.12, z]);
    });
    steps(p, r, door, '#b98d5f', '#94693f');
    for (const s of [-1, 1]) { // torres de las esquinas con tapa de cobre, y faroles
      p.turned([[0.95, -0.1], [0.9, 0.6], [0.9, 1.25], [1.02, 1.33], [1, 1.45], [0, 1.47]], STONE2, [s * (hx + 0.35), 0, -hz - 0.35]);
      p.turned([[0.7, 1.45], [0.62, 1.6], [0.3, 1.78], [0, 1.82]], COPPER, [s * (hx + 0.35), 0, -hz - 0.35]); p.ball(0.1, BRASS, [s * (hx + 0.35), 1.86, -hz - 0.35]);
      p.turned([[0.85, -0.1], [0.82, 0.3], [0.9, 0.4], [0.84, 0.52], [0, 0.54]], STONE2, [s * (hx + 0.35), 0, hz + 0.35]); p.cyl(0.5, 0.56, 0.08, COPPER, [s * (hx + 0.35), 0.56, hz + 0.35], 20);
      lantern(p, fire, s * (hx + 0.42), -hz + 1.25);
    }
    // encima del muro derecho: leña y caja de piezas
    for (const [a, y] of [[0, 1.05], [0.26, 1.05], [0.52, 1.05], [0.13, 1.27], [0.39, 1.27]]) { p.cyl(0.13, 0.13, 0.8, WOOD, [hx + 0.5, y, 0.1 + a], 10, [0, 0, Math.PI / 2]); p.cyl(0.1, 0.1, 0.82, '#d9a56c', [hx + 0.5, y, 0.1 + a], 10, [0, 0, Math.PI / 2]); }
    p.box(0.7, 0.42, 0.6, WOOD2, [hx + 0.5, 1.13, 1.9]); p.box(0.56, 0.06, 0.46, DARK, [hx + 0.5, 1.34, 1.9]); gear(p, hx + 0.42, 1.48, 1.86, 0.2, BRASS, 8); p.cyl(0.05, 0.05, 0.5, IRON2, [hx + 0.62, 1.42, 1.95], 8, [0.3, 0, 0.5]);

    for (const x of [-4.4, -1.95, 5.75]) arched(p, glass, x, -hz, 1.0, AMBER);
    { // fragua, metida en el muro: no ocupa sitio
      const x = 1.65, f = -hz + 0.02;
      p.box(1.5, 1.55, 0.95, STONE2, [x, 0.72, f - 0.45], undefined, 0.08); p.box(1.66, 0.16, 1.05, CREAM2, [x, 1.5, f - 0.44]); p.box(0.95, 0.6, 0.75, STONE[1], [x, 1.84, f - 0.5], undefined, 0.12); p.box(1.1, 0.14, 0.88, COPPER, [x, 2.16, f - 0.5]);
      const mouth = (a, h) => { const s = new THREE.Shape(); s.moveTo(-a, 0); s.lineTo(-a, h); s.absarc(0, h, a, Math.PI, 0, true); s.lineTo(a, 0); return s; };
      const put = (to, a, h, y, z, c, depth) => to.add(new THREE.ExtrudeGeometry(mouth(a, h), { depth, bevelEnabled: false }), c, [x, y, z]);
      put(p, 0.58, 0.5, 0.12, f - 0.01, CREAM, 0.08); put(p, 0.46, 0.5, 0.16, f + 0.05, '#2a1822', 0.03);
      put(glow, 0.36, 0.2, 0.18, f + 0.07, '#ff7a2e', 0.03); put(glow, 0.22, 0.14, 0.18, f + 0.09, '#ffc04a', 0.03); put(glow, 0.1, 0.1, 0.18, f + 0.11, '#fff0b0', 0.03);
      for (const k of [-0.24, 0, 0.24]) p.cyl(0.025, 0.025, 0.42, IRON, [x + k, 0.35, f + 0.16], 6);
      p.box(1.05, 0.07, 0.1, IRON, [x, 0.16, f + 0.13]);
      gear(p, x - 0.2, 1.83, f - 0.08, 0.25, BRASS); gear(p, x + 0.22, 1.88, f - 0.08, 0.17, COPPER, 7);
    }
    g.add(p.mesh(), glass.mesh(shine('#ff9a2e', 0.5), false), fire.mesh(shine('#ff9a2e', 0.9), false), glow.mesh(lit(), false));
  },

  /** Alfombra: donde siempre, solo adorno */
  furnish(g) {
    g.add(rug(6, 2.2, [0, 0.005, 0.6], (x, w, h) => {
      x.fillStyle = '#4b2a63'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d99a3f'; x.lineWidth = 6; x.strokeRect(14, 14, w - 28, h - 28); x.lineWidth = 3; x.globalAlpha = 0.6; x.strokeRect(28, 28, w - 56, h - 56); x.globalAlpha = 1;
      const wheel = (cx, cy, r, n) => { x.lineWidth = r * 0.22; x.beginPath(); x.arc(cx, cy, r * 0.72, 0, 7); x.stroke(); x.beginPath(); x.arc(cx, cy, r * 0.22, 0, 7); x.stroke(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; x.lineWidth = r * 0.28; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); x.lineTo(cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05); x.stroke(); } };
      x.globalAlpha = 0.85; wheel(w / 2, h / 2, 62, 12); for (const k of [-1, 1]) wheel(w / 2 + k * 150, h / 2, 36, 9);
      for (const cx of [56, w - 56]) for (const cy of [56, h - 56]) { x.fillStyle = '#d99a3f'; x.beginPath(); x.moveTo(cx, cy - 15); x.lineTo(cx + 11, cy); x.lineTo(cx, cy + 15); x.lineTo(cx - 11, cy); x.fill(); } x.globalAlpha = 1;
    }));
  },

  /** Banco de amuletos o telar, con el centro en (0, 0). El amuleto y la túnica de muestra los pone la pantalla, a 0,78 m */
  bench(id, { w, d }) {
    const p = pile(); desk(p, w, d, 0.7, id === 'amulet' ? '#6f9c8c' : '#8a5fb0');
    if (id === 'amulet') { // cofre con gemas, lupa y pinzas
      p.box(0.5, 0.2, 0.4, WOOD, [-0.5, 0.88, 0]); p.box(0.4, 0.04, 0.3, DARK, [-0.5, 0.98, 0]); p.box(0.52, 0.06, 0.06, BRASS, [-0.5, 0.88, 0.2]);
      for (const [x, z, c] of [[-0.62, -0.04, '#5fe0d0'], [-0.5, 0.05, '#ffc857'], [-0.38, -0.05, '#e27bd0']]) p.add(new THREE.OctahedronGeometry(0.085), c, [x, 1.03, z], [0.3, x, 0], true);
      p.add(new THREE.TorusGeometry(0.11, 0.025, 6, 16), BRASS, [0.02, 0.8, 0.28], [Math.PI / 2, 0, 0]); p.box(0.05, 0.04, 0.2, DARK, [0.02, 0.8, 0.46]); p.box(0.04, 0.03, 0.34, IRON2, [0.05, 0.8, -0.25], [0, 0.6, 0]);
    } else { // telar: postes, rodillos, hilos y tela a medio tejer
      for (const k of [-1, 1]) { p.box(0.13, 1.3, 0.14, WOOD, [k * 0.8, 1.4, -0.3]); p.ball(0.08, BRASS, [k * 0.8, 2.08, -0.3]); }
      p.cyl(0.08, 0.08, 1.8, WOOD2, [0, 1.95, -0.3], 12, [0, 0, Math.PI / 2]); p.cyl(0.06, 0.06, 1.6, WOOD2, [0, 0.92, -0.3], 12, [0, 0, Math.PI / 2]);
      for (let i = 0; i < 15; i++) p.box(0.025, 0.95, 0.025, '#e9d3f5', [(i - 7) * 0.093, 1.42, -0.3]);
      ['#7f4bb0', '#9a63cc', '#7f4bb0', '#e2a33a', '#7f4bb0', '#9a63cc'].forEach((c, i) => p.box(1.38, 0.1, 0.05, c, [0, 1 + i * 0.1, -0.28], undefined, 0.1));
      for (const [x, c] of [[-0.85, '#e27bd0'], [0.85, '#5fc4d8']]) { p.cyl(0.1, 0.1, 0.18, c, [x, 0.88, 0.25], 14); p.cyl(0.13, 0.13, 0.03, WOOD, [x, 0.98, 0.25], 14); }
    }
    return p.mesh();
  },

  /** Hueco de lo que aún no se ha comprado: suelo marcado, postes de cobre y cuerda */
  rope({ w, d }) {
    const p = pile(), a = w / 2 - 0.08, b = d / 2 - 0.08; p.box(w, 0.05, d, DARK, [0, 0.025, 0]); p.box(w - 0.16, 0.02, d - 0.16, '#6b452f', [0, 0.05, 0]);
    for (const i of [-1, 1]) {
      p.box(a * 2, 0.05, 0.05, '#c23a56', [0, 0.5, i * b]); p.box(0.05, 0.05, b * 2, '#c23a56', [i * a, 0.5, 0]);
      for (const j of [-1, 1]) { p.cyl(0.05, 0.08, 0.62, COPPER, [i * a, 0.31, j * b], 10); p.ball(0.075, BRASS, [i * a, 0.66, j * b]); }
    }
    return p.mesh();
  },

  /** Mesa de la cera y molde de velas, con las alturas de siempre */
  station(s) {
    const g = new THREE.Group(), p = pile();
    if (s.type === 'wax') { desk(p, s.w, s.d, 0.6, CREAM); for (const [x, y, z, c] of [[-0.3, 0.8, 0, WAX], [0.25, 0.8, 0.1, '#ffd578'], [0, 1.04, 0, '#ffe7ab']]) { p.box(0.44, 0.24, 0.32, c, [x, y, z]); p.box(0.1, 0.25, 0.33, PLUM, [x, y, z]); } }
    else if (s.type === 'factory') { // moldes delante; caldero de cobre y chimenea detrás
      desk(p, s.w, s.d, 0.7, IRON2);
      p.cyl(0.15, 0.2, 0.62, COPPER, [0.45, 1.08, -0.3], 14); p.cyl(0.2, 0.17, 0.08, BRASS, [0.45, 1.41, -0.3], 14); p.cyl(0.13, 0.13, 0.02, '#2a1822', [0.45, 1.455, -0.3], 14);
      p.turned([[0.12, 0.78], [0.21, 0.86], [0.2, 1.02], [0.23, 1.05], [0.17, 1.06]], COPPER, [-0.38, 0, -0.3], 16); p.cyl(0.18, 0.18, 0.02, WAX, [-0.38, 1.03, -0.3], 14);
      for (const x of [-0.5, 0.5]) p.cyl(0.07, 0.07, 0.03, IRON, [x, 0.79, 0.35], 10);
    } else return null;
    g.add(p.mesh()); return g;
  },
};
