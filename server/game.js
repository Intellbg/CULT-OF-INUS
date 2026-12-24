// Simulación autoritativa. No sabe nada de la red: recibe entradas y expone estado.
import {
  STEP, BAL, LAW, STATIONS, RECIPES, COMMANDMENTS, SERMON_TIME, MAX_PLAYERS, MAP,
  seatPos, visitorPos, collide, stepPlayer, accepts, canTake, edgeDist, useTarget, workTarget,
} from '../shared/config.js';

const NAMES = ['Paco', 'Benita', 'Eusebio', 'Chelo', 'Wilson', 'Maruja', 'Ramiro', 'Tecla', 'Fermín', 'Puri', 'Gonzalo', 'Nati', 'Braulio', 'Loli', 'Isidro', 'Vicenta'];
const EMOTES = ['😂', '🙏', '😱', '💃', '🐸', '😡'];
const FOOD = ['turnip', 'chopped', 'meal'];
const MAX_QUEUE = 20;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const r2 = (n) => Math.round(n * 100) / 100;

export class Game {
  constructor(rng = Math.random) {
    this.rng = rng; this.nextId = 1; this.players = []; this.events = [];
    this.reset('lobby');
  }

  id() { return this.nextId++; }
  emit(k, o, extra = {}) { this.events.push({ k, x: r2(o?.x ?? 0), z: r2(o?.z ?? 0), ...extra }); }
  has(law) { return this.laws.includes(law); }
  get live() { return this.phase === 'play'; }

  reset(phase) {
    this.phase = phase; this.time = BAL.dayTime; this.faith = 0; this.money = 0; this.reason = '';
    this.laws = []; this.vote = null; this.votesDone = 0; this.visitorT = 7; this.breedT = 8;
    this.items = []; this.visitors = []; this.chickens = []; this.followers = [];
    this.stats = { meals: 0, rituals: 0, converts: 0, lost: 0 };
    this.stations = STATIONS.map((s) => ({ ...s, item: null, prog: 0, n: 0, grow: 0 }));
    for (let i = 0; i < BAL.startFollowers; i++) this.addFollower(this.id(), this.name(), 15 + i * 18);
    for (let i = 0; i < BAL.chickens; i++) this.addChicken((this.rng() - 0.5) * 8, 1 + this.rng() * 2);
    for (const p of this.players) this.place(p);
  }

  start() { if (!this.live && this.players.length) this.reset('play'); }
  name() { return NAMES[Math.floor(this.rng() * NAMES.length)]; }
  place(p) { Object.assign(p, { x: -3 + p.slot * 2, z: 1, vx: 0, vz: 0, a: 0, held: null, slow: 0, bump: 0, work: false, idle: 0 }); }

  join(name) {
    if (this.players.length >= MAX_PLAYERS) return null;
    let slot = 0;
    while (this.players.some((p) => p.slot === slot)) slot++;
    const p = { id: this.id(), slot, name, queue: [], seq: 0 };
    this.place(p); this.players.push(p);
    return p;
  }

  leave(id) {
    const p = this.players.find((q) => q.id === id);
    if (!p) return;
    if (p.held) this.spawn(p.held, p.x, p.z);
    this.players = this.players.filter((q) => q !== p);
    if (this.vote) delete this.vote.by[id];
    if (!this.players.length) this.reset('lobby');
  }

  /** Entrada ya validada: { s, x, z, r, w, a } */
  input(p, inp) { if (p.queue.length < MAX_QUEUE) p.queue.push(inp); }

