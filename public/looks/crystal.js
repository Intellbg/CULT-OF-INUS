// Santuario de Cristal: el aspecto del templo. Piedra lila, rocas moradas y cristales turquesa.
import * as THREE from 'three';
import { dice, pile, rug, shine } from './kit.js';

const FLOOR = ['#a3a0e6', '#9995dd', '#aca9ec', '#918dd5'], ROCK = ['#6d5a9c', '#7a67ab', '#625090', '#8573b5'];
const SAND = '#f0d9b0', SAND2 = '#d9b98a', TEAL = ['#4fe0cf', '#7df0e0', '#2fc4b8'], FRAME = '#54427f';

/** Grupo de cristales. `k`: tamaño */
function cluster(p, [x, y, z], k, rnd) {
  for (const [dx, dz, h, r, lean] of [[0, 0, 1, 0.17, 0], [-0.24, 0.05, 0.68, 0.13, 0.32], [0.25, 0.04, 0.74, 0.13, -0.3], [-0.08, 0.2, 0.46, 0.1, 0.12], [0.14, 0.2, 0.4, 0.09, -0.14]]) {
    const H = h * k, R = r * k, col = TEAL[Math.floor(rnd() * 3)], rot = [0.12, rnd() * 3, lean], up = new THREE.Vector3(0, 1, 0).applyEuler(new THREE.Euler(...rot));
    const on = (t) => [x + dx * k + up.x * t, y + up.y * t, z + dz * k + up.z * t];
    p.cyl(R, R * 0.8, H, col, on(H / 2), 6, rot); p.cyl(0, R, R * 1.7, TEAL[1], on(H + R * 0.85), 6, rot);
  }
}
/** Trozo de vidriera entre dos ángulos y dos distancias, en un arco de rx por ry */
function pane(a, b, r0, r1, rx, ry) {
  const s = new THREE.Shape(), pt = (t, r) => [Math.cos(t) * r * rx, Math.sin(t) * r * ry];
  s.moveTo(...pt(a, r0)); for (let i = 0; i <= 6; i++) s.lineTo(...pt(a + (b - a) * i / 6, r1)); for (let i = 6; i >= 0; i--) s.lineTo(...pt(a + (b - a) * i / 6, r0));
  return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
}
const arch = (rx, ry, depth) => { const s = new THREE.Shape(); s.moveTo(-rx, 0); for (let i = 0; i <= 24; i++) { const t = Math.PI * (1 - i / 24); s.lineTo(Math.cos(t) * rx, Math.sin(t) * ry); } return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); };

/** Una pieza de cristales, apagada o encendida: las vidrieras se compran, así que se dibujan dos veces */
function panes(p, colors) {
  const pick = (i) => colors[i % colors.length], back = [0, 0.42, -7.62], RX = 2.75, RY = 1.42;
  const N = 9; for (let i = 0; i < N; i++) { const w = Math.PI / N, a = i * w + 0.03, b = (i + 1) * w - 0.03; p.add(pane(a, b, 0.66, 0.95, RX, RY), pick(i), back); if (i < N) p.add(pane(a + 0.02, b - 0.02, 0.3, 0.62, RX, RY), pick(i + 1), back); }
  for (const s of [-1, 1]) { // ventanas de los lados, giradas hacia la cámara
    const put = (w, h, x, y, i) => { const g = new THREE.BoxGeometry(w, h, 0.05); g.translate(x, y, 0.1); p.add(g, pick(i), [s * 6.98, 0.55, -3.6], [0, -s * 0.75, 0]); };
    for (let k = 0; k < 6; k++) put(0.3, 0.38, k % 2 ? 0.175 : -0.175, 0.32 + Math.floor(k / 2) * 0.43, k);
    const top = arch(0.33, 0.36, 0.05); top.translate(0, 1.4, 0.08); p.add(top, pick(1), [s * 6.98, 0.55, -3.6], [0, -s * 0.75, 0]);
  }
}

const diamond = (x, cx, cy, r) => { x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r * 0.8, cy); x.lineTo(cx, cy + r); x.lineTo(cx - r * 0.8, cy); x.closePath(); x.stroke(); };
/** Alfombra con doble borde y adornos en las esquinas */
const bordered = (base, line, inner) => (x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h); x.strokeStyle = line; x.lineWidth = 5; x.strokeRect(12, 12, w - 24, h - 24);
  x.lineWidth = 3; x.globalAlpha = 0.65; x.strokeRect(24, 24, w - 48, h - 48); x.globalAlpha = 1;
  for (const cx of [48, w - 48]) for (const cy of [48, h - 48]) { diamond(x, cx, cy, 15); diamond(x, cx, cy, 6); }
  inner?.(x, w, h);
};

