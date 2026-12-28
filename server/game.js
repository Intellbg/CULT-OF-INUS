// Simulación autoritativa: estado y orden de cada tick. Las reglas están en systems/. Archivo de A.
// No sabe nada de la red: recibe entradas y expone estado.
import { STEP, BAL, PARTS, STATIONS, MAX_PLAYERS, stepPlayer, run, BY_NAME, isMeal, newReligion, symbolOf, ballot, stepOf, founded, place as at } from '../shared/config.js';
import { religion } from './systems/religion.js';
import { ritual } from './systems/ritual.js';
import { days } from './systems/days.js';
import { faith } from './systems/faith.js';
import { votes } from './systems/votes.js';
import { tasks } from './systems/tasks.js';
import { physics } from './systems/physics.js';
import { chickens } from './systems/chickens.js';

const NAMES = ['Paco', 'Benita', 'Eusebio', 'Chelo', 'Wilson', 'Maruja', 'Ramiro', 'Tecla', 'Fermín', 'Puri', 'Gonzalo', 'Nati', 'Braulio', 'Loli', 'Isidro', 'Vicenta'];
const EMOTES = ['😂', '🙏', '😱', '💃', '😡'];
const MAX_QUEUE = 20;
const r2 = (n) => Math.round(n * 100) / 100;

export class Game {
  constructor(rng = Math.random) {
    this.rng = rng; this.nextId = 1; this.players = []; this.events = [];
    this.religion = newReligion(rng); // sigue entre partidas
    this.reset('lobby');
  }

  id() { return this.nextId++; }

  emit(k, o, extra = {}) { const e = { k, x: r2(o?.x ?? 0), z: r2(o?.z ?? 0), ...extra }; this.events.push(e); run('event', e, this); }

  has(law) { return this.laws.includes(law); }

  get live() { return this.phase === 'play'; }

  /** Fe que se pide hoy */
  get goal() { return BAL.dayGoals[this.day - 1]; }

  reset(phase) {
    this.phase = phase; this.mod = {}; this.day = 1; this.part = null; this.time = 0; this.faith = 0; this.money = 0; this.reason = '';
    this.laws = []; this.vote = null; this.breedT = 8; this.coinT = BAL.coinEvery / 2;
    this.items = []; this.visitors = []; this.npcs = []; this.chickens = []; this.followers = [];
    this.stats = { meals: 0, rituals: 0, converts: 0, lost: 0 };
    this.stations = STATIONS.map((s) => ({ ...s, item: null, prog: 0, n: 0, grow: 0, mod: {} }));
    for (let i = 0; i < BAL.chickens; i++) { const c = at('garden', (this.rng() - 0.5) * 8, this.rng()); this.addChicken(c.x, c.z); }
    for (const p of this.players) { this.place(p); p.mod = {}; run('player', p, this); }
    run('start', this);
  }

  start() { if (!this.live && this.players.length) { this.reset('play'); this.startDay(1); } }

  name() { return NAMES[Math.floor(this.rng() * NAMES.length)]; }

  place(p) { Object.assign(p, { x: -3 + p.slot * 2, z: 2, vx: 0, vz: 0, a: 0, held: null, more: 0, slow: 0, bump: 0, work: false, idle: 0, ready: false }); }

  join(name) {
    if (this.players.length >= MAX_PLAYERS) return null;
    let slot = 0;
    while (this.players.some((p) => p.slot === slot)) slot++;
    const p = { id: this.id(), slot, name, queue: [], seq: 0, mod: {} };
    this.place(p); this.players.push(p); run('player', p, this);
    return p;
  }

  leave(id) {
    const p = this.players.find((q) => q.id === id);
    if (!p) return;
    if (p.held) this.spawn(p.held, p.x, p.z);
    this.players = this.players.filter((q) => q !== p);
    if (this.vote) delete this.vote.by[id];
    for (const by of Object.values(this.religion.by)) delete by[id];
    if (!this.players.length) { this.religion = newReligion(this.rng); this.reset('lobby'); }
  }

  /** Entrada ya validada: { s, x, z, r, w, a } */
  input(p, inp) { if (p.queue.length < MAX_QUEUE) p.queue.push(inp); }