  addFollower(id, name, hunger) {
    const used = this.followers.map((f) => f.seat);
    let seat = 0;
    while (used.includes(seat)) seat++;
    if (seat >= BAL.seats) return false;
    this.followers.push({ id, name, hunger, seat, ...seatPos(seat) });
    return true;
  }
  addChicken(x, z) { const c = { id: this.id(), x, z, a: 0, t: 0, dx: 0, dz: 0, egg: 4 + this.rng() * 8, eat: 0 }; collide(c, 0.25); this.chickens.push(c); }
  spawn(k, x, z, extra = {}) {
    const i = { id: this.id(), k, x, z, y: 0.2, vx: 0, vy: 0, vz: 0, air: false, by: 0, t: 0, ...extra };
    collide(i, 0.25); this.items.push(i); return i;
  }
  addFaith(v, o) {
    if (!this.live) return;
    if (v > 0) v *= BAL.faithByPlayers[this.players.length] ?? 1;
    this.faith = Math.max(0, Math.min(BAL.goal, this.faith + v));
    if (o) this.emit('faith', o, { v: r2(v) });
  }

  // ---------- acciones ----------
  act(p, a) {
    if (a === 'use') this.use(p);
    else if (a === 'throw') this.throwItem(p);
    else if (a === 'emote') this.emit('emote', p, { id: p.id, e: EMOTES[Math.floor(this.rng() * EMOTES.length)] });
    else if (a === 'v0' || a === 'v1') { if (this.vote) this.vote.by[p.id] = a === 'v0' ? 0 : 1; }
    else if (a === 'start') this.start();
  }

  use(p) {
    const t = useTarget(p, this);
    if (p.held) {
      if (t?.kind === 'station') { if (this.put(t.o, p.held)) p.held = null; }
      else if (t?.kind === 'follower') { this.feed(t.o); p.held = null; }
      // junto a una estación que no lo admite no se suelta: evita tirar cosas sin querer
      else if (this.stations.some((s) => edgeDist(s, p) < 0.7 && (s.x - p.x) * Math.sin(p.a) + (s.z - p.z) * Math.cos(p.a) > 0)) this.emit('nope', p);
      else { const k = p.held; p.held = null; this.land(this.spawn(k, p.x + Math.sin(p.a) * 0.7, p.z + Math.cos(p.a) * 0.7)); }
      return;
    }
    if (t?.kind === 'item') { this.items = this.items.filter((i) => i !== t.o); p.held = t.o.k; }
    else if (t?.kind === 'station') p.held = this.take(t.o);
  }

  put(st, k) {
    if (!accepts(st, k)) return false;
    if (st.type === 'altar') { st.n++; st.prog = 0; }
    else if (st.type !== 'trash') { st.item = k; st.prog = 0; }
    this.emit('put', st);
    return true;
  }
  take(st) {
    if (!canTake(st, this)) return null;
    if (st.type === 'wax') return 'wax';
    if (st.type === 'shop') { this.money -= BAL.candlePrice; return 'candle'; }
    const k = st.item; st.item = null; st.prog = 0;
    return k;
  }
  feed(f) {
    f.hunger = 0; this.stats.meals++;
    this.addFaith(BAL.mealFaith, f);
    this.spawn('coin', f.x + (this.rng() - 0.5), f.z - 1.3);
  }
  throwItem(p) {
    if (!p.held) return;
    const sx = Math.sin(p.a), sz = Math.cos(p.a);
    this.items.push({ id: this.id(), k: p.held, x: p.x, z: p.z, y: 1.4, vx: sx * 9 + p.vx * 0.3, vz: sz * 9 + p.vz * 0.3, vy: 5, air: true, by: p.id, t: 0 });
    p.held = null;
  }
  land(i) {
    i.air = false; i.y = 0.2; i.vx = i.vy = i.vz = 0; collide(i, 0.25);
    if (this.has('floor') && i.k !== 'coin') { this.items = this.items.filter((q) => q !== i); this.emit('poof', i); }
  }

