import * as THREE from 'three';
import {
  STEP, COLORS, BAL, PARTS, ITEMS, COMMANDMENTS, STATIONS, STATION_INFO, RECIPES,
  ROOMS, DOOR, roomOf, room, isLocked, isBroken, stepPlayer, useTarget, workTarget, mainTarget, isMeal, symbolOf, costOf, say,
} from '/shared/config.js';
import * as M from './models.js';
import { followerLook, npcLook, playerLook, stride } from './characters.js';
import { running } from '/shared/features/miracles.js';
import { LOOKS } from './looks/index.js';
import { VIEWS, view, html, boxes, boxesOf } from './features/index.js';
import { MAX, musicLevel, setMusic } from './music.js';
import { initMenu, updateMenu, choose, closeMenu, nextTab, toggleMenu } from './menu.js';
import { openShop } from './features/upgrades.js';
import { foundingCard, skipTutorial } from './founding.js';
import { creedLines, founded } from '/shared/religion.js';
import { pathHtml, rankHtml, rankOf } from './progress.js';
import { esc } from './text.js';
import { canEat } from '/shared/features/soups.js';
import { MATS, isWild } from '/shared/features/wild.js';
import { MISSIONS, allMoney } from '/shared/features/missions.js';
import { lightAt, nightInfo, progress, todo, voters } from './day.js';

const $ = (q) => document.querySelector(q);
const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const setHTML = (e, h) => { if (e._h !== h) { e._h = h; e.innerHTML = h; } };
const pct = (v) => Math.round(v * 20) * 5;
const bar = (v, c = '#56D6A0') => `<div class="bar"><b style="width:${pct(v)}%;background:${c}"></b></div>`;

// ---------- escena ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#302047');
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
// la cámara y el sol viajan juntos a la zona de tu jugador: solo se ve esa
const rig = new THREE.Group(); scene.add(rig); rig.add(cam);
let here = null;
function showRoom(r) {
  if (r === here) return;
  here = r; rig.position.x = r.x; resize(); rig.updateMatrixWorld(true);
}
const PITCH = 50 * Math.PI / 180;
cam.position.set(0, 40 * Math.sin(PITCH), 40 * Math.cos(PITCH)); cam.lookAt(0, 0, 0);
function resize() {
  // cada zona llena la pantalla, dejando libres por arriba los píxeles del reloj y por abajo los de la ayuda, sea cual sea la ventana
  const w = innerWidth, h = innerHeight, a = w / h, TOP = 82, LOW = 12, [sx, sz] = here.size, far = sz / 2 * Math.sin(PITCH) + 1.1, close = sz / 2 * Math.sin(PITCH) + 0.9;
  const k = h / Math.max(120, h - TOP - LOW), H = Math.max(11.5, (far + close) * k, (sx + 2) / a, sx * 0.74), up = far + TOP * H / h + (H / k - far - close) / 2 - H / 2;
  renderer.setSize(w, h);
  cam.left = -H * a / 2; cam.right = H * a / 2; cam.top = H / 2 + up; cam.bottom = -H / 2 + up; cam.updateProjectionMatrix();
}
addEventListener('resize', resize);

const hemi = new THREE.HemisphereLight('#fff1d8', '#6a4d9a', 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe2b0', 2.3);
sun.position.set(-7, 15, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 11, bottom: -11 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
rig.add(sun, sun.target);
showRoom(room('temple'));
const altarAt = STATIONS.find((s) => s.type === 'altar');
const altarLight = new THREE.PointLight('#ffb05c', 0, 9, 1.6); altarLight.position.set(altarAt.x, 2.6, altarAt.z + 1.2); scene.add(altarLight);

// luz de cada parte del día: se acerca poco a poco a la que toca
const bg = new THREE.Color('#302047'), cA = new THREE.Color(), cB = new THREE.Color(), sunTo = new THREE.Vector3();
function daylight(dt) {
  const { from, to, k } = lightAt(snap), q = 1 - Math.exp(-dt * 1.6);
  const color = (c, key) => c.lerp(cA.set(from[key]).lerp(cB.set(to[key]), k), q);
  const mix = (v, key) => v + (from[key] + (to[key] - from[key]) * k - v) * q;
  color(bg, 'bg'); color(hemi.color, 'sky'); color(hemi.groundColor, 'ground'); color(sun.color, 'sunColor');
  hemi.intensity = mix(hemi.intensity, 'hemi'); sun.intensity = mix(sun.intensity, 'sunPower'); altarLight.intensity = mix(altarLight.intensity, 'altar');
  sun.position.lerp(sunTo.fromArray(from.sun.map((v, i) => v + (to.sun[i] - v) * k)), q);
}

// un diorama por zona: base, baldosas, paredes bajas con el hueco de sus puertas y los adornos de cada una
const tileGeo = new THREE.BoxGeometry(0.97, 0.1, 0.97), tileMat = new THREE.MeshStandardMaterial({ roughness: 0.95 });
for (const r of ROOMS) {
  const g = new THREE.Group(), [W, D] = r.size; g.position.x = r.x; scene.add(g);
  if (LOOKS[r.id]) { LOOKS[r.id].shell(g, r, DOOR); VIEWS[r.id]?.build?.(g, M); continue; } // zona con aspecto propio: public/looks/
  g.add(M.box(W + 1.4, 1, D + 1.4, '#6b432c', 0, -0.62, 0));
  const tiles = new THREE.InstancedMesh(tileGeo, tileMat, W * D), m4 = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < W * D; i++) {
    const x = i % W, z = Math.floor(i / W);
    tiles.setMatrixAt(i, m4.makeTranslation(x + 0.5 - r.hx, -0.05, z + 0.5 - r.hz));
    tiles.setColorAt(i, c.set(r.floor[(x + z) % 2]).multiplyScalar(0.94 + ((i * 37) % 11) / 90));
  }
  tiles.receiveShadow = true; g.add(tiles);
  M.texture(`floor:${r.id}`, (m) => { tiles.material = m; });
  for (const side of ['left', 'right', 'back', 'front']) {
    const flat = side === 'back' || side === 'front', h = { back: 1.5, front: 0.3 }[side] ?? 0.9, y = { back: 0.6, front: 0.05 }[side] ?? 0.35;
    const out = (flat ? r.hz + 0.42 : r.hx + 0.35) * (side === 'left' || side === 'back' ? -1 : 1), end = flat ? r.hx + 0.6 : r.hz + 0.2;
    const put = (at, len, w, tall, yy, color) => { const b = flat ? M.box(len, tall, w, color, at, yy, out) : M.box(w, tall, len, color, out, yy, at); g.add(b); if (color === r.wall) M.texture(`wall:${r.id}`, (m) => { b.material = m; }); };
    let from = -end;
    for (const at of [...r.doors.filter((d) => d.side === side).map((d) => (flat ? d.x : d.z)).sort((a, b) => a - b), null]) {
      const to = at === null ? end : at - DOOR; // un trozo de pared hasta la puerta siguiente
      put((from + to) / 2, to - from, 0.5, h, y, r.wall);
      if (at === null) break;
      for (const k of [-1, 1]) put(at + k * (DOOR + 0.05), 0.3, 0.55, side === 'front' ? 0.7 : 1.9, side === 'front' ? 0.25 : 0.85, '#FFC857');
      from = at + DOOR;
    }
  }
  for (const d of r.doors) g.add(M.box(d.dx ? 1.3 : DOOR * 2 - 0.2, 0.04, d.dx ? DOOR * 2 - 0.2 : 1.3, '#FFE2A0', d.x - d.dx * 0.35, 0.03, d.z - d.dz * 0.35));
  VIEWS[r.id]?.build?.(g, M);
}

const ring = (c, r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 8, 32), new THREE.MeshBasicMaterial({ color: c })); m.rotation.x = Math.PI / 2; m.position.y = 0.08; scene.add(m); return m; };
const useRing = ring('#FFC857', 1), workRing = ring('#56D6A0', 1.1);