export const crystal = {
  altar: ['#7d78b8', '#9f9ad8'], // piedra del altar: base y escalón

  shell(g, r, door) {
    const [W, D] = r.size, { hx, hz } = r, rnd = dice(77), pick = (l) => l[Math.floor(rnd() * l.length)], p = pile(), gem = pile();
    p.box(W + 2.5, 1, D + 2.3, '#3b2b5c', [0, -0.66, 0], undefined, 0.3);
    p.box(W, 0.06, D, '#6d66a8', [0, -0.07, 0], undefined, 0.1); // juntas entre las losas
    for (let j = 0; j < D; j++) for (let x = -hx; x < hx - 0.01;) { // losas de anchos distintos, como un muro de ladrillo
      const left = hx - x, w = left < 2.1 ? left : Math.min(left - 0.8, 1 + Math.floor(rnd() * 4) * 0.35);
      p.box(w - 0.05, 0.1, 0.95, pick(FLOOR), [x + w / 2, -0.05, j + 0.5 - hz], undefined, 0.3); x += w;
    }
    for (const side of ['left', 'right', 'back', 'front']) {
      const flat = side === 'back' || side === 'front', s = side === 'left' || side === 'back' ? -1 : 1, edge = (flat ? hz : hx) * s, end = flat ? hx + 0.9 : hz + 0.3;
      const tall = { back: 1.35, front: 0.42 }[side] ?? 1.05, put = (u, out) => (flat ? [u, edge + out * s] : [edge + out * s, u]);
      const wall = (from, to) => {
        const len = to - from; if (len < 0.2) return;
        const [x, z] = put((from + to) / 2, 0.42); p.box(flat ? len : 0.6, tall * 0.8, flat ? 0.6 : len, '#4f3f78', [x, tall * 0.4 - 0.1, z], undefined, 0.1);
        const n = Math.max(1, Math.round(len / 0.95)), step = len / n;
        for (let i = 0; i < n; i++) for (const row of [0, 1]) { // dos filas: la de fuera, más alta
          const w = step * (1.02 + rnd() * 0.16), h = tall * (row ? 0.95 + rnd() * 0.35 : 0.6 + rnd() * 0.25), [a, b] = put(from + step * (i + 0.5 + (row ? 0.12 : 0)), row ? 0.86 : 0.42);
          p.rock(flat ? w : 0.72, h, flat ? 0.72 : w, pick(ROCK), [a, -0.12, b], rnd);
        }
      };
      let from = -end;
      for (const u of r.doors.filter((d) => d.side === side).map((d) => (flat ? d.x : d.z)).sort((a, b) => a - b)) {
        wall(from, u - door - 0.2); from = u + door + 0.2;
        for (const k of [-1, 1]) { // jambas de piedra clara
          const [x, z] = put(u + k * (door + 0.1), 0.4), h = side === 'front' ? 0.62 : 1.5;
          p.box(flat ? 0.36 : 0.85, h, flat ? 0.85 : 0.36, SAND, [x, h / 2 - 0.1, z]); p.box(flat ? 0.46 : 0.95, 0.16, flat ? 0.95 : 0.46, SAND2, [x, h - 0.12, z]);
        }
      }
      wall(from, end);
    }
    for (const d of r.doors) { // umbral
      const long = door * 2 - 0.2, x = d.x - d.dx * 0.3, z = d.z - d.dz * 0.3;
      p.box(d.dx ? 1.5 : long, 0.07, d.dx ? long : 1.5, SAND, [x, 0.01, z], undefined, 0.3);
      p.box(d.dx ? 1.15 : long - 0.3, 0.02, d.dx ? long - 0.3 : 1.15, SAND2, [x, 0.045, z], undefined, 0.3); p.box(d.dx ? 1.05 : long - 0.4, 0.02, d.dx ? long - 0.4 : 1.05, SAND, [x, 0.05, z], undefined, 0.3);
    }
    for (const s of [-1, 1]) { cluster(gem, [s * (hx + 0.55), 0.3, hz + 0.3], 0.85, rnd); cluster(gem, [s * (hx + 0.45), 0.95, -hz - 0.25], 1, rnd); cluster(gem, [s * (hx + 0.7), 0.75, 0.2], 0.55, rnd); }
    for (const s of [-1, 1]) cluster(gem, [s * 3.75, 1, -hz - 0.4], 0.55, rnd);
    g.add(p.mesh(), gem.mesh(shine('#1fb5a8', 0.45)));
  },

  /** Alfombras, asientos de la catequesis y velas: en los mismos sitios que siempre */
  furnish(g) {
    g.add(rug(8, 2.6, [0, 0.005, -5.6], bordered('#4c2260', '#b06cc4')));
    g.add(rug(1.4, 9, [0, 0.006, 2.6], (x, w, h) => {
      x.fillStyle = '#5a2264'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c06cc8'; x.lineWidth = 5; for (const k of [12, w - 12]) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, h); x.stroke(); }
      x.lineWidth = 4; for (let i = 0; i < 5; i++) { const y = h * (i + 0.5) / 5; diamond(x, w / 2, y, 34); diamond(x, w / 2, y, 16); }
    }));
    for (const s of [-1, 1]) g.add(rug(3.6, 3, [s * 2.55, 0.005, 5], bordered('#33698f', '#86cbe6'))); // donde espera la gente que llega
    g.add(rug(4.2, 1.9, [4.2, 0.005, 1.3], bordered('#33508f', '#7f9fe0'))); // catequesis
    const p = pile(), fire = pile();
    for (const x of [2.9, 4.2, 5.5]) { p.box(0.92, 0.1, 0.82, '#ffc23a', [x, 0.07, 1.3], undefined, 0.45); p.box(0.66, 0.04, 0.56, '#ffd873', [x, 0.115, 1.3], undefined, 0.45); }
    for (const x of [-5.4, 5.4]) for (const z of [-6.4, -5.2]) {
      p.cyl(0.3, 0.36, 0.2, '#54427f', [x, 0.1, z], 6); p.cyl(0.13, 0.15, 0.55, '#fff0d2', [x, 0.45, z]); p.cyl(0.08, 0.09, 0.3, '#ffe6bd', [x + (x < 0 ? 0.19 : -0.19), 0.33, z + 0.08]);
      fire.ball(0.09, '#ffc14d', [x, 0.82, z]); fire.ball(0.055, '#fff0b0', [x, 0.9, z]); fire.ball(0.055, '#ffc14d', [x + (x < 0 ? 0.19 : -0.19), 0.54, z + 0.08]);
    }
    g.add(p.mesh(), fire.mesh(shine('#ff9a2e', 1.2), false));
  },

  /** Cojín de un fiel */
  cushion(x, z) {
    const p = pile(); p.box(1.2, 0.12, 0.86, '#8f3279', [0, 0, 0], undefined, 0.45); p.box(0.94, 0.05, 0.62, '#b0489a', [0, 0.05, 0], undefined, 0.45);
    const m = p.mesh(); m.position.set(x, 0.06, z); return m;
  },

  /** Vidriera del fondo y ventanas de los lados. Se ven apagadas; devuelve lo que se enciende al comprarlas */
  glass(g) {
    const p = pile(), off = pile(), on = pile(), rim = new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => { const t = Math.PI * i / 16; return new THREE.Vector3(Math.cos(t) * 2.85, Math.sin(t) * 1.52, 0); }));
    p.add(arch(2.85, 1.52, 0.12), FRAME, [0, 0.4, -7.76]); p.add(new THREE.TubeGeometry(rim, 40, 0.13, 8), '#8573b5', [0, 0.4, -7.66]); p.box(6, 0.22, 0.4, '#8573b5', [0, 0.36, -7.66]);
    for (const s of [-1, 1]) {
      const turn = [0, -s * 0.75, 0], at = [s * 6.98, 0.55, -3.6], base = new THREE.BoxGeometry(0.86, 1.45, 0.14), top = arch(0.43, 0.48, 0.14); base.translate(0, 0.72, 0); top.translate(0, 1.42, -0.07);
      p.add(base, '#8573b5', at, turn); p.add(top, '#8573b5', at, turn);
    }
    panes(off, ['#2f5f6c', '#37707b', '#29535f']); panes(on, TEAL);
    const lit = on.mesh(shine('#2fe0cc', 0.75), false); lit.position.set(0, 0, 0.015);
    for (const [x, z, w] of [[0, -3.6, 3.4], [-5, -2.6, 1.3], [5, -2.6, 1.3]]) { // luz de color en el suelo
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), new THREE.MeshBasicMaterial({ color: '#5ff5e2', transparent: true, opacity: 0.16, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.scale.set(w, 0.8, 1); m.position.set(x, 0.045, z); lit.add(m);
    }
    lit.visible = false; g.add(p.mesh(), off.mesh(), lit); return lit;
  },
};