  // ---------- simulación ----------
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
      if (p.idle > 0.5) { p.work = false; p.vx *= 0.8; p.vz *= 0.8; }
      p.slow = Math.max(0, p.slow - STEP); p.bump = Math.max(0, p.bump - STEP);
    }
    this.bumps(); this.work(); this.cook(); this.physics(); this.birds();
    if (this.live) this.community();
  }

  bumps() {
    for (const a of this.players) for (const b of this.players) {
      if (a === b) continue;
      const d = dist(a, b);
      if (d >= 0.85) continue;
      const nx = d > 0.01 ? (b.x - a.x) / d : 1, nz = d > 0.01 ? (b.z - a.z) / d : 0;
      if (a.vx * nx + a.vz * nz > 5 && b.bump <= 0) {
        b.vx += nx * 13; b.vz += nz * 13; b.bump = 1.5;
        this.emit('bump', b);
        if (b.held) {
          this.items.push({ id: this.id(), k: b.held, x: b.x, z: b.z, y: 1.4, vx: nx * 3, vz: nz * 3, vy: 6, air: true, by: b.id, t: 0 });
          b.held = null;
        }
      }
      const push = (0.85 - d) / 2;
      a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
      collide(a, BAL.radius); collide(b, BAL.radius);
    }
  }

  work() {
    const rate = STEP * (this.has('nowork') ? LAW.workMult : 1);
    for (const p of this.players) {
      p.busy = false;
      if (!p.work) continue;
      const t = workTarget(p, this);
      if (!t) continue;
      p.busy = true;
      if (t.kind === 'visitor') {
        t.o.prog += rate / SERMON_TIME;
        if (t.o.prog >= 1) this.convert(t.o);
      } else if (t.o.type !== 'altar') {
        const st = t.o, rec = RECIPES[st.type];
        st.prog += rate / rec.time;
        if (st.prog < 1) continue;
        st.prog = 0; this.emit('done', st);
        if (st.type !== 'garden') { st.item = rec.out; continue; }
        st.grow = BAL.gardenGrow;
        if (!p.held) p.held = rec.out; else this.spawn(rec.out, p.x, p.z);
      }
    }
    const altar = this.stations.find((s) => s.type === 'altar');
    if (altar.n < BAL.candlesNeeded) return;
    // el ritual exige a todos los jugadores activos
    const need = this.players.filter((p) => p.idle < BAL.idleTime);
    const ready = need.filter((p) => p.work && edgeDist(altar, p) < BAL.ritualRange - 1);
    if (need.length && ready.length === need.length) {
      altar.prog += rate / BAL.ritualTime;
      if (altar.prog >= 1) {
        altar.prog = 0; altar.n = 0; this.stats.rituals++;
        this.addFaith(BAL.ritualFaith * (this.has('floor') ? LAW.floorRitual : 1), altar);
        this.emit('ritual', altar);
      }
    } else altar.prog = Math.max(0, altar.prog - STEP / 2);
  }

  convert(v) {
    this.visitors = this.visitors.filter((q) => q !== v);
    if (!this.addFollower(v.id, v.name, 10)) return;
    this.stats.converts++; this.addFaith(BAL.convertFaith, v);
    this.emit('convert', v, { n: v.name });
  }

  cook() {
    const slow = this.has('nowork') ? LAW.workMult : 1;
    for (const st of this.stations) {
      if (st.type === 'garden') st.grow = Math.max(0, st.grow - STEP);
      if (st.type !== 'pot' || !st.item || st.item === 'burnt') continue;
      const cooking = st.item !== 'meal';
      st.prog += STEP * slow / (cooking ? BAL.cookTime : BAL.burnTime);
      if (st.prog < 1) continue;
      st.prog = 0; st.item = cooking ? 'meal' : 'burnt';
      this.emit(cooking ? 'done' : 'burnt', st);
    }
  }

  physics() {
    for (const i of [...this.items]) {
      const gone = () => { this.items = this.items.filter((q) => q !== i); };
      if (i.k === 'coin') {
        const p = this.players.find((q) => dist(q, i) < 0.9);
        if (p) {
          const v = BAL.coinValue * (this.has('impure') ? LAW.impureMult : 1);
          this.money += v; if (this.has('impure')) p.slow = LAW.impureSlow;
          this.emit('coin', i, { v }); gone();
        }
        continue;
      }
      if (!i.air) continue;
      i.t += STEP; i.vy -= 18 * STEP;
      i.x += i.vx * STEP; i.y += i.vy * STEP; i.z += i.vz * STEP;
      if (Math.abs(i.x) > MAP.x - 0.2) { i.x = Math.sign(i.x) * (MAP.x - 0.2); i.vx *= -0.5; }
      if (Math.abs(i.z) > MAP.z - 0.2) { i.z = Math.sign(i.z) * (MAP.z - 0.2); i.vz *= -0.5; }
      const p = this.players.find((q) => dist(q, i) < 0.9 && i.y < 2 && (q.id !== i.by || i.t > 0.45));
      if (p && !p.held) { p.held = i.k; this.emit('catch', p); gone(); continue; }
      if (p && p.id !== i.by) { p.vx += i.vx * 0.8; p.vz += i.vz * 0.8; i.by = p.id; i.vx *= -0.3; i.vz *= -0.3; this.emit('bump', p); }
      if (i.vy < 0 && i.y < 1.5) {
        const f = i.k === 'meal' && this.followers.find((q) => q.hunger > BAL.hungry && dist(q, i) < 0.9);
        if (f) { this.feed(f); gone(); continue; }
        const st = i.y < 1.2 && this.stations.find((s) => edgeDist(s, i) < 0.15 && this.put(s, i.k));
        if (st) { gone(); continue; }
      }
      if (i.y <= 0.2) this.land(i);
    }
  }

  birds() {
    const sacred = this.has('chickens');
    if (sacred && this.live && (this.breedT -= STEP) <= 0 && this.chickens.length < BAL.maxChickens) {
      this.breedT = 7; const c = this.chickens[0]; this.addChicken(c.x, c.z); this.emit('poof', c);
    }
    for (const c of this.chickens) {
      const food = sacred ? null : this.items.find((i) => !i.air && FOOD.includes(i.k) && dist(i, c) < 5);
      const scare = !sacred && this.players.find((p) => Math.hypot(p.vx, p.vz) > 5 && dist(p, c) < 1.8);
      let sp = 1.3;
      if (scare) { const d = dist(scare, c) || 1; c.dx = (c.x - scare.x) / d; c.dz = (c.z - scare.z) / d; c.t = 0.6; c.eat = 0; }
      else if (food && c.t <= 0.5) {
        const d = dist(food, c);
        if (d < 0.45) {
          c.dx = c.dz = 0; c.eat += STEP;
          if (c.eat > 1.5) { c.eat = 0; this.items = this.items.filter((i) => i !== food); this.emit('poof', c); }
        } else { c.dx = (food.x - c.x) / d; c.dz = (food.z - c.z) / d; c.eat = 0; }
      } else if (c.t <= 0) { const a = this.rng() * 6.28, s = this.rng() < 0.35 ? 0 : 1; c.dx = Math.sin(a) * s; c.dz = Math.cos(a) * s; c.t = 1 + this.rng() * 2; }
      if (scare) sp = 5;
      c.t -= STEP; c.x += c.dx * sp * STEP; c.z += c.dz * sp * STEP;
      if (c.dx || c.dz) c.a = Math.atan2(c.dx, c.dz);
      collide(c, 0.25);
      if (sacred && this.live && (c.egg -= STEP) <= 0) {
        c.egg = 12 + this.rng() * 8;
        if (this.items.filter((i) => i.k === 'egg').length < 5) this.spawn('egg', c.x, c.z);
      }
    }
  }

  community() {
    this.time = Math.max(0, this.time - STEP);
    this.addFaith((this.followers.length * BAL.passiveFaith + (this.has('norun') ? LAW.noRunFaith : 0)) * STEP);

    const rate = 100 / BAL.hungerTime * (BAL.hungerByPlayers[this.players.length] ?? 1) * (this.has('nowork') ? LAW.workHunger : 1);
    for (const f of [...this.followers]) {
      f.hunger += rate * STEP;
      if (f.hunger < 100) continue;
      this.followers = this.followers.filter((q) => q !== f); this.stats.lost++;
      this.addFaith(BAL.leaveFaith, f); this.emit('leave', f, { n: f.name });
    }

    if ((this.visitorT -= STEP) <= 0) {
      this.visitorT = BAL.visitorEvery;
      const spot = [0, 1].find((i) => !this.visitors.some((v) => v.spot === i));
      if (spot !== undefined && this.followers.length + this.visitors.length < BAL.seats) {
        this.visitors.push({ id: this.id(), name: this.name(), spot, ...visitorPos(spot), prog: 0, wait: BAL.visitorWait });
      }
    }
    for (const v of this.visitors) v.wait -= STEP;
    this.visitors = this.visitors.filter((v) => v.wait > 0);

    this.voting();
    if (this.faith >= BAL.goal) this.finish('win', '¡La Rana Suprema existe de verdad!');
    else if (!this.followers.length) this.finish('lose', 'Todos los seguidores se han marchado.');
    else if (this.time <= 0) this.finish('lose', 'Se acabó el día y la Rana sigue siendo mentira.');
  }

  voting() {
    if (!this.vote) {
      if (this.votesDone >= BAL.votesAt.length || this.faith < BAL.votesAt[this.votesDone]) return;
      const pool = Object.keys(COMMANDMENTS).filter((k) => !this.laws.includes(k));
      const pick = () => pool.splice(Math.floor(this.rng() * pool.length), 1)[0];
      this.votesDone++; this.vote = { opts: [pick(), pick()], by: {}, t: BAL.voteTime };
      this.emit('vote');
      return;
    }
    this.vote.t -= STEP;
    const votes = Object.values(this.vote.by);
    if (this.vote.t > 0 && votes.length < this.players.length) return;
    const b = votes.filter((v) => v === 1).length, a = votes.length - b;
    const law = this.vote.opts[a === b ? Math.floor(this.rng() * 2) : a > b ? 0 : 1];
    this.laws.push(law); this.vote = null; this.emit('law', null, { law });
  }

  finish(phase, reason) { this.phase = phase; this.reason = reason; this.vote = null; }

  snapshot() {
    const s = {
      t: 's', phase: this.phase, reason: this.reason, time: Math.ceil(this.time), faith: r2(this.faith), money: this.money,
      laws: this.laws, stats: this.stats,
      vote: this.vote && { opts: this.vote.opts, by: this.vote.by, t: Math.ceil(this.vote.t) },
      players: this.players.map((p) => ({ id: p.id, slot: p.slot, name: p.name, x: p.x, z: p.z, vx: p.vx, vz: p.vz, a: r2(p.a), held: p.held, slow: r2(p.slow), busy: !!p.busy, s: p.seq })),
      stations: this.stations.map((q) => ({ item: q.item, prog: r2(q.prog), n: q.n, grow: r2(q.grow) })),
      items: this.items.map((i) => ({ id: i.id, k: i.k, x: r2(i.x), y: r2(i.y), z: r2(i.z), air: i.air })),
      followers: this.followers.map((f) => ({ id: f.id, name: f.name, x: f.x, z: f.z, hunger: Math.round(f.hunger) })),
      visitors: this.visitors.map((v) => ({ id: v.id, name: v.name, x: v.x, z: v.z, prog: r2(v.prog), wait: Math.ceil(v.wait) })),
      chickens: this.chickens.map((c) => ({ id: c.id, x: r2(c.x), z: r2(c.z), a: r2(c.a) })),
      ev: this.events,
    };
    this.events = [];
    return s;
  }
}
