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
