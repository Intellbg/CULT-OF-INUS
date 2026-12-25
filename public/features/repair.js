// Cosas rotas: pantalla. Malas hierbas en las parcelas, tablones en la tabla y humo en la olla. Tarea B20.
// Mientras se arregla van desapareciendo; al acabar, lo que queda sale volando. main.js, además, dibuja el mueble torcido.
import { isBroken } from '../../shared/features/repair.js';

const FLY = 0.9, CHEER = 1.6; // segundos que vuelan los trozos y que se ve el cartel de arreglado
const DONE = { garden: '¡Lista! Ahora, a regar 💧', board: '¡Como nueva!', pot: '¡Ya no echa humo!' };
const props = new Map(); // número de estación -> { g, bits: lo que se va quitando, puffs: humo, from: cuándo se arregló o null }

const turned = (m, x, y, z) => { m.rotation.set(x, y, z); return m; };
const weed = (M, x, z, h, a) => {
  const w = M.cyl(0.02, 0.06, h, '#7d9a3a', x, 0.45 + h / 2, z);
  w.add(turned(M.cyl(0.01, 0.05, h * 0.7, '#5f7f2e', 0.12, -h * 0.1, 0), 0, 0, -0.6), turned(M.cyl(0.01, 0.05, h * 0.7, '#8fae45', -0.12, -h * 0.1, 0.03), 0, 0, 0.6));
  return turned(w, a * 0.2, a, a * 0.15);
};
const plank = (M, w, x, y, z, turn, tilt = 0) => {
  const p = M.box(w, 0.07, 0.24, '#8a6a45', x, y, z);
  for (const s of [-1, 1]) p.add(M.cyl(0.03, 0.03, 0.04, '#55505c', s * (w / 2 - 0.12), 0.05, 0)); // clavos
  return turned(p, 0, turn, tilt);
};
const MAKE = {
  garden: (M) => [
    ...[[-0.5, -0.5, 0.7], [0.1, -0.55, 0.9], [0.55, -0.4, 0.6], [-0.55, 0.05, 0.95], [0, 0, 0.7], [0.5, 0.1, 1], [-0.4, 0.5, 0.65], [0.1, 0.5, 0.85], [0.55, 0.55, 0.7]].map(([x, z, h], i) => weed(M, x, z, h, i * 1.7)),
    M.ball(0.2, '#8f8aa3', -0.25, 0.52, 0.3), M.ball(0.15, '#77728c', 0.3, 0.5, -0.25), plank(M, 1.3, 0, 0.62, 0.72, 0.12, 0.25),
  ],
  board: (M) => [
    plank(M, 1.5, 0, 0.95, 0, 0.7), plank(M, 1.5, 0, 1.03, 0, -0.6), plank(M, 0.9, 0.5, 0.5, 0.62, 0, 1.1), plank(M, 0.7, -0.45, 0.4, 0.64, 0, -0.9),
    M.ball(0.09, '#6b432c', -0.4, 0.96, 0.4), M.ball(0.07, '#6b432c', 0.45, 0.94, -0.35),
  ],
  pot: (M) => [
    plank(M, 1.1, 0.05, 1.3, 0, 0.5, 0.12), plank(M, 0.8, 0.5, 0.45, 0.62, 0, 0.9),
    turned(M.cyl(0.3, 0.36, 0.05, '#7c8796', -0.55, 0.95, 0.35), 0.9, 0, 0.3), // la tapa, caída
    M.ball(0.12, '#2a2430', 0.35, 0.86, 0.4), M.ball(0.09, '#2a2430', -0.2, 0.85, 0.5),
  ],
};
const smoke = (M) => Array.from({ length: 7 }, (_, i) => M.ball(0.2, i % 2 ? '#55505c' : '#3a3542', 0, 0, 0));

