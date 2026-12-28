// Tareas manuales: coger, dejar, trabajar, cocinar. Archivo de B.
import { STEP, BAL, LAW, RECIPES, isOpen, isLocked, isBroken, costOf, run, mult, accepts, isMeal, ITEMS, PLANTS, plantOf, cutOf, soupOf, canTake, canWork, edgeDist, useTarget, workTarget } from '../../shared/config.js';
import { extraCrop } from '../../shared/features/roles.js';
import { count } from '../../shared/features/missions.js';
import { valueOf } from '../../shared/upgrades.js';
import { cleaning } from './cleaning.js';

export const tasks = {
  ...cleaning,

  use(p) {
    const t = useTarget(p, this);
    if (p.held) {
      if (t?.kind === 'station') { if (this.put(t.o, p.held, p)) this.spend(p); }
      else if (t?.kind === 'person') { this.feed(t.o, p, p.held); this.spend(p); }
      // junto a una estación que no lo admite no se suelta: evita tirar cosas sin querer. La regadera sí: siempre se acaba al lado de una parcela
      else if (p.held !== 'can' && this.stations.some((s) => edgeDist(s, p) < 0.7 && (s.x - p.x) * Math.sin(p.a) + (s.z - p.z) * Math.cos(p.a) > 0)) this.emit('nope', p);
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

  put(st, k, p) {
    if (!accepts(st, k) || isLocked(st, this) || isBroken(st)) return false;
    if (st.type === 'altar') { st.n++; count(this, 'candles'); }
    else if (st.type === 'table') (st.mod.dishes ??= []).push({ k, by: p?.id });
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

  /** Da de comer a alguien con hambre. `p` es quien le ha dado el plato, si sigue en la partida; `k`, qué plato */
  feed(f, p, k) {
    f.hungry = false; this.stats.meals++; count(this, 'meals');
    this.addFaith(BAL.mealFaith, f, p); run('fed', p, f, this, k);
    // delante; si ahí hay un mueble, detrás: encima de la mesa nadie la alcanza
    const x = f.x + this.rng() - 0.5, back = this.stations.some((s) => edgeDist(s, { x, z: f.z - 1.3 }) < 0.4);
    this.spawn('coin', x, f.z + (back ? 0.8 : -1.3));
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
      if (t.kind === 'stain') this.scrub(p, t.o.id, own);
      else if (t.kind === 'feature') run('work', p, t.o, own, this);
      else {
        const st = t.o, rec = RECIPES[st.type];
        st.prog += own / rec.time;
        if (st.prog < 1) continue;
        st.prog = 0; this.emit('done', st);
        if (st.type !== 'garden') { st.item = cutOf(st.item) ?? rec.out; continue; }
        const id = plantOf(st), { gives } = PLANTS[id];
        this.plant(st, id); count(this, 'harvest'); if (id !== 'turnip') count(this, 'exotic'); // se replanta sola: solo hay que volver a regar
        // uno a la mano, si está libre; el resto, al suelo
        const n = gives + extraCrop(p, this);
        for (let i = 0; i < n; i++) if (!p.held) p.held = id; else this.spawn(id, p.x, p.z);
      }
    }
  },

  cook() {
    if (!isOpen(this)) return;
    const slow = this.has('nowork') ? LAW.workMult : 1;
    for (const st of this.stations) {
      if (st.type === 'garden' && !isBroken(st)) st.grow = Math.max(0, st.grow - STEP * mult('grow', st, this));
      if (st.type !== 'pot' || !st.item || st.item === 'burnt') continue;
      const cooking = !isMeal(st.item);
      st.prog += STEP * slow / (cooking ? BAL.cookTime / mult('cook', st, this) : BAL.burnTime / mult('burn', st, this));
      if (st.prog < 1) continue;
      const parts = st.mod.second ? 2 : 1;
      st.prog = 0; st.item = cooking ? soupOf(st.item, st.mod.second) : 'burnt'; delete st.mod.second; st.n = cooking ? Math.round((BAL.potServings + valueOf(this, 'bigpot', 0)) * parts * mult('servings', st, this)) : 0;
      this.emit(cooking ? 'done' : 'burnt', st);
    }
  },
};