const world = $('#world'), v3 = new THREE.Vector3();
function project(e, x, y, z) {
  v3.set(x, y, z).project(cam);
  e.style.transform = `translate(${((v3.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v3.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-50%)`;
}
const tag = () => { const e = el('div', 'tag'); world.append(e); return e; };

const stations = STATIONS.map((s) => { const g = M.station(s); scene.add(g); return { g, tag: tag(), item: null, k: null }; });

// ---------- estado ----------
let ws, me = null, snap = null, prev = null, snapAt = 0, link = '', seq = 0;
let pending = [], sim = null, actions = [], pops = [], parts = [];
const ents = new Map(); // id -> objeto visual

function connect(name) {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'join', name }));
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.t === 'full') { ws.onclose = null; message('Sala llena', 'Ya hay 4 profetas dentro.'); }
    else if (m.t === 'hi') { me = m.id; link = m.url || (/^(localhost|127\.)/.test(location.hostname) ? '' : location.origin); }
    else if (m.t === 's') onSnap(m);
  };
  ws.onclose = () => { me = null; message('Conexión perdida', 'El anfitrión cerró el juego o falló internet.'); };
}
function message(title, text) {
  const p = $('#panel'); p.className = ''; p.style.display = 'grid'; panelKey = 'msg';
  p.firstElementChild.innerHTML = `<h1>${title}</h1><p>${text}</p><button class="go" onclick="location.reload()">Reintentar</button>`;
}

function onSnap(m) {
  m.stations = m.stations.map((s, i) => ({ ...STATIONS[i], ...s }));
  prev = snap; snap = m; snapAt = performance.now();
  const mine = m.players.find((p) => p.id === me);
  if (mine) {
    // reconciliación: estado del servidor + entradas que aún no ha procesado
    pending = pending.filter((i) => i.s > mine.s);
    sim = structuredClone(mine);
    for (const i of pending) stepPlayer(sim, i, m);
  }
  if (m.url) link = m.url;
  m.ev.forEach((e) => { onEvent(e); view('event', e, m); });
  hud();
}

const PART_TOAST = {
  dawn: '🌅 Amanece. Repartíos las tareas', work: '☀️ ¡A trabajar!',
  ritual: '🌇 ¡Ritual! Todos junto a la estatua',
};
function onEvent(e) {
  const at = (t, c) => pop(t, e.x, e.z, c);
  switch (e.k) {
    case 'faith': at(`${e.v > 0 ? '+' : ''}${e.v} fe`, e.v > 0 ? '#c99bff' : '#ff8d8a'); if (e.v > 0) burst(e.x, e.z, '#FFC857', 8); break;
    case 'coin': at(`+${e.v}$`, '#FFC857'); break;
    case 'emote': at(e.e); break;
    case 'nope': at('✋'); break;
    case 'catch': at('¡Atrapado!', '#56D6A0'); break;
    case 'bump': at('💥'); burst(e.x, e.z, '#ffffff', 6); break;
    case 'poof': burst(e.x, e.z, '#c9b8dd', 10); break;
    case 'done': case 'put': burst(e.x, e.z, '#56D6A0', 6, 1.1); break;
    case 'burnt': at('¡Quemado!', '#ff8d8a'); burst(e.x, e.z, '#2a2430', 16, 1.3); break;
    case 'guide': toast('¡Bien hecho!', 1200); break;
    case 'mission': toast(e.all ? `🎯 ¡Los tres encargos! +${e.v} fe, +${allMoney(snap)} $ y menos duda` : `🎯 ${MISSIONS[e.id].text(e.need)}: ¡hecho! +${e.v} fe`, 3500); break;
    case 'hit': at(`-${e.v}`, '#fff3c4'); burst(e.x, e.z, '#fff3c4', 5, 0.8); break;
    case 'chop': burst(e.x, e.z, '#c9a26b', 5, 0.5); break;
    case 'kill': burst(e.x, e.z, '#ff8d8a', 14, 0.8); break;
    case 'stomp': burst(e.x, e.z, '#8f86b3', 22, 0.3); break;
    case 'hurt': at('💔'); if (e.id === me) shake = 0.3; break;
    case 'gather': at(MATS[e.mat].icon); break;
    case 'haul': toast(`🎒 Al almacén: ${Object.entries(e.sack).map(([k, n]) => `${MATS[k].icon} ${n}`).join('  ')}`); break;
    case 'level': at('⬆️'); if (e.id === me) toast(`⚔️ ¡Nivel ${e.n}! Un corazón más`); break;
    case 'down': toast(`💫 Han tumbado a ${e.n}`); break;
    case 'convert': toast(`${e.n} se une al culto`); break;
    case 'leave': at('👋'); toast(`${e.n} ha perdido la fe y se marcha`); break;
    case 'ritual': toast(say(`${symbolOf(snap).icon} «${symbolOf(snap).sound}» {Dios} os escucha`, snap)); burst(e.x, e.z, '#9254DE', 40, 1.5); flash = 1; break;
    case 'part': lastVote = null; if (e.part === 'night') { resultUntil = performance.now() + 7000; lawUntil = 0; } if (PART_TOAST[e.part] && !snap?.mod.tutorial) toast(PART_TOAST[e.part], 4000); else $('#toast').style.opacity = 0; break; // la noche tiene su pantalla
    case 'law': flash = 1; lawUntil = performance.now() + 5000; lastVote = e.by && e.opts ? e : null; break;
  }
}
// la noche va por pasos: 'result' (cómo ha ido) -> 'law' (votar y ver qué ha salido) -> 'ready' (preparar mañana)
let resultUntil = 0, lawUntil = 0;
const nightStep = () => (snap?.phase !== 'play' || snap.part !== 'night' ? '' : performance.now() < resultUntil ? 'result' : snap.vote || performance.now() < lawUntil ? 'law' : 'ready');
/** Enter o el botón: pasa al paso siguiente o, si ya no hay más, avisa de que está listo */
function advance() {
  const step = nightStep();
  if (step === 'result') resultUntil = 0; else if (step === 'law') { if (!snap.vote) lawUntil = 0; } else actions.push('start');
}
const NOTICES = ['government', 'promises', 'miracles', 'kitchen', 'temple', 'town', 'events', 'gods']; // a la derecha, lo más urgente primero
const STATUS = Object.keys(VIEWS).filter((id) => !NOTICES.includes(id));
let toastT, flash = 0, shake = 0; // shake: segundos que tiembla la cámara
function toast(t, ms = 2600) { const e = $('#toast'); e.textContent = t; e.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { e.style.opacity = 0; }, ms); }
function pop(t, x, z, c = '#fff') {
  const e = el('div', 'pop'); e.textContent = t; e.style.color = c; world.append(e); project(e, x, 2.2, z);
  requestAnimationFrame(() => requestAnimationFrame(() => { e.style.marginTop = '-60px'; e.style.opacity = 0; }));
  setTimeout(() => e.remove(), 1200);
}
function burst(x, z, c, n, y = 0.6) {
  for (let i = 0; i < n && parts.length < 200; i++) {
    const m = M.ball(0.09, c, x, y, z, 0.5); m.castShadow = false; scene.add(m);
    const a = Math.random() * 6.28, s = 1 + Math.random() * 2.5;
    parts.push({ m, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 2 + Math.random() * 3, t: 0.7 });
  }
}

