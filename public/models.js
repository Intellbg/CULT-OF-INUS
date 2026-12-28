// Modelos provisionales originales, hechos con primitivas.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { MODELS, TEXTURES } from './assets.js';
import { CHARACTERS } from './characters.js';
import { LOOKS } from './looks/index.js';
import { ITEMS, PLANTS } from '../shared/tasks.js';
import { roomOf } from '../shared/rooms/index.js';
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
// modelos y texturas de assets.js: se descargan una vez. Si algo falla, se queda el dibujo de siempre
const files = new Map(), warn = (k) => (e) => { console.warn(`assets.js: no se puede usar ${k}`, e); return null; };
const load = (k, file, loader) => { if (!files.has(file)) files.set(file, loader.loadAsync('/assets/' + file).catch(warn(k))); return files.get(file); };
const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // también abre los .glb comprimidos
/** Cambia el dibujo `g` por el modelo apuntado como `k`. `keep`: partes que se quedan porque el juego las mueve */
function swap(k, g, { into = g, keep = [] } = {}) {
  const m = Object.hasOwn(MODELS, k) && MODELS[k];
  if (m) load(k, m.file, gltf).then((r) => {
    if (!r) return;
    const o = clone(r.scene); o.scale.setScalar(m.scale ?? 1); o.position.y = m.y ?? 0; o.rotation.y = (m.turn ?? 0) * Math.PI / 180;
    o.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; });
    const old = []; g.traverse((q) => { if (q.isMesh) old.push(q); });
    for (const q of old) { let p = q; while (p && p !== g && !keep.includes(p)) p = p.parent; if (p === g || !p) q.visible = false; }
    into.add(o);
  });
  return g;
}
/** Pone la textura apuntada como `k` en el material que reciba `put` */
export function texture(k, put) {
  const t = Object.hasOwn(TEXTURES, k) && TEXTURES[k];
  if (t) load(k, t.file, new THREE.TextureLoader()).then((map) => {
    if (!map) return;
    map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.setScalar(t.repeat ?? 1);
    put(new THREE.MeshStandardMaterial({ map, roughness: 0.95 }));
  });
}
const group = (...m) => { const g = new THREE.Group(); g.add(...m); return g; };

export function person(color, { hood = true, scale = 1, age = 'adult' } = {}) {
  const kid = age === 'young', old = age === 'old';
  if (kid) scale *= 0.74;
  const skin = '#ffd9b0';
  const footL = ball(0.13, '#4a3427', -0.15, 0.1, 0.05), footR = ball(0.13, '#4a3427', 0.15, 0.1, 0.05);
  const handL = ball(0.14, skin, -0.42, 0.55, 0.12), handR = ball(0.14, skin, 0.42, 0.55, 0.12);
  const body = group(cyl(0.2, 0.4, 0.65, color, 0, 0.47, 0), cyl(0.33, 0.35, 0.08, '#FFC857', 0, 0.42, 0));
  const head = group(ball(0.38, skin, 0, 1.08, 0.06));
  if (hood) { const h = ball(0.44, color, 0, 1.14, -0.08); const tip = cyl(0.02, 0.2, 0.34, color, 0, 1.55, -0.24); tip.rotation.x = -0.6; head.add(h, tip); }
  else if (!kid && !old) head.add(ball(0.2, '#6b4a35', 0, 1.42, -0.02));
  for (const s of [-1, 1]) head.add(ball(0.1, '#ffffff', s * 0.14, 1.12, 0.38), ball(0.055, '#20142f', s * 0.14, 1.12, 0.47));
  if (kid) { // el joven: bajito, cabezón y con flequillo. En el culto, túnica blanca por encima y lazo rojo: por detrás también se nota. Antes, gorra
    head.scale.setScalar(1.18); head.add(box(0.42, 0.13, 0.12, '#8a4f2a', 0, 1.36, 0.31));
    if (!hood) head.add(ball(0.4, '#8a4f2a', 0, 1.17, -0.06));
    if (hood) body.add(cyl(0.24, 0.42, 0.36, '#ffffff', 0, 0.6, 0), ball(0.08, '#EF5350', -0.08, 0.74, 0.27), ball(0.08, '#EF5350', 0.08, 0.74, 0.27));
    else head.add(cyl(0.3, 0.41, 0.2, '#EF5350', 0, 1.42, -0.04), box(0.42, 0.05, 0.3, '#EF5350', 0, 1.35, 0.4));
  }
  if (old) { // el viejo: melena y barba blancas hasta la cintura, cejas y bastón. La melena asoma por detrás de la capucha
    const white = '#f4f1ea', beard = ball(0.24, white, 0, 0.88, 0.3), tip = cyl(0.2, 0.03, 0.62, white, 0, 0.56, 0.4), mane = ball(0.28, white, 0, 0.8, -0.4);
    beard.scale.set(1.1, 1, 0.65); tip.scale.z = 0.6; mane.scale.set(1.15, 1.35, 0.55); head.add(beard, tip, mane);
    if (!hood) head.add(ball(0.4, white, 0, 1.15, -0.07));
    for (const s of [-1, 1]) head.add(box(0.18, 0.06, 0.08, white, s * 0.15, 1.27, 0.4));
    body.add(cyl(0.04, 0.04, 0.95, '#6b432c', 0.55, 0.48, 0.2));
  }
  const g = group(body, head, footL, footR, handL, handR);
  g.scale.setScalar(scale);
  g.userData = { body, head, footL, footR, handL, handR };
  return swap('person', g, { into: body });
}

