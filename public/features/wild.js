// Expediciones: pantalla. Bichos, materiales, golpes, corazones y la mesa de reliquias. Las reglas, en shared/features/wild.js. Archivo de A.
import * as THREE from 'three';
import { ITEMS } from '../../shared/tasks.js';
import { room, roomOf } from '../../shared/rooms/index.js';
import { isShut } from '../../shared/features/zones.js';
import { ACT, HERO, MATS, MOBS, NODES, RELICS, TABLE, atTable, has, isWild, levelUp, maxHp, offerShown } from '../../shared/features/wild.js';

const list = (o) => Object.entries(MATS).filter(([k]) => o?.[k]).map(([k, { icon }]) => `${icon}${o[k]}`).join(' ');
const seen = new Map(); // id -> { g, x, z }
const flat = (geo, color, opacity) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.09; return m; };

const DRAW = {
  shroom(M, g) { g.add(M.cyl(0.2, 0.26, 0.5, '#f2e6d0', 0, 0.3, 0), M.ball(0.46, '#d8483f', 0, 0.62, 0)); for (const [x, y, z] of [[0.2, 0.95, 0.15], [-0.22, 0.9, 0.2], [0.02, 1.03, -0.1], [0.32, 0.72, -0.22]]) g.add(M.ball(0.09, '#fff3dc', x, y, z)); eyes(M, g, 0.42, 0.25, 0.1); },
  squirrel(M, g) { g.add(M.ball(0.3, '#b5703c', 0, 0.35, 0), M.ball(0.25, '#c98148', 0, 0.75, 0.08), M.ball(0.3, '#8a4f28', 0, 0.75, -0.35), M.ball(0.22, '#a8622f', 0, 1.05, -0.3), M.ball(0.17, '#f2dcc0', 0, 0.33, 0.18)); for (const k of [-1, 1]) g.add(M.cyl(0.02, 0.08, 0.18, '#8a4f28', k * 0.14, 1, 0.05)); eyes(M, g, 0.8, 0.3, 0.09); },
  bat(M, g) { g.add(M.ball(0.32, '#d0567f', 0, 0.9, 0)); for (const k of [-1, 1]) { const w = M.box(0.62, 0.05, 0.4, '#f08aa8', k * 0.52, 0.95, -0.02); w.name = k < 0 ? 'wingL' : 'wingR'; g.add(w, M.cyl(0.01, 0.08, 0.22, '#d0567f', k * 0.15, 1.25, 0)); } eyes(M, g, 0.95, 0.27, 0.11, '#ffe08a'); },
  boulder(M, g) { g.add(M.box(1, 0.85, 0.9, '#7d739f', 0, 0.55, 0), M.box(0.6, 0.35, 0.55, '#8f86b3', 0.05, 1.05, -0.05)); for (const k of [-1, 1]) g.add(M.box(0.3, 0.45, 0.35, '#6a6090', k * 0.65, 0.35, 0.1)); g.add(M.cyl(0, 0.12, 0.45, '#8df2e2', 0.28, 1.35, -0.1, 0.5), M.cyl(0, 0.1, 0.32, '#b48cff', -0.2, 1.3, 0, 0.5)); eyes(M, g, 0.65, 0.46, 0.12, '#ffb05c'); },
};
function eyes(M, g, y, z, r, color = '#ffffff') { for (const k of [-1, 1]) { g.add(M.ball(r, color, k * 0.15, y, z), M.ball(r * 0.5, '#1b1030', k * 0.14, y, z + r * 0.75)); const b = M.box(0.2, 0.05, 0.05, '#1b1030', k * 0.15, y + r + 0.03, z + 0.06); b.rotation.z = k * 0.45; g.add(b); } }
const NODE = {
  wood(M, g) { const a = M.cyl(0.24, 0.26, 1.1, '#8a5a35', 0, 0.26, 0); a.rotation.z = Math.PI / 2; const b = M.cyl(0.18, 0.2, 0.9, '#a8703f', 0.05, 0.62, -0.05); b.rotation.set(0.3, 0, Math.PI / 2); g.add(a, b, M.cyl(0.19, 0.19, 0.04, '#e0b880', 0, 0, 0)); g.children[2].rotation.z = Math.PI / 2; g.children[2].position.set(0.56, 0.26, 0); },
  resin(M, g) { g.add(M.cyl(0.26, 0.36, 0.7, '#6b432c', 0, 0.35, 0), M.ball(0.2, '#ffb52e', 0.12, 0.6, 0.24, 0.5), M.ball(0.14, '#ffcf5c', -0.14, 0.42, 0.28, 0.5), M.ball(0.1, '#ffb52e', 0.08, 0.28, 0.33, 0.5)); },
  crystal(M, g) { for (const [x, z, h, a, c] of [[0, 0, 1.2, 0, '#8df2e2'], [0.26, 0.08, 0.8, -0.35, '#6fd6ff'], [-0.26, 0.05, 0.9, 0.35, '#b48cff']]) { const q = M.cyl(0.02, 0.19, h, c, x, h / 2, z, 0.45); q.rotation.z = a; g.add(q); } },
};
const DROP = { wood: '#a8703f', resin: '#ffb52e', crystal: '#8df2e2' };