// ---------- interfaz ----------
const found = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ t: 'r', ...m })); }, begin = () => actions.push('start');
const card = foundingCard(found, begin);
/** Saltar el tutorial: vale en la sala, antes de empezar, y con el tutorial en marcha */
function skip() {
  if (snap?.phase === 'play' && snap.mod.tutorial) actions.push('tutorial:skip');
  else if (snap?.phase === 'lobby' && founded(snap.religion) && snap.religion.tutorial) skipTutorial(found, begin);
}
initMenu((a) => actions.push(a));
// de noche, el menú va dentro de su pantalla
function placeMenu(s) {
  const m = $('#menu'), night = s.phase === 'play' && s.part === 'night', to = night ? $('#who').parentElement : document.body;
  if (m.parentElement !== to) { m.classList.toggle('night', night); if (night) to.insertBefore(m, $('#who')); else to.append(m); }
}
let panelKey = '', infoOpen = false; // infoOpen: el panel de información, abierto con la I
$('#track').innerHTML = Object.values(PARTS).map((p) => `<div title="${p.name}">${p.icon}<u><b></b></u></div>`).join('');
function track(s) {
  const now = Object.keys(PARTS).indexOf(s.part);
  $('#track').style.display = now < 0 ? 'none' : 'flex';
  [...$('#track').children].forEach((d, i) => {
    d.className = i === now ? 'on' : i < now ? 'past' : '';
    d.querySelector('b').style.width = `${i < now ? 100 : i === now ? progress(s) * 100 : 0}%`;
  });
}
let lastVote = null; // cómo acabó la votación de esta noche: { opts, by, law }
// los nombres los escriben los jugadores: solo como texto, nunca como HTML
function names(box, list, mark = () => '') {
  const key = JSON.stringify(list.map((p) => [mark(p), p.name, p.slot]));
  if (box._k === key) return;
  box._k = key;
  box.replaceChildren(...list.map((p) => { const e = el('span', ''); e.textContent = mark(p) + p.name; e.style.color = COLORS[p.slot]; return e; }));
}
function night(s) {
  const on = s.phase === 'play' && s.part === 'night';
  $('#night').style.display = on ? 'grid' : 'none';
  if (!on) return;
  const step = nightStep(); $('#night').dataset.step = step;
  const n = nightInfo(s), mine = s.players.find((p) => p.id === me);
  $('#nt').textContent = n.title; $('#ng').textContent = n.goal; $('#ng').className = n.ok ? 'g' : 'r';
  setHTML($('#nprog'), rankHtml(s) + pathHtml(s));
  $('#vq').textContent = s.vote ? n.ask : n.law ? '📜 Nuevo dogma, para siempre' : '';
  $('#vt').textContent = s.vote ? `Paso 2 de 3 · Pulsa 1 o 2 · ${s.vote.t}s` : '';
  $('#vote').style.display = s.vote ? 'grid' : 'none';
  if (s.vote) document.querySelectorAll('#vote button').forEach((b, i) => {
    const c = COMMANDMENTS[s.vote.opts[i]];
    b.className = s.vote.by[me] === i ? 'me' : '';
    setHTML(b.firstElementChild, `<kbd>${i + 1}</kbd><em>${c.icon}</em>${c.name}<small class="g">＋ ${c.good}</small><small class="r">－ ${c.bad}</small>`);
    names(b.lastElementChild, voters(s.players, s.vote.by)[i], () => '🙋 ');
  });
  setHTML($('#newlaw'), n.law ? `<em>${n.law.icon}</em>${n.law.name}<small class="g">＋ ${n.law.good}</small><small class="r">－ ${n.law.bad}</small>` : '');
  const res = !s.vote && lastVote; $('#result').style.display = res ? 'grid' : 'none';
  if (res) [...$('#result').children].forEach((d, i) => {
    const c = COMMANDMENTS[res.opts[i]]; d.className = res.opts[i] === res.law ? 'won' : '';
    d.firstElementChild.textContent = `${c.icon} ${c.name}`; names(d.lastElementChild, voters(s.players, res.by)[i], () => '🙋 ');
  });
  // votando, solo quien falta: los demás ya salen en su opción
  names($('#who'), n.players.filter((p) => !s.vote || !p.done), (p) => (p.done ? '✅ ' : '⏳ '));
  const b = $('#next'); b.style.display = step === 'law' && s.vote ? 'none' : ''; b.disabled = step === 'ready' && !!mine?.ready;
  b.textContent = step === 'ready' && mine?.ready ? 'Esperando a los demás...' : 'Seguir (Enter)';
}
$('#next').addEventListener('click', (e) => { advance(); e.target.blur(); });
let levelWas = null, levelT;
/** Nivel y rango del culto; avisa al subir */
function rank(s) {
  const r = rankOf(s.faith); $('#lvl').textContent = r.level; $('#fr').textContent = r.rank;
  if (s.phase === 'play' && levelWas !== null && r.level > levelWas && s.part !== 'night') { // de noche ya lo cuenta su pantalla
    const e = $('#levelup'); setHTML(e, `<div class="badge">${r.level}</div><div><small>¡SUBÍS DE NIVEL!</small><b>${r.rank}</b></div>`);
    e.classList.add('on'); clearTimeout(levelT); levelT = setTimeout(() => e.classList.remove('on'), 3500);
  }
  levelWas = s.phase === 'play' ? r.level : null;
}
function hud() {
  const s = snap, mine = s.players.find((p) => p.id === me);
  if (mine) { setHTML($('#mods'), s.phase === 'play' ? boxesOf(STATUS, 9, 'hud', s, mine) + (s.dev ? '<div class="card"><small>🛠️ 7 pasar · 8 fe · 9 dinero</small></div>' : '') : ''); setHTML($('#notices'), s.phase === 'play' ? boxesOf(NOTICES, 3, 'hud', s, mine) : ''); setHTML($('#nightmods'), s.part === 'night' ? boxesOf(nightStep() === 'result' ? ['missions', 'doubt', 'score', 'summary'] : ['helpers'], 9, 'night', s, mine) : ''); }
  document.body.classList.toggle('wild', s.phase === 'play' && !!sim && isWild(sim)); // fuera, solo corazones y saco: que se vea el suelo
  if (bookTab !== null) book();
  if (mine) { updateMenu(s, ['result', 'law'].includes(nightStep()) ? null : mine); placeMenu(s); if (s.phase === 'lobby') card.update(s, me, link); }
  setHTML($('#guide'), VIEWS.tutorial.panel(s)); $('#skip').style.display = s.phase === 'play' && s.mod.tutorial ? '' : 'none';
  $('#info').classList.toggle('open', infoOpen); setHTML($('#info'), VIEWS.info.panel(s, mine && sim, infoOpen));
  $('#fn').textContent = `${symbolOf(s).icon} ${s.religion.name}`;
  $('#fv').textContent = Math.floor(s.faith); $('#fg').textContent = s.goal; $('#fb b').style.width = `${Math.min(100, s.faith / s.goal * 100)}%`;
  const t = $('#time'); t.textContent = s.mod.tutorial ? '∞' : `${Math.floor(s.time / 60)}:${String(s.time % 60).padStart(2, '0')}`; t.style.color = s.part === 'work' && s.time < 45 ? '#ff8d8a' : '';
  const part = PARTS[s.part];
  $('#part').textContent = s.mod.tutorial ? '🎓 Ensayo: sin reloj' : part ? `Día ${s.day}/${s.days} · ${part.icon} ${part.name}` : 'Sala de práctica';
  $('#todo').textContent = part && !s.mod.tutorial && (s.part !== 'work' || s.day === 1 && s.stations.some((q) => q.mod.broken !== undefined)) ? todo(s) : ''; track(s); rank(s); night(s);
  $('#ready').textContent = part?.skip && !s.vote ? `Enter: listo ${s.players.filter((p) => p.ready).length}/${s.players.length}` : '';
  setHTML($('#res'), `🪙 ${s.money} &nbsp; 🙏 ${s.followers.length}/${s.seats}`);
  setHTML($('#laws'), s.laws.map((l) => { const c = COMMANDMENTS[l]; return `<div class="card">${c.icon} ${c.name}${s.part === 'dawn' ? `<br><small class="g">＋ ${c.good}</small><br><small class="r">－ ${c.bad}</small>` : ''}</div>`; }).join(''));
  const key = s.phase + (s.phase === 'lobby' ? founded(s.religion) : link + s.players.length);
  if (key === panelKey) return;
  panelKey = key;
  const p = $('#panel'), c = p.firstElementChild;
  p.style.display = s.phase === 'play' ? 'none' : 'grid';
  p.className = s.phase !== 'lobby' ? '' : founded(s.religion) ? 'side' : 'found';
  if (s.phase === 'lobby') {
    c.replaceChildren(card.box);
  } else if (s.phase !== 'play') {
    c.innerHTML = `<h1>${s.phase === 'win' ? `${symbolOf(s).icon} ¡VICTORIA!` : '💀 FIN DEL CULTO'}</h1><p>${esc(s.reason)}</p>${rankHtml(s)}${mine ? boxes('end', s, mine) : ''}<button class="go" id="start">Otra partida (Enter)</button><button class="go" id="lobby">Cambiar de religión</button>`;
  }
  $('#start')?.addEventListener('click', (e) => { e.target.blur(); actions.push('start'); });
  $('#lobby')?.addEventListener('click', (e) => { e.target.blur(); actions.push('lobby'); });
}
{
  const p = $('#panel').firstElementChild;
  p.innerHTML = '<h1>CULT INC.</h1><p>Fake it until God exists</p><form><input maxlength="12" placeholder="Tu nombre" autofocus><br><button class="go">Entrar</button></form>';
  const inp = p.querySelector('input');
  try { inp.value = localStorage.cultName || ''; } catch { /* sin almacenamiento */ }
  p.querySelector('form').onsubmit = (e) => { e.preventDefault(); try { localStorage.cultName = inp.value; } catch { /* idem */ } p.innerHTML = '<h1>Conectando...</h1>'; connect(inp.value); };
}
document.querySelectorAll('#vote button').forEach((b, i) => b.addEventListener('click', () => { actions.push('v' + i); b.blur(); }));

