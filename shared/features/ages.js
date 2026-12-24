// Edad de los fieles: reglas. La edad se decide al llegar y dicta cuánto esperan, lo que les dura la fe y la que dan. Tarea B4.

// patience: cuánto aguanta esperando (0.6 = se va un 40% antes); fade (rapidez con que pierden la fe) y faith (la que dan) multiplican
export const AGES = {
  young: { from: 18, to: 30, patience: 0.6, fade: 1.25, faith: 1 },
  adult: { from: 31, to: 60, patience: 1, fade: 1, faith: 1 },
  old: { from: 61, to: 90, patience: 2, fade: 0.75, faith: 1.25 },
};
const KINDS = Object.keys(AGES);
/** Datos de la edad de un fiel o visitante */
export const ageOf = (o) => AGES[o.mod?.ages?.kind] ?? AGES.adult;

// mod.ages: { kind: 'young' | 'adult' | 'old', years }. Cada grupo sale una de cada tres veces
function born(o, g) {
  if (o.mod.ages) return; // era visitante: conserva la suya
  const kind = KINDS[Math.floor(g.rng() * KINDS.length)], { from, to } = AGES[kind];
  o.mod.ages = { kind, years: from + Math.floor(g.rng() * (to - from + 1)) };
}

export default {
  visitor: born,
  follower: born,
  wait: (v) => 1 / ageOf(v).patience,
  fade: (f) => ageOf(f).fade,
  faith: (f) => ageOf(f).faith,
};