// ---------- personajes con .glb (fichas en characters.js) ----------
const rad = (d = 0) => d * Math.PI / 180;
/** Copia de un modelo medida en metros: { o, size, min }. Cada copia comparte forma y textura */
function copy(r) {
  const o = clone(r.scene); o.updateMatrixWorld(true);
  o.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; });
  const b = new THREE.Box3().setFromObject(o);
  return { o, size: Math.max(0.001, b.max.y - b.min.y), min: b.min.y };
}
/** Personaje según su ficha. `opts`: el dibujo de siempre (person), que se ve mientras no haya archivo */
export function character(look, color, opts) {
  const g = person(color, opts), c = CHARACTERS[look], drawn = [...g.children];
  if (c?.file) load(look, 'characters/' + c.file, gltf).then((r) => {
    if (!r) return;
    const { o, size, min } = copy(r), k = c.height / size / g.scale.x, rig = new THREE.Group();
    o.scale.multiplyScalar(k); o.position.y += (c.y ?? 0) / g.scale.x - min * k; rig.rotation.y = rad(c.turn); rig.add(o);
    for (const q of drawn) q.visible = false;
    g.add(rig);
    const u = g.userData; u.rig = rig; u.top = c.height;
    // animaciones: por el nombre de la ficha, por su nombre exacto o, si no, la que lo contenga
    u.mixer = new THREE.AnimationMixer(o); u.acts = {};
    for (const n of ['idle', 'walk', 'carry', 'carrywalk', 'work']) {
      const want = c.clips?.[n] ?? n, clip = r.animations.find((a) => a.name === want) ?? r.animations.find((a) => a.name.toLowerCase().includes(want.toLowerCase()));
      if (clip) { const a = u.acts[n] = u.mixer.clipAction(clip); a.play(); a.setEffectiveWeight(0); }
    }
    if (c.prop?.file) load(look + ' (accesorio)', 'characters/' + c.prop.file, gltf).then((q) => { if (q) hold(g, o, c.prop, q); });
  });
  return g;
}
function hold(g, o, p, r) {
  const { o: thing, size } = copy(r), at = new THREE.Group(), v = new THREE.Vector3();
  let bone = null; if (p.bone) o.traverse((q) => { if (!bone && q.name.endsWith(p.bone)) bone = q; });
  if (p.bone && !bone) console.warn(`characters.js: no hay ninguna pieza que acabe en ${p.bone}`);
  const to = bone ?? g; to.updateWorldMatrix(true, false);
  const k = p.height ? 1 / to.getWorldScale(v).x : 1; // el hueso puede venir en otra escala; sin height, los dos vienen ya a juego
  if (p.height) thing.scale.multiplyScalar(p.height / size); at.add(thing); at.scale.setScalar(k);
  at.position.set(...(p.pos ?? (bone ? [0, 0, 0] : [0.5, 0, 0.2]))).multiplyScalar(k); at.rotation.set(...(p.rot ?? [0, 0, 0]).map(rad));
  to.add(at); g.userData.prop = at;
}
/** Mueve un personaje con .glb. `sp`: velocidad (1 = andar normal). Sin animaciones propias, solo se balancea */
export function pose(u, sp, dt, { busy, carry }) {
  const a = u.acts, moving = sp > 0.08;
  const now = busy && a.work ? 'work' : carry && a.carry && (!moving || a.carrywalk) ? (moving ? 'carrywalk' : 'carry') : moving && a.walk ? 'walk' : a.idle ? 'idle' : null;
  for (const n in a) a[n].setEffectiveWeight(a[n].getEffectiveWeight() + ((n === now ? 1 : 0) - a[n].getEffectiveWeight()) * Math.min(1, dt * 10));
  for (const n of ['walk', 'carrywalk']) a[n]?.setEffectiveTimeScale(Math.min(2.4, 0.3 + sp * 1.9)); // pasos al ritmo de lo que avanza
  u.mixer.update(dt);
  if (u.prop) u.prop.visible = !busy && !carry;
}