// ---------- menú de inicio (C24) ----------
// ventana grande con pestañas: con la H o el botón de arriba a la derecha. La partida no se para, pero tu personaje se queda quieto
const BOOK = {
  play: ['▶️ Jugar', () => {
    const go = (what, text) => `<button class="go" data-do="${what}">${text}</button>`;
    if (!snap || me === null) return `<div class="play"><p>Escribe tu nombre y funda tu religión.<br>Podéis jugar de 1 a 4 personas.</p>${go('close', 'Volver')}</div>`;
    const playing = snap.phase === 'play', state = playing ? `Día ${snap.day} de ${snap.days} · ${PARTS[snap.part].icon} ${PARTS[snap.part].name}` : snap.phase === 'lobby' ? 'Sala de práctica' : 'La partida ha terminado';
    return `<div class="play"><p>${state}</p><p>${snap.players.map((p) => `<span style="color:${COLORS[p.slot]}">● ${esc(p.name)}</span>`).join(' &nbsp; ')} &nbsp; <small>${snap.players.length}/4</small></p>
    ${go('close', playing ? 'Seguir jugando' : snap.phase === 'lobby' ? 'Seguir practicando' : 'Volver')}${playing ? '' : go('start', snap.phase === 'lobby' ? 'Empezar partida' : 'Otra partida')}${link ? go('copy', 'Copiar enlace para invitar') : ''}
    ${creedLines(snap).map((o) => `<small>${o.icon} ${esc(o.line)}</small>`).join('')}
    ${tune()}${playing ? '<small>La partida sigue mientras lees esto</small>' : ''}</div>`;
  }],
  keys: ['🎮 Controles', () => `<div class="ctl">${[
    ['WASD o flechas', 'Moverte'], ['Shift', 'Correr'], ['Clic o E', 'Coger, dejar o usar'], ['Mantener clic o Espacio', 'Trabajar: arreglar, picar, rezar...'], ['Clic derecho o F', 'Lanzar lo que llevas'], ['En el bosque: clic', 'Golpe; mantener y soltar, golpe cargado'], ['En el bosque: clic derecho', 'Esquivar'],
    ['R', 'Comerte la sopa que llevas'], ['C o rueda', 'Cambiar con la mochila'], ['Q', 'Hacer un gesto'], ['1 a 9', 'Elegir en un menú o votar'], ['T', 'Árbol de mejoras'], ['Tab', 'Cambiar de rama o pestaña'],
    ['I', 'Cómo funciona la zona donde estás'], ['Enter', 'Listo, seguir'], ['X', 'Saltar el tutorial'], ['M', 'Quitar o poner sonido y música'], ['H', 'Abrir y cerrar esta ventana'], ['Esc', 'Cerrar un menú'],
  ].map(([k, t]) => `<div><span><kbd>${k}</kbd></span>${t}</div>`).join('')}</div><h3>Con mando</h3><p>Palanca: moverte · A: coger · B: lanzar · X: trabajar · Y: gesto · RB: correr · Start: listo · Select: saltar el tutorial</p>`],
  how: ['📖 Cómo se juega', () => `<h3>De qué va</h3><p>Os habéis inventado un dios. <b>Tenéis ${BAL.dayGoals.length} días para juntar ${BAL.dayGoals.at(-1)} de fe: así existirá de verdad.</b></p><p>Cada día hay tres <b>encargos</b> 🎯, a la izquierda, que dan mucha fe, y una meta para la noche: ${BAL.dayGoals.join(', ')}. Si no llegáis, sube la duda; al 100%, se acaba el culto.</p>
    <h3>Cada día</h3><ul><li>${PARTS.dawn.icon} <b>Amanecer:</b> elegid un rol y repartíos el trabajo.</li><li>${PARTS.work.icon} <b>Jornada:</b> aquí se hace casi todo.</li><li>${PARTS.ritual.icon} <b>Ritual:</b> todos juntos ante la estatua. Con velas da más fe.</li><li>${PARTS.night.icon} <b>Noche:</b> votad un dogma, que se queda para siempre.</li></ul>
    <h3>Cómo se gana fe</h3><ul><li>💬 Llega gente a 🙏 Rezo. Por lo que dice, adivinad qué quiere y mandadla a su zona.</li><li>🤝 Que alguien la atienda allí. Si sale contenta, se une al culto.</li><li>🙏 Rezad ante la estatua: sube la fe de los fieles y calma a quien espera.</li></ul>
    <h3>Las zonas</h3><ul><li>🔧 Al empezar, el huerto y la cocina están rotos: arregladlos manteniendo Espacio.</li><li>${room('garden').icon} <b>Huerto:</b> regad con agua del pozo y cosechad. La cosecha es sopa, amuletos y dinero.</li><li>${room('kitchen').icon} <b>Cocina:</b> nabo → tabla → olla → mesa grande.</li><li>${room('workshop').icon} <b>Taller:</b> se abre pagando. Velas con cera; amuletos y túnicas con lo del huerto.</li><li>${room('town').icon} <b>Plaza:</b> vended y comprad mejoras.</li><li>${room('forest').icon} <b>Bosque y cueva:</b> se sale por la plaza. Golpead bichos y troncos, volved con los materiales y haced reliquias en el taller: dan mucha fe.</li></ul>`],
};
/** Volumen de la música de fondo, solo para quien lo cambia */
function tune() { const n = musicLevel(); return `<div class="tune">🎵 Música <button data-do="quieter" title="Bajar">−</button> <b>${n ? `${n}/${MAX}` : 'No'}</b> <button data-do="louder" title="Subir">+</button></div>`; }
let bookTab = null; // pestaña abierta; null = cerrado
/** Pinta la ventana; se llama también con cada aviso del servidor, para que los jugadores estén al día */
function book() {
  setHTML($('#book .tabs'), Object.entries(BOOK).map(([id, [name]]) => `<button data-tab="${id}" class="${id === bookTab ? 'me' : ''}">${name}</button>`).join(''));
  setHTML($('#book .page'), BOOK[bookTab][1]());
}
function openBook(tab) {
  bookTab = tab; $('#book').classList.toggle('open', tab !== null);
  if (tab === null) return;
  keys.clear(); mouseWork = false; book(); $('#book .page').scrollTop = 0;
}
$('#skip').addEventListener('click', (e) => { e.currentTarget.blur(); skip(); });
$('#bookbtn').addEventListener('click', (e) => { e.currentTarget.blur(); openBook('play'); });
$('#book').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (e.target.id === 'book' || b?.className === 'x') { openBook(null); return; }
  if (!b) return;
  b.blur();
  if (b.dataset.tab) openBook(b.dataset.tab);
  else if (['quieter', 'louder'].includes(b.dataset.do)) { setMusic(musicLevel() + (b.dataset.do === 'louder' ? 1 : -1)); book(); }
  else if (b.dataset.do === 'copy') navigator.clipboard.writeText(link).then(() => { b.textContent = '¡Copiado!'; }, () => { b.textContent = link; });
  else { if (b.dataset.do === 'start' && snap && snap.phase !== 'play') actions.push('start'); openBook(null); }
});
/** Teclas con la ventana abierta: ninguna llega al juego */
function bookKey(e) {
  const ids = Object.keys(BOOK), n = Number(/^(?:Digit|Numpad)([1-3])$/.exec(e.code)?.[1]);
  if (e.code === 'Tab') e.preventDefault();
  if (e.repeat) return;
  if (['KeyH', 'Escape'].includes(e.code)) openBook(null);
  else if (e.code === 'Tab') openBook(ids[(ids.indexOf(bookTab) + 1) % ids.length]);
  else if (n) openBook(ids[n - 1]);
}

