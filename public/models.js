// Modelos provisionales originales, hechos con primitivas.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const mats = new Map();
export const mat = (c, e = 0) => {
  const k = c + e;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, emissive: c, emissiveIntensity: e }));
  return mats.get(k);
};
const geos = new Map();
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
const mesh = (g, c, x = 0, y = 0, z = 0, e = 0) => {
  const m = new THREE.Mesh(g, mat(c, e)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
};
export const ball = (r, c, x, y, z, e) => mesh(geo('b' + r, () => new THREE.SphereGeometry(r, 20, 14)), c, x, y, z, e);
export const box = (w, h, d, c, x, y, z, e) => mesh(geo(`x${w},${h},${d}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * 0.22)), c, x, y, z, e);
export const cyl = (a, b, h, c, x, y, z, e) => mesh(geo(`c${a},${b},${h}`, () => new THREE.CylinderGeometry(a, b, h, 18)), c, x, y, z, e);
const group = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

export function person(color, { hood = true, scale = 1 } = {}) {
  const skin = '#ffd9b0';
  const footL = ball(0.13, '#4a3427', -0.15, 0.1, 0.05), footR = ball(0.13, '#4a3427', 0.15, 0.1, 0.05);
  const handL = ball(0.14, skin, -0.42, 0.55, 0.12), handR = ball(0.14, skin, 0.42, 0.55, 0.12);
  const body = group(cyl(0.2, 0.4, 0.65, color, 0, 0.47, 0), cyl(0.33, 0.35, 0.08, '#FFC857', 0, 0.42, 0));
  const head = group(ball(0.38, skin, 0, 1.08, 0.06));
  if (hood) { const h = ball(0.44, color, 0, 1.14, -0.08); const tip = cyl(0.02, 0.2, 0.34, color, 0, 1.55, -0.24); tip.rotation.x = -0.6; head.add(h, tip); }
  else head.add(ball(0.2, '#6b4a35', 0, 1.42, -0.02));
  for (const s of [-1, 1]) head.add(ball(0.1, '#ffffff', s * 0.14, 1.12, 0.38), ball(0.055, '#20142f', s * 0.14, 1.12, 0.47));
  const g = group(body, head, footL, footR, handL, handR);
  g.scale.setScalar(scale);
  g.userData = { body, head, footL, footR, handL, handR };
  return g;
}

export const chicken = () => {
  const beak = cyl(0.01, 0.06, 0.14, '#FFA53D', 0, 0.55, 0.3); beak.rotation.x = Math.PI / 2;
  return group(ball(0.26, '#ffffff', 0, 0.3, 0), ball(0.16, '#ffffff', 0, 0.55, 0.14), beak, ball(0.07, '#EF5350', 0, 0.71, 0.12),
    ball(0.12, '#f3e6e0', 0, 0.4, -0.24), ball(0.03, '#20142f', -0.1, 0.6, 0.25), ball(0.03, '#20142f', 0.1, 0.6, 0.25));
};

export function item(k) {
  switch (k) {
    case 'turnip': return group(ball(0.24, '#e27bd0', 0, 0.12, 0), cyl(0.1, 0.03, 0.3, '#56D6A0', 0, 0.42, 0));
    case 'chopped': return group(cyl(0.3, 0.22, 0.12, '#FFF1D0', 0, 0.06, 0), ball(0.1, '#e27bd0', -0.1, 0.16, 0), ball(0.1, '#56D6A0', 0.1, 0.16, 0.04), ball(0.1, '#e27bd0', 0, 0.16, -0.12));
    case 'egg': return group(ball(0.2, '#fff3c4', 0, 0.12, 0, 0.35));
    case 'meal': return group(cyl(0.34, 0.2, 0.22, '#EF5350', 0, 0.1, 0), cyl(0.29, 0.29, 0.05, '#FFC857', 0, 0.2, 0, 0.3), ball(0.08, '#56D6A0', 0.08, 0.24, 0));
    case 'burnt': return group(cyl(0.34, 0.2, 0.22, '#55505c', 0, 0.1, 0), ball(0.18, '#17131c', 0, 0.22, 0));
    case 'wax': return group(box(0.42, 0.26, 0.3, '#ffe9a8', 0, 0.1, 0));
    case 'candle': return group(cyl(0.1, 0.12, 0.42, '#fff7e0', 0, 0.2, 0), ball(0.08, '#FFA53D', 0, 0.49, 0, 1.4));
    case 'amulet': { const r = new THREE.Mesh(geo('amulet', () => new THREE.TorusGeometry(0.2, 0.05, 8, 20)), mat('#FFC857')); r.position.y = 0.3; r.castShadow = true; return group(r, ball(0.1, '#56D6A0', 0, 0.1, 0.02, 0.4)); }
    case 'robe': return group(cyl(0.14, 0.32, 0.5, '#9254DE', 0, 0.26, 0), cyl(0.25, 0.27, 0.07, '#FFC857', 0, 0.22, 0));
    case 'coin': { const c = cyl(0.2, 0.2, 0.06, '#FFC857', 0, 0.2, 0, 0.5); c.rotation.x = Math.PI / 2; return group(c); }
    case 'stain': { // charco plano, pegado al suelo
      const g = group(...[[0.42, 0, 0], [0.27, 0.36, 0.14], [0.23, -0.35, 0.18], [0.21, 0.08, -0.38], [0.1, -0.52, -0.2], [0.08, 0.5, -0.28]].map(([r, x, z], i) => cyl(r, r, 0.03, '#3d5226', x, i * 0.002, z)),
        cyl(0.2, 0.2, 0.03, '#6f8f35', -0.08, 0.014, 0.05), cyl(0.09, 0.09, 0.03, '#6f8f35', 0.33, 0.016, 0.13));
      for (const m of g.children) m.castShadow = false;
      return g;
    }
  }
  return group(ball(0.2, '#ffffff'));
}

export function frog() {
  const c = '#56D6A0';
  const g = group(ball(0.5, c, 0, 0.42, 0), ball(0.36, '#d9ffe9', 0, 0.36, 0.22), ball(0.2, c, -0.45, 0.16, 0.2), ball(0.2, c, 0.45, 0.16, 0.2));
  for (const s of [-1, 1]) g.add(ball(0.19, c, s * 0.26, 0.9, 0.12), ball(0.13, '#ffffff', s * 0.26, 0.95, 0.22), ball(0.07, '#20142f', s * 0.26, 0.95, 0.32));
  g.add(cyl(0.22, 0.26, 0.16, '#FFC857', 0, 1.02, -0.08, 0.5));
  return g;
}

export function station(s) {
  const wood = '#a8693f', top = '#d79a5f';
  const base = (h, a = wood, b = top) => group(box(s.w - 0.1, h, s.d - 0.1, a, 0, h / 2, 0), box(s.w, 0.16, s.d, b, 0, h, 0));
  let g;
  switch (s.type) {
    case 'garden': {
      g = group(box(s.w, 0.4, s.d, wood, 0, 0.2, 0), box(s.w - 0.25, 0.2, s.d - 0.25, '#5a3a2b', 0, 0.36, 0));
      const plant = group(...[[-0.35, -0.3], [0.35, -0.3], [0, 0.05], [-0.35, 0.4], [0.35, 0.4]].map(([x, z]) => group(ball(0.15, '#e27bd0', x, 0.05, z), cyl(0.13, 0.03, 0.35, '#56D6A0', x, 0.3, z))));
      plant.position.y = 0.45; g.add(plant); g.userData.plant = plant; break;
    }
    case 'trash': g = group(cyl(0.5, 0.4, 0.8, '#7c8796', 0, 0.4, 0), cyl(0.42, 0.42, 0.06, '#20142f', 0, 0.79, 0)); break;
    case 'board': { g = base(0.7); const k = box(0.1, 0.06, 0.5, '#e6edf5', 0.48, 0.84, 0); g.add(box(0.85, 0.08, 0.7, '#FFF1D0', -0.05, 0.82, 0), k); break; }
    case 'pot': {
      g = base(0.7, '#5b5470', '#7a7194');
      const glow = cyl(0.42, 0.42, 0.06, '#ff7a3d', 0, 0.8, 0, 1); g.add(glow, cyl(0.45, 0.36, 0.45, '#3a3350', 0, 1.02, 0)); g.userData.glow = glow; break;
    }
    case 'wax': g = base(0.6); g.add(box(0.42, 0.26, 0.3, '#ffe9a8', -0.3, 0.8, 0), box(0.42, 0.26, 0.3, '#ffe9a8', 0.25, 0.8, 0.1), box(0.42, 0.26, 0.3, '#ffe9a8', 0, 1.04, 0)); break;
    case 'factory': g = base(0.7, '#7a4fb0', '#9254DE'); g.add(cyl(0.16, 0.2, 0.7, '#5b5470', 0.45, 1.05, -0.3)); break;
    case 'shop': g = base(0.75, '#c23f3d', '#FFF1D0'); g.add(box(s.w, 0.14, 0.7, '#EF5350', 0, 1.75, -0.2), cyl(0.05, 0.05, 1, wood, -0.55, 1.25, -0.4), cyl(0.05, 0.05, 1, wood, 0.55, 1.25, -0.4)); break;
    case 'altar': {
      g = group(box(s.w, 0.35, s.d, '#4b3570', 0, 0.17, 0), box(s.w - 0.5, 0.35, s.d - 0.5, '#6b4aa3', 0, 0.5, 0));
      const f = frog(); f.position.y = 0.65; g.add(f); g.userData.frog = f;
      g.userData.candles = [-0.75, 0, 0.75].map((x) => { const c = item('candle'); c.position.set(x, 0.35, 0.85); c.visible = false; g.add(c); return c; }); break;
    }
    default: g = base(0.7);
  }
  g.position.set(s.x, 0, s.z);
  return g;
}