export const chicken = () => {
  const beak = cyl(0.01, 0.06, 0.14, '#FFA53D', 0, 0.55, 0.3); beak.rotation.x = Math.PI / 2;
  return swap('chicken', group(ball(0.26, '#ffffff', 0, 0.3, 0), ball(0.16, '#ffffff', 0, 0.55, 0.14), beak, ball(0.07, '#EF5350', 0, 0.71, 0.12),
    ball(0.12, '#f3e6e0', 0, 0.4, -0.24), ball(0.03, '#20142f', -0.1, 0.6, 0.25), ball(0.03, '#20142f', 0.1, 0.6, 0.25)));
};

export const item = (k) => swap('item:' + k, drawItem(k));
function drawItem(k) {
  const { seedOf, cutOf, soup, color } = ITEMS[k] ?? {};
  if (seedOf) { // saquito con el color de su planta
    const c = PLANTS[seedOf].color;
    return group(ball(0.2, '#c9a26b', 0, 0.16, 0), cyl(0.15, 0.09, 0.12, '#a8693f', 0, 0.36, 0), box(0.2, 0.16, 0.06, c, 0, 0.17, 0.18), ball(0.05, c, 0.24, 0.05, 0.14), ball(0.05, c, -0.22, 0.05, 0.18));
  }
  if (cutOf) { const c = PLANTS[cutOf].color; return group(cyl(0.3, 0.22, 0.12, '#FFF1D0', 0, 0.06, 0), ball(0.1, c, -0.1, 0.16, 0), ball(0.1, '#56D6A0', 0.1, 0.16, 0.04), ball(0.1, c, 0, 0.16, -0.12)); }
  if (soup) return group(cyl(0.34, 0.2, 0.22, '#FFF1D0', 0, 0.1, 0), cyl(0.29, 0.29, 0.05, color, 0, 0.2, 0, 0.35), ball(0.08, '#56D6A0', 0.08, 0.24, 0));
  switch (k) {
    case 'turnip': return group(ball(0.24, '#e27bd0', 0, 0.12, 0), cyl(0.1, 0.03, 0.3, '#56D6A0', 0, 0.42, 0));
    case 'chili': { const c = cyl(0.13, 0.02, 0.5, '#EF5350', 0, 0.16, 0); c.rotation.z = 1.2; return group(c, cyl(0.04, 0.06, 0.14, '#56D6A0', -0.25, 0.28, 0)); }
    case 'pumpkin': { const g = group(...[-0.13, 0, 0.13].map((x) => ball(0.2, x ? '#e88a24' : '#FFA53D', x, 0.18, 0))); g.add(cyl(0.04, 0.06, 0.14, '#4f8f4a', 0, 0.42, 0)); return g; }
    case 'mushroom': { const c = ball(0.26, '#8f6fd8', 0, 0.3, 0); c.scale.y = 0.65; return group(cyl(0.09, 0.12, 0.26, '#FFF1D0', 0, 0.13, 0), c, ball(0.06, '#ffffff', 0.1, 0.42, 0.12), ball(0.05, '#ffffff', -0.12, 0.4, 0.1)); }
    case 'egg': return group(ball(0.2, '#fff3c4', 0, 0.12, 0, 0.35));
    case 'can': { const g = group(cyl(0.2, 0.22, 0.3, '#4fa3d1', 0, 0.17, 0)), s = cyl(0.04, 0.05, 0.34, '#4fa3d1', 0.3, 0.24, 0); s.rotation.z = -0.9; g.add(s, box(0.06, 0.06, 0.3, '#2f6f95', -0.05, 0.4, 0)); return g; }
    case 'burnt': return group(cyl(0.34, 0.2, 0.22, '#55505c', 0, 0.1, 0), ball(0.18, '#17131c', 0, 0.22, 0));
    case 'wax': return group(box(0.42, 0.26, 0.3, '#ffe9a8', 0, 0.1, 0));
    case 'candle': return group(cyl(0.1, 0.12, 0.42, '#fff7e0', 0, 0.2, 0), ball(0.08, '#FFA53D', 0, 0.49, 0, 1.4));
    case 'amulet': { const r = new THREE.Mesh(geo('amulet', () => new THREE.TorusGeometry(0.2, 0.05, 8, 20)), mat('#FFC857')); r.position.y = 0.3; r.castShadow = true; return group(r, ball(0.1, '#56D6A0', 0, 0.1, 0.02, 0.4)); }
    case 'idol': return group(cyl(0.22, 0.26, 0.16, '#6b432c', 0, 0.08, 0), box(0.34, 0.5, 0.28, '#a8703f', 0, 0.4, 0), box(0.44, 0.1, 0.34, '#8a5a35', 0, 0.68, 0), ball(0.05, '#ffcf5c', -0.08, 0.48, 0.15, 0.8), ball(0.05, '#ffcf5c', 0.08, 0.48, 0.15, 0.8));
    case 'crown': return group(cyl(0.26, 0.24, 0.16, '#FFC857', 0, 0.14, 0), ...[0, 1, 2, 3, 4].map((i) => cyl(0.01, 0.07, 0.32, i % 2 ? '#b48cff' : '#8df2e2', Math.sin(i * 1.257) * 0.2, 0.36, Math.cos(i * 1.257) * 0.2, 0.5)));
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

// estatuas: una por símbolo de shared/religion.js. Miran hacia la cámara y miden algo más de 1
const eyes = (x, y, z, r = 0.1) => [-1, 1].flatMap((s) => [ball(r, '#ffffff', s * x, y, z), ball(r * 0.55, '#20142f', s * x, y, z + r * 0.8)]);
const STATUES = {
  frog,
  potato: () => {
    const p = ball(0.5, '#c99a5b', 0, 0.55, 0); p.scale.set(0.95, 1.15, 0.85);
    return group(p, ...eyes(0.17, 0.72, 0.4), ...[[-0.3, 0.4, 0.32], [0.28, 0.35, 0.34], [0.02, 0.25, 0.4]].map(([x, y, z]) => ball(0.05, '#8d6534', x, y, z)));
  },
  sock: () => {
    const c = '#EF5350';
    const foot = ball(0.3, c, 0, 0.28, 0.25); foot.scale.set(0.9, 0.85, 1.5);
    return group(foot, cyl(0.27, 0.27, 0.8, c, 0, 0.62, -0.05), cyl(0.31, 0.31, 0.2, '#FFF1D0', 0, 1.02, -0.05), cyl(0.28, 0.28, 0.1, '#FFF1D0', 0, 0.55, -0.05), ball(0.2, '#FFF1D0', 0, 0.26, 0.58), ...eyes(0.12, 0.78, 0.22, 0.09));
  },
  hen: () => {
    const beak = cyl(0.01, 0.12, 0.26, '#FFA53D', 0, 0.9, 0.52); beak.rotation.x = Math.PI / 2;
    return group(ball(0.5, '#ffffff', 0, 0.45, 0), ball(0.3, '#ffffff', 0, 0.9, 0.16), beak, ball(0.1, '#EF5350', 0, 1.2, 0.2), ball(0.08, '#EF5350', 0, 0.74, 0.46), ball(0.24, '#f3e6e0', -0.45, 0.5, -0.05), ball(0.24, '#f3e6e0', 0.45, 0.5, -0.05), ...eyes(0.15, 0.98, 0.4, 0.07));
  },
  moon: () => {
    const m = new THREE.Mesh(geo('moon', () => new THREE.TorusGeometry(0.42, 0.17, 12, 28, Math.PI * 1.25)), mat('#ffe9a8', 0.35)); m.rotation.z = Math.PI * 0.375; m.position.y = 0.72; m.castShadow = true;
    return group(cyl(0.3, 0.4, 0.14, '#6b4aa3', 0, 0.07, 0), m, ball(0.1, '#fff7e0', 0.28, 0.9, 0.05, 1), ...eyes(0.08, 0.8, 0.12, 0.06).map((e) => { e.position.x -= 0.34; return e; }));
  },
  robot: () => {
    const c = '#9fb0c3';
    return group(box(0.7, 0.55, 0.5, c, 0, 0.34, 0), box(0.56, 0.42, 0.44, '#c6d3e0', 0, 0.86, 0), box(0.14, 0.4, 0.16, c, -0.44, 0.36, 0.05), box(0.14, 0.4, 0.16, c, 0.44, 0.36, 0.05),
      cyl(0.03, 0.03, 0.2, c, 0, 1.15, 0), ball(0.07, '#EF5350', 0, 1.27, 0, 1), ball(0.08, '#FFC857', 0, 0.4, 0.26, 0.8), ...eyes(0.13, 0.9, 0.22, 0.09));
  },
};
export const statue = (id) => swap('statue:' + id, (STATUES[id] ?? frog)());
function frog() {
  const c = '#56D6A0';
  const g = group(ball(0.5, c, 0, 0.42, 0), ball(0.36, '#d9ffe9', 0, 0.36, 0.22), ball(0.2, c, -0.45, 0.16, 0.2), ball(0.2, c, 0.45, 0.16, 0.2));
  for (const s of [-1, 1]) g.add(ball(0.19, c, s * 0.26, 0.9, 0.12), ball(0.13, '#ffffff', s * 0.26, 0.95, 0.22), ball(0.07, '#20142f', s * 0.26, 0.95, 0.32));
  g.add(cyl(0.22, 0.26, 0.16, '#FFC857', 0, 1.02, -0.08, 0.5));
  return g;
}

/** Lo que se ve en una parcela, en tres tamaños: 0 = brote, 1 = mata, 2 = listo para cosechar */
export function crop(id, stage) {
  const spots = [[-0.4, -0.35], [0.4, -0.35], [0, 0.02], [-0.4, 0.4], [0.4, 0.4]];
  return group(...spots.map(([x, z]) => {
    const o = stage === 2 ? item(id) : group(ball(0.09, '#4f8f4a', 0, 0.06, 0), cyl(0.16, 0.03, 0.3, '#56D6A0', 0, 0.2, 0));
    if (stage === 1) o.add(ball(0.09, PLANTS[id].color, 0.08, 0.2, 0.1));
    o.scale.setScalar([0.55, 1.1, 1][stage]); o.position.set(x, 0.45, z); return o;
  }));
}

export function station(s) {
  const wood = '#a8693f', top = '#d79a5f';
  const base = (h, a = wood, b = top) => group(box(s.w - 0.1, h, s.d - 0.1, a, 0, h / 2, 0), box(s.w, 0.16, s.d, b, 0, h, 0));
  let g = LOOKS[roomOf(s).id]?.station?.(s, { box, ball, cyl });
  if (!g) switch (s.type) {
    case 'garden': {
      g = group(box(s.w, 0.4, s.d, wood, 0, 0.2, 0), box(s.w - 0.25, 0.2, s.d - 0.25, '#5a3a2b', 0, 0.36, 0));
      break; // lo que crece encima lo pone features/garden.js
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
      const [low, high] = LOOKS.temple?.altar ?? ['#4b3570', '#6b4aa3'];
      g = group(box(s.w, 0.35, s.d, low, 0, 0.17, 0), box(s.w - 0.5, 0.35, s.d - 0.5, high, 0, 0.5, 0));
      const f = new THREE.Group(); f.position.y = 0.65; g.add(f); g.userData.statue = f; // la estatua la pone main.js, según la religión
      g.userData.candles = [-0.75, 0, 0.75].map((x) => { const c = item('candle'); c.position.set(x, 0.35, 0.85); c.visible = false; g.add(c); return c; }); break;
    }
    default: g = base(0.7);
  }
  g.position.set(s.x, 0, s.z);
  const u = g.userData;
  return swap('station:' + s.type, g, { keep: [u.plant, u.glow, u.statue, ...(u.candles ?? [])].filter(Boolean) });
}