// ---------- controles ----------
const keys = new Set();
const canStart = () => snap?.phase !== 'play' || PARTS[snap.part].skip;
const KEYS = { KeyE: 'use', KeyF: 'throw', KeyR: 'eat', KeyC: 'swap', KeyQ: 'emote', Digit1: 'v0', Digit2: 'v1', Digit3: 'v2', Digit7: 'dev-next', Digit8: 'dev-faith', Digit9: 'dev-money', Numpad1: 'v0', Numpad2: 'v1' };
addEventListener('keydown', (e) => {
  if (bookTab !== null) { bookKey(e); return; }
  if (e.code === 'KeyH' && !e.repeat && e.target.tagName !== 'INPUT') { openBook('play'); return; }
  if (me === null || e.target.tagName === 'INPUT') return;
  if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!e.repeat) {
    const n = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (n && choose(n[1] - 1)) { /* era para el menú */ } else if (KEYS[e.code] && !(nightStep() === 'result' && KEYS[e.code][0] === 'v')) actions.push(KEYS[e.code]);
    if (e.code === 'KeyX') skip();
    if (e.code === 'Escape') closeMenu();
    if (e.code === 'KeyT' && snap) toggleMenu('upgrades', openShop);
    if (e.code === 'Tab') nextTab();
    if (e.code === 'KeyI' && snap) { infoOpen = !infoOpen; hud(); }
    if (e.code === 'Enter' && snap && canStart()) { e.preventDefault(); advance(); }
  }
  keys.add(e.code);
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); mouseWork = false; });
// ratón: el izquierdo hace lo que toque (mantenido, trabaja) y el derecho lanza
let mouseWork = false;
const myself = () => ({ ...sim, held: snap.players.find((p) => p.id === me)?.held });
renderer.domElement.addEventListener('mousedown', (e) => {
  if (me === null || !sim || !snap) return;
  document.activeElement?.blur?.();
  if (e.button === 2) actions.push('throw');
  else if (e.button === 0) { if (mainTarget(myself(), snap)?.mode === 'use') actions.push('use'); else mouseWork = true; }
});
addEventListener('mouseup', (e) => { if (e.button === 0) mouseWork = false; });
let wheelAt = 0; // un cambio por giro, aunque la rueda mande muchos avisos
addEventListener('wheel', (e) => { if (me === null || e.target !== renderer.domElement || e.timeStamp - wheelAt < 250) return; wheelAt = e.timeStamp; actions.push('swap'); }, { passive: true });
addEventListener('contextmenu', (e) => { if (e.target === renderer.domElement) e.preventDefault(); });
const PAD = { 0: 'use', 1: 'throw', 3: 'emote', 12: 'v2', 14: 'v0', 15: 'v1', 9: 'start', 8: 'tutorial:skip' };
let padOld = {};
function readInput() {
  const k = (...c) => c.some((q) => keys.has(q));
  const i = { x: k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft'), z: k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp'), r: k('ShiftLeft', 'ShiftRight'), w: (k('Space') || mouseWork) && !['result', 'law'].includes(nightStep()) };
  const g = document.hasFocus() && [...(navigator.getGamepads?.() ?? [])].find((q) => q?.connected);
  if (g) {
    if (Math.hypot(g.axes[0], g.axes[1]) > 0.2) { i.x = g.axes[0]; i.z = g.axes[1]; }
    const b = (n) => !!g.buttons[n]?.pressed;
    i.r ||= b(5) || b(7); i.w ||= b(2);
    for (const n in PAD) { if (b(n) && !padOld[n] && (PAD[n] !== 'start' || canStart()) && !(PAD[n][0] === 'v' && choose(Number(PAD[n][1])))) { if (PAD[n] === 'start') advance(); else if (!(nightStep() === 'result' && PAD[n][0] === 'v')) actions.push(PAD[n]); } padOld[n] = b(n); }
  }
  return i;
}
function stepInput() {
  const i = { t: 'i', s: ++seq, ...readInput(), a: actions.shift() ?? null };
  if (ws.readyState !== 1) return;
  ws.send(JSON.stringify(i));
  pending.push(i); if (pending.length > 90) pending.shift();
  stepPlayer(sim, i, snap);
}

