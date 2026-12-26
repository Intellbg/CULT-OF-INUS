// Piezas para los aspectos de las zonas. Junta muchas formas de colores en un solo dibujo: así el juego va ligero.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/** Azar que siempre da lo mismo: la zona se ve igual en todos los ordenadores */
export const dice = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const stone = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
const c = new THREE.Color(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eu = new THREE.Euler(), at = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);

/** Un montón de piezas. Al final, `mesh()` las convierte en un solo objeto */
export function pile() {
  const all = [];
  const add = (geo, color, pos, rot = [0, 0, 0], flat = false) => {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (flat) g.computeVertexNormals();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(m4.compose(at.set(...pos), q4.setFromEuler(eu.set(...rot)), one));
    const n = g.attributes.position.count, a = new Float32Array(n * 3); c.set(color);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); all.push(g);
  };
  return {
    add,
    box: (w, h, d, color, pos, rot, r = 0.22) => add(new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * r), color, pos, rot),
    cyl: (a, b, h, color, pos, sides = 16, rot) => add(new THREE.CylinderGeometry(a, b, h, sides), color, pos, rot, sides < 9),
    ball: (r, color, pos) => add(new THREE.SphereGeometry(r, 14, 10), color, pos),
    /** Pieza torneada: `pts` son [radio, altura] de abajo arriba */
    turned: (pts, color, pos, sides = 24) => add(new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((q) => new THREE.Vector2(...q))).getPoints(14), sides), color, pos),
    /** Roca de caras planas, de w x h x d, apoyada en el suelo */
    rock(w, h, d, color, [x, y, z], rnd) {
      const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, seen = new Map();
      for (let i = 0; i < p.count; i++) {
        const k = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => v.toFixed(2)).join();
        if (!seen.has(k)) seen.set(k, 0.84 + rnd() * 0.3);
        const s = seen.get(k), sq = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.62) * s; // más cuadrada que una bola
        p.setXYZ(i, sq(p.getX(i)) * w * 0.54, sq(p.getY(i)) * h * 0.54, sq(p.getZ(i)) * d * 0.54);
      }
      add(g, color, [x, y + h / 2, z], [0, (rnd() - 0.5) * 0.5, 0], true);
    },
    mesh(material = stone, shadow = true) {
      const m = new THREE.Mesh(mergeGeometries(all), material); m.castShadow = shadow; m.receiveShadow = true; return m;
    },
  };
}
/** Recorre las cuatro paredes de una zona dejando el hueco de sus puertas. `wall(from, to, q)` pinta un trozo y `jamb(u, q)`, cada lado de una puerta.
 *  q: { side, flat, s, end, at(u, out) }: `at` da la x y la z de un punto de la pared, a `out` metros hacia fuera */
export function sides(r, door, wall, jamb) {
  for (const side of ['left', 'right', 'back', 'front']) {
    const flat = side === 'back' || side === 'front', s = side === 'left' || side === 'back' ? -1 : 1, edge = (flat ? r.hz : r.hx) * s, end = flat ? r.hx + 0.9 : r.hz + 0.3;
    const q = { side, flat, s, end, at: (u, out) => (flat ? [u, edge + out * s] : [edge + out * s, u]) };
    let from = -end;
    for (const u of r.doors.filter((d) => d.side === side).map((d) => (flat ? d.x : d.z)).sort((a, b) => a - b)) {
      wall(from, u - door - 0.2, q); from = u + door + 0.2;
      for (const k of [-1, 1]) jamb(u + k * (door + 0.1), q);
    }
    wall(from, end, q);
  }
}
/** Umbral de piedra de cada puerta */
export function steps(p, r, door, light, dark) {
  for (const d of r.doors) {
    const long = door * 2 - 0.2, x = d.x - d.dx * 0.3, z = d.z - d.dz * 0.3, slab = (cut, h, color, y) => p.box(d.dx ? 1.5 - cut : long - cut, h, d.dx ? long - cut : 1.5 - cut, color, [x, y, z], undefined, 0.3);
    slab(0, 0.07, light, 0.01); slab(0.3, 0.02, dark, 0.045); slab(0.4, 0.02, light, 0.05);
  }
}
/** Material que brilla solo, con los colores de sus piezas */
export const shine = (color, power) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, emissive: color, emissiveIntensity: power });

/** Alfombra plana con dibujo. `paint(x, w, h)` pinta en un lienzo de 100 puntos por metro */
export function rug(w, d, [x, y, z], paint) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * 100); cv.height = Math.round(d * 100);
  paint(cv.getContext('2d'), cv.width, cv.height);
  const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const side = new THREE.MeshStandardMaterial({ color: '#2b1b3d', roughness: 1 }), top = new THREE.MeshStandardMaterial({ map, roughness: 1 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), [side, side, top, side, side, side]);
  m.position.set(x, y, z); m.receiveShadow = true; return m;
}