function make(i, st, { M, scene }) {
  const parts = MAKE[st.type]?.(M) ?? [], puffs = st.type === 'pot' ? smoke(M) : [], o = { g: M.ball(0.001, '#55505c', st.x, 0, st.z), puffs, from: null, stars: [] };
  o.bits = parts.map((m) => ({ m, x: m.position.x, y: m.position.y, z: m.position.z }));
  if (parts.length) o.g.add(...parts);
  if (puffs.length) o.g.add(...puffs);
  scene.add(o.g); props.set(i, o);
  return o;
}
function drop(i, scene) { const o = props.get(i); if (o) { scene.remove(o.g); props.delete(i); } }

/** Roto: tiembla mientras alguien lo arregla, y cada poco se quita un trozo */
function broken(o, st, prev, t) {
  const k = st.mod.broken, busy = k !== prev, n = o.bits.length;
  if (busy) o.moved = t;
  const shake = o.moved !== undefined && t - o.moved < 0.2 ? Math.sin(t * 45) * 0.04 : 0;
  o.bits.forEach(({ m, x }, j) => { m.visible = j >= Math.floor(k * n); m.position.x = x + shake; });
  o.puffs.forEach((p, j) => {
    const q = (t * 0.35 + j / o.puffs.length) % 1;
    p.position.set(Math.sin(t + j * 2) * 0.2 * q + shake, 1.2 + q * 1.7, Math.cos(t * 0.8 + j) * 0.15 * q);
    p.scale.setScalar((0.5 + q * 1.4) * (q > 0.75 ? (1 - q) * 4 : 1) * (1 - k * 0.6));
  });
}
/** Arreglado: los trozos saltan por los aires y sale un anillo de estrellas. false = ya ha terminado */
function party(o, st, { t, M, sign }) {
  const age = t - o.from, k = age / FLY;
  if (age >= CHEER) return false;
  if (!o.stars.length) { o.stars = Array.from({ length: 12 }, (_, j) => M.ball(0.08, j % 2 ? '#FFE680' : '#56D6A0', 0, 0, 0, 1.5)); o.g.add(...o.stars); }
  o.puffs.forEach((p) => { p.visible = false; });
  o.bits.forEach(({ m, x, y, z }, j) => {
    const a = j * 2.4, far = k * 2.2;
    m.visible = k < 1; m.position.set(x + Math.sin(a) * far, Math.max(0.05, y + k * 4.5 - k * k * 5.5), z + Math.cos(a) * far);
    m.rotation.x += 0.25; m.rotation.z += 0.18;
  });
  o.stars.forEach((m, j) => {
    const a = j / o.stars.length * Math.PI * 2, far = 0.5 + k * 1.3;
    m.visible = k < 1; m.position.set(Math.sin(a) * far, 0.7 + Math.sin(Math.min(1, k) * Math.PI) * 0.9, Math.cos(a) * far); m.scale.setScalar(Math.max(0.01, 1 - k * 0.7));
  });
  sign('fixed-' + st.type + st.x, `<div class="bub"><small>✨ ${DONE[st.type] ?? '¡Arreglado!'}</small></div>`, st.x, 1.8 + Math.min(1, age * 2) * 0.5, st.z);
  return true;
}

export default {
  draw(api) {
    const { s, scene, sign, t } = api;
    s.stations.forEach((st, i) => {
      let o = props.get(i);
      if (isBroken(st)) {
        if (o && o.from !== null) { drop(i, scene); o = null; } // partida nueva
        o ??= make(i, st, api);
        broken(o, st, o.prev ?? st.mod.broken, t); o.prev = st.mod.broken;
        sign('broken-' + i, `<i>🔧 Roto</i>${st.mod.broken ? `<div class="bar"><b style="width:${Math.round(st.mod.broken * 100)}%"></b></div>` : ''}`, st.x, st.type === 'pot' ? 2.1 : 1.5, st.z);
      } else if (o) {
        // si se ha dejado de romper por volver a la sala, sin fiesta
        if (s.phase !== 'play') { drop(i, scene); return; }
        o.from ??= t;
        if (!party(o, st, api)) drop(i, scene);
      }
    });
  },
};