// ---------- dibujo ----------
function ent(id, make) {
  let e = ents.get(id);
  if (!e) { e = { g: make(), tag: null, x: null, z: 0, walk: 0, hk: null, h: null }; scene.add(e.g); ents.set(id, e); }
  e.seen = true; return e;
}
/** Rehace el dibujo si le toca otra ficha: al unirse al culto o al hacerse veterano */
function dress(e, look, make) {
  if (e.look !== undefined && e.look !== look) { const g = make(); g.position.copy(e.g.position); g.rotation.copy(e.g.rotation); scene.remove(e.g); scene.add(e.g = g); }
  e.look = look;
}
const label = (e, h, y) => { e.tag ??= tag(); setHTML(e.tag, h); project(e.tag, e.g.position.x, y, e.g.position.z); };
function animate(e, moved, dt, t, busy, carry, rub = false) {
  const u = e.g.userData, sp = Math.min(1.6, moved / Math.max(dt, 0.001) / 4.4);
  e.walk += moved * 3.2; e.sp = (e.sp ?? 0) + (sp - (e.sp ?? 0)) * Math.min(1, dt * 12);
  const s = Math.sin(e.walk), k = Math.min(1, e.sp);
  if (u.rig) { // modelo .glb: se mueve con sus animaciones y, si no tiene la de andar, a saltitos
    const hop = u.acts.walk ? 0 : k, wob = busy && !u.acts.work ? Math.sin(t * 22) * 0.04 : 0, b = 1 + wob + (u.acts.idle ? 0 : Math.sin(t * 3 + e.g.id) * 0.015);
    M.pose(u, e.sp, dt, { busy, carry });
    e.g.position.y = Math.abs(s) * 0.12 * hop; e.g.rotation.x = e.sp * (u.acts.walk ? 0.04 : 0.1); e.g.rotation.z = Math.cos(e.walk) * 0.09 * hop;
    u.rig.scale.set(1 / b, b, 1 / b); return;
  }
  u.footL.position.z = 0.05 + s * 0.25 * k; u.footR.position.z = 0.05 - s * 0.25 * k;
  u.footL.position.y = 0.1 + Math.max(0, s) * 0.14 * k; u.footR.position.y = 0.1 + Math.max(0, -s) * 0.14 * k;
  e.g.position.y = Math.abs(s) * 0.12 * k; e.g.rotation.x = e.sp * 0.1; e.g.rotation.z = Math.cos(e.walk) * 0.09 * k;
  const br = 1 + Math.sin(t * 3 + e.g.id) * 0.02 + (busy ? Math.sin(t * 22) * 0.05 : 0);
  u.body.scale.set(1 / br, br, 1 / br); u.head.position.y = (br - 1) * 0.6;
  // frotar el suelo: manos juntas, delante y abajo, en círculos
  const hx = rub ? 0.2 : 0.42, cx = rub ? Math.cos(t * 13) * 0.16 : 0, hz = rub ? 0.55 + Math.sin(t * 13) * 0.14 : 0.12;
  u.handL.position.x += (cx - hx - u.handL.position.x) * 0.35; u.handR.position.x += (cx + hx - u.handR.position.x) * 0.35;
  u.handL.position.z += (hz - u.handL.position.z) * 0.35; u.handR.position.z += (hz - u.handR.position.z) * 0.35;
  u.head.position.z += ((rub ? 0.14 : 0) - u.head.position.z) * 0.35;
  const hy = carry ? 1.5 : rub ? 0.18 : busy ? 0.75 + Math.sin(t * 22) * 0.16 : 0.55;
  u.handL.position.y += (hy - u.handL.position.y) * 0.35; u.handR.position.y += (hy - u.handR.position.y) * 0.35;
}
const turn = (g, a, k) => { let d = a - g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); g.rotation.y += d * k; };

/** Lleva a alguien andando hasta donde dice el servidor, mirando hacia donde va. `rest`: hacia dónde mira al pararse */
function walkTo(e, o, dt, t, rest) {
  const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz), m = stride(d, dt), far = d > 20; // de una zona a otra, de golpe
  if (d > 0) { e.x += dx / d * m; e.z += dz / d * m; }
  e.v = (e.v ?? 0) + ((far ? 0 : m / Math.max(dt, 0.001)) - (e.v ?? 0)) * Math.min(1, dt * 8);
  if (!far && e.v > 0.3 && d > 0.02) { e.face = Math.atan2(dx, dz); e.still = 0; } else if ((e.still = (e.still ?? 1) + dt) > 0.3) e.face = rest;
  e.g.position.x = e.x; e.g.position.z = e.z; turn(e.g, e.face ?? rest, Math.min(1, dt * 10));
  animate(e, far ? 0 : m, dt, t, false, false);
}