let slashes = null;
/** Media luna del golpe, una por jugador */
function slash(scene, p, x, z, a) {
  slashes ??= new Map();
  let s = slashes.get(p.id);
  if (!s) { s = { light: flat(new THREE.RingGeometry(0.7, HERO.reach, 24, 1, Math.PI / 2 - HERO.arc, HERO.arc * 2), '#fff3c4', 0.8), big: flat(new THREE.RingGeometry(0.6, HERO.big, 40), '#8df2e2', 0.7), aura: flat(new THREE.RingGeometry(0.5, 0.62, 32), '#8df2e2', 0.9) }; for (const m of [s.light, s.big, s.aura]) { m.rotation.order = 'YXZ'; scene.add(m); } slashes.set(p.id, s); }
  const m = p.mod.wild, k = m.swing / HERO.swing, on = isWild(p) && m.swing > 0;
  s.light.visible = on && !m.big; s.big.visible = on && m.big; s.aura.visible = isWild(p) && m.held > 0.2;
  for (const q of [s.light, s.big, s.aura]) q.position.set(x, q === s.aura ? 0.1 : 0.7, z);
  s.light.rotation.y = a + Math.PI; s.light.material.opacity = 0.85 * k; s.big.material.opacity = 0.75 * k; s.big.scale.setScalar(1.05 - k * 0.3);
  const full = Math.min(1, m.held / HERO.charge); s.aura.scale.setScalar(2.2 - full * 0.9); s.aura.material.color.set(full >= 1 ? '#ffe08a' : '#8df2e2');
}

