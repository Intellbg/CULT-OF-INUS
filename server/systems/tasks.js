// Tareas manuales: coger, dejar, trabajar, cocinar. Archivo de B.
import { STEP, BAL, LAW, RECIPES, isOpen, isLocked, costOf, kindOf, run, mult, accepts, isMeal, ITEMS, PLANTS, plantOf, cutOf, soupOf, canTake, canWork, edgeDist, useTarget, workTarget } from '../../shared/config.js';
import { cleaning } from './cleaning.js';
import { entry } from './entry.js';

export const tasks = {
  ...cleaning,
  ...entry,

  use(p) {
    const t = useTarget(p, this);
    if (p.held) {
      if (t?.kind === 'station') { if (this.put(t.o, p.held)) this.spend(p); }
      else if (t?.kind === 'person') { this.feed(t.o, p); this.spend(p); }
      // junto a una estación que no lo admite no se suelta: evita tirar cosas sin querer
      else if (this.stations.some((s) => edgeDist(s, p) < 0.7 && (s.x - p.x) * Math.sin(p.a) + (s.z - p.z) * Math.cos(p.a) > 0)) this.emit('nope', p);
      else { const k = p.held; this.spend(p); this.land(this.spawn(k, p.x + Math.sin(p.a) * 0.7, p.z + Math.cos(p.a) * 0.7)); }
      return;
    }
    if (t?.kind === 'item') { this.items = this.items.filter((i) => i !== t.o); p.held = t.o.k; }
    else if (t?.kind === 'station') {
      p.held = this.take(t.o);
      // con bandeja caben más platos de la misma olla
      if (isMeal(p.held) && t.o.type === 'pot') while ((p.more ?? 0) + 1 < mult('carry', p, this) && isMeal(t.o.item)) { this.take(t.o); p.more = (p.more ?? 0) + 1; }
    }
  },

  /** Se acaba lo que lleva en la mano; si le quedan platos en la bandeja, solo uno */
  spend(p) { if (p.more > 0) p.more--; else p.held = null; },

  put(st, k) {
    if (!accepts(st, k) || isLocked(st, this)) return false;
    if (st.type === 'altar') { st.n++; st.prog = 0; }
    else if (st.type === 'garden') {
      if (plantOf(st) && st.grow <= 0) this.spawn(plantOf(st), st.x, st.z + st.d / 2 + 0.4); // lo que ya estaba listo no se pierde
      this.plant(st, ITEMS[k].seedOf); st.prog = 0;
    } else if (st.type === 'pot' && st.item) st.mod.second = k; // sigue cociendo igual
    else if (st.type !== 'trash') { st.item = k; st.prog = 0; }
    this.emit('put', st);
    return true;
  },

  /** Deja la parcela con esa planta recién puesta; null = vacía */
  plant(st, id) { st.mod.plant = id; st.mod.time = st.grow = PLANTS[id]?.grow ?? 0; },

  take(st) {
    if (!canTake(st, this)) return null;
    if (st.type === 'wax') return 'wax';
    if (st.type === 'shop') { this.money -= costOf(this, BAL.candlePrice); return 'candle'; }
    // la olla da varias raciones; mientras quede alguna, se puede quemar
    if (st.type === 'pot' && isMeal(st.item) && --st.n > 0) return st.item;
    const k = st.item; st.item = null; st.prog = 0;
    return k;
  },

  /** Da de comer a alguien con hambre. `p` es quien le ha dado el plato, si sigue en la partida */
  feed(f, p) {
    f.hungry = false; this.stats.meals++;
    this.addFaith(BAL.mealFaith, f); run('fed', p, f, this);
    this.spawn('coin', f.x + (this.rng() - 0.5), f.z - 1.3);
  },

  work() {
    this.dirty();
    const rate = STEP * (this.has('nowork') ? LAW.workMult : 1);
    for (const p of this.players) {
      p.busy = false;
      if (!p.work) continue;
      const t = workTarget(p, this);
      if (!t) continue;
      p.busy = true;
      const own = rate * mult('skill', p, t.o, this);
      if (t.kind === 'visitor') {
        p.busy = this.welcome(t.o, own);
      } else if (t.kind === 'stain') this.scrub(p, t.o.id, own);
      else if (t.kind === 'feature') run('work', p, t.o, own, this);
      else if (t.o.type !== 'altar') {
        const st = t.o, rec = RECIPES[st.type];
        st.prog += own / rec.time;
        if (st.prog < 1) continue;
        st.prog = 0; this.emit('done', st);
        if (st.type !== 'garden') { st.item = cutOf(st.item) ?? rec.out; continue; }
        const id = plantOf(st), { gives, again } = PLANTS[id];
        this.plant(st, again ? id : null);
        // uno a la mano, si está libre; el resto, al suelo
        for (let i = 0; i < gives; i++) if (!p.held) p.held = id; else this.spawn(id, p.x, p.z);
      }
    }
    const altar = this.stations.find((s) => s.type === 'altar');
    if (!canWork(altar, this)) return;
    // el ritual exige a todos los jugadores activos
    const need = this.players.filter((p) => p.idle < BAL.idleTime);
    const ready = need.filter((p) => p.work && edgeDist(altar, p) < BAL.ritualRange - 1);
    if (need.length && ready.length === need.length) {
      altar.prog += rate / BAL.ritualTime;
      if (altar.prog >= 1) {
        const candles = altar.n;
        altar.prog = 0; altar.n = 0; this.stats.rituals++;
        this.addFaith(candles * BAL.candleFaith * (this.has('floor') ? LAW.floorRitual : 1) * (kindOf(this).ritual ?? 1), altar);
        this.emit('ritual', altar);
      }
    } else altar.prog = Math.max(0, altar.prog - STEP / 2);
  },

  cook() {
    if (!isOpen(this)) return;
    const slow = this.has('nowork') ? LAW.workMult : 1;
    for (const st of this.stations) {
      if (st.type === 'garden') st.grow = Math.max(0, st.grow - STEP * mult('grow', st, this));
      if (st.type !== 'pot' || !st.item || st.item === 'burnt') continue;
      const cooking = !isMeal(st.item);
      st.prog += STEP * slow / (cooking ? BAL.cookTime : BAL.burnTime / mult('burn', st, this));
      if (st.prog < 1) continue;
      st.prog = 0; st.item = cooking ? soupOf(st.item, st.mod.second) : 'burnt'; delete st.mod.second; st.n = cooking ? BAL.potServings : 0;
      this.emit(cooking ? 'done' : 'burnt', st);
    }
  },
};