  act(p, a) {
    run('act', p, a, this);
    if (a === 'use') this.use(p);
    else if (a === 'swap') run('swap', p, this);
    else if (a === 'eat') run('eat', p, this);
    else if (a === 'throw') this.throwItem(p);
    else if (a === 'emote') this.emit('emote', p, { id: p.id, e: [...EMOTES, symbolOf(this).icon][Math.floor(this.rng() * (EMOTES.length + 1))] });
    else if (a?.includes(':')) { const [name, id] = a.split(':'); if (this.live && Object.hasOwn(BY_NAME, name)) BY_NAME[name].pick?.(p, id, this); }
    else if (a === 'lobby') { if (!this.live) { this.reset('lobby'); this.refound(); } }
    else if (['v0', 'v1', 'v2'].includes(a)) {
      const n = Number(a[1]);
      if (this.phase === 'lobby') { this.found(p, { vote: Object.keys(ballot(stepOf(this.religion)) ?? {})[n] }); return; }
      if (!this.vote) run('choose', p, n, this); else if (n < 2) this.vote.by[p.id] = n;
    }
    else if (a?.startsWith('dev-')) this.cheat(a);
    else if (a === 'start') { if (this.phase === 'lobby' && this.guided && !founded(this.religion)) this.found(p, { ready: true }); else if (!this.live) this.start(); else if (PARTS[this.part].skip) p.ready = true; }
  }

  /** Atajos para probar sin esperar. Solo con `npm run dev` */
  cheat(a) {
    if (!this.dev || !this.live) return;
    if (a === 'dev-next') { this.vote = null; if (this.mod.tutorial) BY_NAME.tutorial.pick(null, 'skip', this); else this.nextPart(); }
    else if (a === 'dev-faith') this.faith += 50;
    else if (a === 'dev-money') this.money += 20;
  }

  tick() {
    for (const p of this.players) {
      p.idle += STEP;
      // normalmente 1 entrada por tick; se recupera poco a poco si la red las agrupa
      for (let n = p.queue.length > 3 ? 2 : 1; n > 0 && p.queue.length; n--) {
        const inp = p.queue.shift();
        if (inp.x || inp.z || inp.w || inp.a) p.idle = 0;
        stepPlayer(p, inp, this);
        p.work = inp.w; p.seq = inp.s;
        if (inp.a) this.act(p, inp.a);
      }
      if (!isMeal(p.held)) p.more = 0; // al perder el plato se pierde la bandeja entera
      if (p.idle > 0.5) { p.work = false; p.vx *= 0.8; p.vz *= 0.8; }
      p.slow = Math.max(0, p.slow - STEP); p.bump = Math.max(0, p.bump - STEP);
    }
    this.bumps(); this.work(); this.cook(); this.physics(); this.birds();
    if (this.live) this.dayTick(); else if (this.phase === 'lobby') this.foundTick();
  }

  finish(phase, reason) { this.phase = phase; this.reason = reason; this.vote = null; }

  snapshot() {
    const s = {
      t: 's', dev: this.dev || undefined, phase: this.phase, reason: this.reason, time: Math.ceil(this.time),
      day: this.day, days: BAL.dayGoals.length, part: this.part, goal: this.goal, faith: r2(this.faith), money: this.money, mod: this.mod,
      religion: this.religion, laws: this.laws, seats: this.seats, stats: this.stats,
      vote: this.vote && { ask: this.vote.ask, opts: this.vote.opts, by: this.vote.by, t: Math.ceil(this.vote.t) },
      players: this.players.map((p) => ({ id: p.id, slot: p.slot, name: p.name, x: p.x, z: p.z, vx: p.vx, vz: p.vz, a: r2(p.a), held: p.held, more: p.more || undefined, slow: r2(p.slow), busy: !!p.busy, ready: p.ready, mod: p.mod, s: p.seq })),
      stations: this.stations.map((q) => ({ item: q.item, prog: r2(q.prog), n: q.n, grow: r2(q.grow), mod: q.mod })),
      items: this.items.map((i) => ({ id: i.id, k: i.k, x: r2(i.x), y: r2(i.y), z: r2(i.z), air: i.air, prog: i.k === 'stain' ? r2(i.prog ?? 0) : undefined })),
      followers: this.followers.map((f) => ({ id: f.id, name: f.name, x: f.x, z: f.z, zeal: Math.round(f.zeal), mod: f.mod })),
      visitors: this.visitors.map((v) => ({ id: v.id, name: v.name, x: v.x, z: v.z, prog: r2(v.prog), wait: Math.ceil(v.wait), mod: v.mod })),
      npcs: this.npcs.map((n) => ({ id: n.id, name: n.name, x: r2(n.x), z: r2(n.z), color: n.color, hungry: n.hungry || undefined, mod: n.mod })),
      chickens: this.chickens.map((c) => ({ id: c.id, x: r2(c.x), z: r2(c.z), a: r2(c.a) })),
      ev: this.events,
    };
    this.events = [];
    return s;
  }
}

// cada sistema añade sus métodos a Game: dentro de ellos, `this` es la partida
for (const system of [religion, ritual, days, faith, votes, tasks, physics, chickens]) Object.defineProperties(Game.prototype, Object.getOwnPropertyDescriptors(system));