const heart = (n, max) => '❤️'.repeat(Math.max(0, n)) + '🖤'.repeat(Math.max(0, max - n));
export default {
  hud(s, me) {
    const w = s.mod.wild, m = me.mod.wild;
    if (!w || s.phase !== 'play') return '';
    if (!isWild(me)) { const have = list(w.stash); return have ? `🎒 Almacén: ${have}<br><small>Para reliquias, en ${room('workshop').icon} Taller</small>` : ''; }
    const n = levelUp(me), next = HERO.xp[n];
    return `<span class="hearts">${heart(m.hp, maxHp(me, s))}</span><br>⚔️ Nivel ${n + 1}${next ? ` <small>${m.xp}/${next}</small>` : ''}<br>${list(m.sack) || '<small>Saco vacío</small>'}<br><small>${list(m.sack) ? `Llévalo a ${room('town').icon} Plaza: si te tumban, lo pierdes` : 'Golpea troncos, resina y cristales'}</small>`;
  },
  menu(s, me) {
    if (!atTable(me, s)) return null;
    return { title: '🗿 Mesa de reliquias', text: `Almacén: ${list(s.mod.wild.stash) || 'vacío'}`,
      options: Object.entries(RELICS).map(([id, { need }]) => ({ id, icon: ITEMS[id].icon, name: ITEMS[id].name[0].toUpperCase() + ITEMS[id].name.slice(1), text: `${list(need)} · En la estatua: +${offerShown(id, s)} fe · En la plaza: ${ITEMS[id].price} $`, off: has(s, need) ? '' : 'Faltan materiales' })) };
  },

  draw({ s, scene, M, dt, t, me, sign }) {
    const w = s.mod.wild, zone = roomOf(me), k = Math.min(1, dt * 14), here = (o) => roomOf(o) === zone, fresh = new Set();
    const one = (id, o, make) => {
      let e = seen.get(id);
      if (!e) { e = { g: new THREE.Group(), x: o.x, z: o.z }; make(e.g); scene.add(e.g); seen.set(id, e); }
      fresh.add(id);
      if (Math.hypot(o.x - e.x, o.z - e.z) > 4) { e.x = o.x; e.z = o.z; }
      e.x += (o.x - e.x) * k; e.z += (o.z - e.z) * k; e.g.position.set(e.x, 0, e.z); return e;
    };
    if (w && s.phase === 'play' && !s.mod.tutorial) {
      for (const o of w.mobs.filter(here)) {
        const e = one('m' + o.id, o, (g) => { DRAW[o.kind](M, g); }), kind = MOBS[o.kind], warn = o.st === 'warn', c = warn ? 1 - o.t / kind.warn : 0;
        let d = o.a - e.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); e.g.rotation.y += d * k;
        const hop = o.st === 'walk' ? Math.abs(Math.sin(t * 9 + o.id)) * 0.16 : 0;
        e.g.position.y = hop + (kind.act === 'stomp' && warn ? c * 0.7 : 0) + (o.kind === 'bat' ? Math.sin(t * 5 + o.id) * 0.12 : 0);
        if (warn) e.g.position.x += Math.sin(t * 60) * 0.05;
        e.g.scale.set(1 + c * 0.2, 1 - (kind.act === 'rush' ? c * 0.25 : 0) + (o.hurt > 0 ? 0.2 : 0), 1 + c * 0.2);
        for (const q of e.g.children) if (q.name) q.rotation.z = Math.sin(t * 16) * 0.6 * (q.name === 'wingL' ? 1 : -1);
        // el suelo enseña por dónde va a pegar
        if (warn && kind.act !== 'spit') {
          const r = one('w' + o.id, o, (g) => g.add(kind.act === 'stomp' ? flat(new THREE.CircleGeometry(ACT.stomp, 32), '#ff5a4a', 0.35) : (() => { const m = flat(new THREE.PlaneGeometry(0.9, ACT.rushSpeed * ACT.rushTime), '#ff5a4a', 0.35); m.position.z = ACT.rushSpeed * ACT.rushTime / 2; return m; })()));
          r.g.rotation.y = o.a; r.g.scale.setScalar(kind.act === 'stomp' ? 0.4 + c * 0.6 : 1);
        }
        const max = kind.hp + Math.floor((s.day - 1) / 2);
        sign('mob' + o.id, `${warn ? '<b class="warn">❗</b>' : ''}${o.hp < max ? `<div class="bar"><b style="width:${o.hp / max * 100}%;background:#EF5350"></b></div>` : ''}`, e.x, 2, e.z);
      }
      for (const o of w.shots.filter(here)) { const e = one('s' + o.id, o, (g) => g.add(M.ball(0.19, '#a8622f', 0, 0.7, 0, 0.3), M.cyl(0.12, 0.2, 0.12, '#5f3a26', 0, 0.88, 0))); e.g.rotation.y += dt * 12; }
      for (const o of w.drops.filter(here)) { const e = one('d' + o.id, o, (g) => { const q = o.mat === 'wood' ? M.cyl(0.11, 0.11, 0.45, DROP.wood, 0, 0.3, 0) : M.ball(0.17, DROP[o.mat], 0, 0.3, 0, 0.6); if (o.mat === 'wood') q.rotation.z = 1.2; g.add(q); }); e.g.rotation.y += dt * 2; e.g.position.y = Math.sin(t * 4 + o.id) * 0.07; }
      NODES.forEach((n, i) => {
        const q = w.nodes[i];
        if (!here(n) || q.t > 0) return;
        const e = one('n' + i, n, (g) => NODE[n.mat](M, g)); if (e.hp !== q.hp) { e.shake = e.hp === undefined ? 0 : 0.25; e.hp = q.hp; }
        e.shake = Math.max(0, (e.shake ?? 0) - dt); e.g.rotation.z = Math.sin(t * 50) * e.shake * 0.5;
      });
    }
    for (const [id, e] of seen) if (!fresh.has(id)) { scene.remove(e.g); seen.delete(id); }
    for (const p of s.players) {
      const o = p.id === me.id ? me : p;
      if (!o.mod.wild) continue;
      slash(scene, o, o.x, o.z, o.a);
      if (o.mod.wild.down > 0 && here(o)) sign('down' + p.id, `<div class="bub bad"><small>💫 ${s.players.length > 1 ? '¡Levantadme! ' : ''}${Math.ceil(o.mod.wild.down)}</small></div>${o.mod.wild.help > 0 ? `<div class="bar"><b style="width:${o.mod.wild.help * 100}%"></b></div>` : ''}`, o.x, 1.5, o.z);
    }
    if (zone.id === 'workshop' && s.phase === 'play' && !isShut('workshop', s)) sign('relics', `<i>🗿 Mesa de reliquias<br><small>${list(w?.stash) || 'Trae materiales del bosque'}</small></i>`, TABLE.x, 1.5, TABLE.z);
  },
};
