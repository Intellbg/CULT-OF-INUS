// Limpiar la iglesia: manchas que salen en la jornada y frenan la fe pasiva. Archivo de B.
// Una mancha es un objeto suelto (`items`) de tipo 'stain': así llega sola a la pantalla.
import { STEP, MAP, STAIN, RECIPES, edgeDist, mult } from '../../shared/config.js';
import { count } from '../../shared/features/missions.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const cleaning = {
  stains() { return this.items.filter((i) => i.k === 'stain'); },

  /** Parte de la fe pasiva que queda: 1 con la iglesia limpia, 0 con el máximo de manchas */
  cleanMult() {
    const extra = Math.max(0, this.stains().length - STAIN.free);
    return Math.max(0, 1 - extra / (STAIN.max - STAIN.free));
  },

  /** Cada cierto tiempo sale una mancha, solo en la jornada; cada día se empieza a contar de cero */
  dirty() {
    if (!this.live || this.part !== 'work') { this.stainT = STAIN.every; return; }
    this.stainT = (this.stainT ?? STAIN.every) - STEP * mult('stain', this);
    if (this.stainT > 0) return;
    this.stainT = STAIN.every;
    if (this.stains().length < STAIN.max) this.addStain();
  },

  /** Busca un hueco libre, para no estorbar al usar estaciones ni al dar sermones */
  addStain() {
    for (let i = 0; i < 20; i++) {
      const o = { x: (this.rng() * 2 - 1) * (MAP.x - 1), z: (this.rng() * 2 - 1) * (MAP.z - 1) };
      if (this.stations.some((s) => edgeDist(s, o) < STAIN.gap)) continue;
      if ([...this.stains(), ...this.followers, ...this.visitors].some((q) => dist(q, o) < STAIN.gap)) continue;
      return this.spawn('stain', o.x, o.z, { prog: 0 });
    }
    return null;
  },

  /** `rate` son los segundos trabajados: si limpian dos a la vez, se suman */
  scrub(p, id, rate) {
    const o = this.items.find((i) => i.id === id && i.k === 'stain');
    if (!o) return;
    // quieto, mira a la mancha: se entiende qué está limpiando
    if (Math.hypot(p.vx, p.vz) < 1 && dist(p, o) > 0.1) p.a = Math.atan2(o.x - p.x, o.z - p.z);
    const before = o.prog ?? 0;
    o.prog = before + rate / RECIPES.stain.time;
    // nubecillas mientras se frota: la primera, nada más empezar
    if (!before || Math.floor(before * STAIN.puffs) !== Math.floor(o.prog * STAIN.puffs)) this.emit('poof', o);
    if (o.prog < 1) return;
    this.items = this.items.filter((i) => i !== o);
    this.emit('done', o); count(this, 'clean');
  },
};