let lastT = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastT) / 1000), t = now / 1000; lastT = now;
  if (snap && sim && me !== null) {
    acc = Math.min(acc + dt, 0.15);
    while (acc >= STEP) { acc -= STEP; stepInput(); }
    draw(dt, t);
  }
  for (const p of parts) { p.t -= dt; p.vy -= 9 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.m.scale.setScalar(Math.max(0.01, p.t / 0.7)); if (p.t <= 0) scene.remove(p.m); }
  parts = parts.filter((p) => p.t > 0);
  flash = Math.max(0, flash - dt); daylight(dt); scene.background.copy(bg).lerp(v3c, flash * 0.7);
  shake = Math.max(0, shake - dt); rig.position.x = here.x + Math.sin(now / 11) * shake * 0.6; rig.position.z = Math.cos(now / 13) * shake * 0.5; rig.updateMatrixWorld(true);
  renderer.render(scene, cam);
}
const v3c = new THREE.Color('#9254DE');

// carteles de las novedades: el que no se pide en un fotograma desaparece
const pray = tag(); // junto a la estatua, cuando algún fiel pierde la fe
const signs = new Map();
function sign(id, h, x, y, z) {
  let e = signs.get(id);
  if (!e) signs.set(id, e = tag());
  e.on = true; setHTML(e, h); project(e, x, y, z);
}
function draw(dt, t) {
  showRoom(roomOf(sim));
  for (const d of here.doors) {
    const to = room(d.to), arrow = { left: '⬅', right: '➡', back: '⬆', front: '⬇' }[d.side], text = `${to.icon} ${to.name}`;
    sign(`door-${d.to}`, `<i>${d.side === 'right' ? `${text} ${arrow}` : `${arrow} ${text}`}</i>`, here.x + d.x - d.dx * 0.9, d.dx ? 2.1 : 0, d.z + (d.dx ? 0 : d.dz < 0 ? 1.2 : -0.6));
  }
  view('draw', { s: snap, scene, M, dt, t, me: sim, sign });
  for (const [k, e] of signs) { if (e.on) e.on = false; else { e.remove(); signs.delete(k); } }
  const s = snap, k = Math.min(1, dt * 14);
  const alpha = Math.min(1.3, (performance.now() - snapAt) / 66);
  const old = (list, o) => prev?.[list].find((q) => q.id === o.id) ?? o;
  const lerpTo = (e, list, o) => { // entre los dos últimos estados y suavizado extra
    const p = old(list, o), x = p.x + (o.x - p.x) * alpha, z = p.z + (o.z - p.z) * alpha;
    if (e.x === null || Math.hypot(x - e.x, z - e.z) > 4) { e.x = x; e.z = z; }
    e.x += (x - e.x) * Math.min(1, dt * 20); e.z += (z - e.z) * Math.min(1, dt * 20);
  };
  for (const e of ents.values()) e.seen = false;

  for (const p of s.players) {
    const e = ent(p.id, () => M.character(playerLook(p), COLORS[p.slot])), ox = e.x ?? p.x, oz = e.z;
    if (p.id === me) {
      if (e.x === null || Math.hypot(sim.x - e.x, sim.z - e.z) > 3) { e.x = sim.x; e.z = sim.z; }
      e.x += (sim.x - e.x) * Math.min(1, dt * 25); e.z += (sim.z - e.z) * Math.min(1, dt * 25);
    } else lerpTo(e, 'players', p);
    e.g.position.x = e.x; e.g.position.z = e.z;
    turn(e.g, p.id === me ? sim.a : p.a, k);
    animate(e, Math.hypot(e.x - ox, e.z - oz), dt, t, p.busy, p.held, p.busy && workTarget(p, s)?.kind === 'stain');
    if (p.mod.wild?.down > 0) { e.g.rotation.x = -1.35; e.g.position.y = 0.25; } else if (p.mod.wild?.dash > 0) e.g.rotation.x = 0.6;
    if (e.hk !== p.held) { if (e.h) e.g.remove(e.h); e.h = p.held ? M.item(p.held) : null; if (e.h) { e.h.position.set(0, 1.72, 0.1); e.g.add(e.h); } e.hk = p.held; }
    const top = e.g.userData.top ?? 1.7; if (e.h) e.h.position.y = top + 0.02; // lo que lleva y su nombre, por encima de la capucha
    e.tag ??= tag();
    if (!e.nm) { e.nm = el('i', ''); e.nm.textContent = '▼ ' + p.name; e.nm.style.color = COLORS[p.slot]; e.tag.append(e.nm); e.st = el('div', ''); e.tag.append(e.st); }
    setHTML(e.st, (p.more ? `${ITEMS[p.held]?.icon ?? '🍲'}×${p.more + 1}` : '') + (p.slow > 0 ? '💸🐌' : '')); project(e.tag, e.x, top + (p.held ? 1.1 : 0.6), e.z);
  }

  // los seguidores y visitantes caminan en el cliente hasta su sitio
  const npc = (o, visitor) => {
    const look = visitor ? npcLook(o) : followerLook(o, s), make = () => M.character(look, visitor ? '#8fa3b8' : '#7b57b8', { hood: !visitor, scale: 0.85, age: o.mod?.ages?.kind });
    const e = ent(o.id, make); dress(e, look, make);
    // los visitantes entran por la puerta de la plaza
    if (e.x === null) { e.x = visitor ? 0 : o.x; e.z = visitor ? 7.4 : o.z; }
    walkTo(e, o, dt, t, visitor ? -1.2 : o.z < 0.6 ? Math.PI : 0.2);
    return e;
  };
  // de cada fiel solo se cuenta algo si lo tienes al lado; en un milagro, nada
  const weak = s.part === 'work' ? s.followers.filter((f) => f.zeal < BAL.zealLow).length : 0, statue = STATIONS.find((q) => q.type === 'altar');
  if (!weak) pray.style.display = 'none';
  else { pray.style.display = ''; setHTML(pray, `<div class="bub"><small>🙏 <b>¡Rezad aquí!</b><br>${weak === 1 ? '1 fiel pierde' : `${weak} fieles pierden`} la fe</small></div>`); project(pray, statue.x - 3.1, 1.6, statue.z); }
  const show = !!running(s), close = s.followers.map((f) => [Math.hypot(f.x - sim.x, f.z - sim.z), f]).sort((a, b) => a[0] - b[0])[0];
  for (const f of s.followers) {
    const e = npc(f, false), by = close[1] === f && close[0] < 1.4;
    label(e, show ? '' : html('follower', f, s, by) + (f.zeal < BAL.zealLow && s.part === 'work' ? '<div class="bub"><small>🙏❗</small></div>' : ''), 2);
  }

  for (const n of s.npcs) {
    const look = npcLook(n), make = () => M.character(look, n.color, { hood: false, scale: 0.85, age: n.mod?.ages?.kind });
    const e = ent(n.id, make); dress(e, look, make); // si se une al culto, cambia de ropa
    if (e.x === null) { e.x = n.x; e.z = n.z; }
    walkTo(e, n, dt, t, 0.2); label(e, show && roomOf(n).id === 'temple' ? '' : html('npc', n, s), 2);
  }

  for (const c of s.chickens) {
    const e = ent(c.id, M.chicken); lerpTo(e, 'chickens', c);
    e.g.position.set(e.x, Math.abs(Math.sin(t * 9 + c.id)) * 0.08, e.z); turn(e.g, c.a, k);
    label(e, s.laws.includes('chickens') ? '✨' : '', 1.2);
  }
  // ayuda contextual: qué tengo a tiro
  const m = { ...sim, held: s.players.find((p) => p.id === me)?.held }, use = useTarget(m, s), work = workTarget(m, s);
  for (const i of s.items) {
    if (i.k === 'stain') {
      const e = ent(i.id, () => M.item('stain')), near = work?.kind === 'stain' && work.o.id === i.id, prog = i.prog ?? 0;
      e.g.position.set(i.x, 0.05, i.z); e.g.rotation.y = i.id; // cada una girada distinta, pero quieta
      e.g.scale.setScalar((1 - prog * 0.7) * (near ? 1.08 + Math.sin(t * 6) * 0.05 : 1));
      label(e, near || prog > 0 ? `<div class="bub">🧽</div>${prog > 0 ? bar(prog) : ''}` : '', 0);
      project(e.tag, i.x, 0, i.z + (sim.z > i.z ? -1 : 1)); // al otro lado, para no tapar al que limpia
      continue;
    }
    const e = ent(i.id, () => M.item(i.k)); lerpTo(e, 'items', i);
    e.y = (e.y ?? i.y) + (i.y - (e.y ?? i.y)) * Math.min(1, dt * 20);
    e.g.position.set(e.x, i.air ? e.y : 0.12 + Math.sin(t * 3 + i.id) * 0.04, e.z);
    if (i.air) e.g.rotation.x += dt * 9; else { e.g.rotation.x = 0; e.g.rotation.y += dt * (i.k === 'coin' ? 3 : 0.4); }
  }
  for (const [id, e] of ents) if (!e.seen) { scene.remove(e.g); e.tag?.remove(); ents.delete(id); }

  s.stations.forEach((st, i) => {
    const v = stations[i], u = v.g.userData, info = STATION_INFO[st.type];
    v.g.visible = !isLocked(st, s);
    if (!v.g.visible) { setHTML(v.tag, ''); return; }
    v.g.rotation.z = isBroken(st) ? 0.12 : 0; if (u.plant) u.plant.visible = !isBroken(st);
    if (isBroken(st)) { setHTML(v.tag, ''); return; }
    if (v.k !== st.item) {
      if (v.item) v.g.remove(v.item);
      v.item = st.item ? M.item(st.item) : null; v.k = st.item;
      if (v.item) { v.item.position.y = st.type === 'pot' ? 1.2 : 0.86; v.g.add(v.item); }
    }
    if (u.plant) u.plant.scale.setScalar(Math.max(0.12, 1 - st.grow / (st.mod?.time ?? BAL.gardenGrow)));
    if (u.glow) u.glow.visible = !!st.item && st.item !== 'burnt';
    if (u.statue) { if (u.symbol !== s.religion.symbol) { u.symbol = s.religion.symbol; u.statue.clear(); u.statue.add(M.statue(u.symbol)); } const z = 0.9 + Math.min(1, s.faith / BAL.dayGoals.at(-1)) * 0.75; u.statue.scale.set(z, z * (1 + Math.sin(t * 2.5) * 0.04), z); u.candles.forEach((c, n) => { c.visible = n < st.n; }); }
    let h = info.icon ? `<i>${info.icon} ${info.name}${st.type === 'shop' ? ` ${costOf(s, BAL.candlePrice)}$` : ''}</i>` : '', y = 1.5;
    if (st.type === 'pot') {
      y = 2.1;
      if (st.item === 'burnt') { h = '<div class="bub bad">💀</div>'; if (Math.random() < dt * 5) burst(st.x, st.z, '#2a2430', 1, 1.5); }
      else if (isMeal(st.item)) h = `<div class="bub ${st.prog > 0.5 ? 'bad' : ''}">${st.prog > 0.5 ? '🔥' : '🍲'} <small>×${st.n}</small></div>${bar(1 - st.prog, '#EF5350')}`;
      else if (st.item) h += bar(st.prog, '#FFC857');
    } else if (st.type === 'altar') { y = 3.3; h = `<i>🕯️ ${st.n}/${BAL.candlesMax}</i>`; }
    else if (st.type === 'shop') y = 2.4;
    else if (st.prog > 0) h += bar(st.prog);
    setHTML(v.tag, h); project(v.tag, st.x, y, st.z);
  });

  const place = (r, tg) => { r.visible = !!tg; if (tg) { r.position.x = tg.o.x; r.position.z = tg.o.z; r.scale.setScalar((tg.kind === 'stain' ? 0.85 : tg.o.w ? Math.min(1.45, Math.max(tg.o.w, tg.o.d) * 0.72) : 0.5) + Math.sin(t * 6) * 0.03); } };
  place(useRing, use); place(workRing, work);
  const hints = [], main = mainTarget(m, s)?.mode, key = (mode, k) => (main === mode ? '🖱️' : k); // el clic hace una de las dos cosas; la otra, con su tecla
  if (use) {
    const st = use.kind === 'station' ? use.o : null;
    const what = m.held ? (st?.type === 'trash' ? 'tirar a la basura' : st ? `poner ${ITEMS[m.held].name}` : `alimentar a ${use.o.name}`)
      : `coger ${ITEMS[st ? (st.type === 'wax' ? 'wax' : st.type === 'shop' ? 'candle' : st.item) : use.o.k].name}`;
    hints.push([key('use', 'E'), what]);
  } else if (m.held) hints.push(['E', 'soltar']);
  if (work) hints.push([key('work', 'Espacio'), work.kind === 'feature' ? work.o.verb : RECIPES[work.o.type].verb]);
  if (canEat(m, s)) hints.push(['R', 'comértela']);
  if (s.phase === 'play' && s.part === 'work' && isWild(m)) hints.push(['🖱️', 'golpe'], ['mantener', 'golpe cargado'], ['🖱️ dcho.', 'esquivar']);
  else if (m.held) hints.push(['🖱️ dcho.', 'lanzar']);
  setHTML($('#hint'), hints.map(([a, b]) => `<span><kbd>${a}</kbd> ${b}</span>`).join(''));
}
requestAnimationFrame(frame);
