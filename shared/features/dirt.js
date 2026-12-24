// Suciedad que frena: reglas. Pisar una mancha frena mucho; con la iglesia muy sucia, todos van algo más lentos. Tarea C5.
export const DIRT = { reach: 0.6, step: 0.5, many: 6, slow: 0.85 }; // distancia para pisarla, freno al pisar, cuántas son demasiadas y su freno

const stains = (s) => s.items.filter((i) => i.k === 'stain');
export const onStain = (p, s) => stains(s).some((i) => Math.hypot(i.x - p.x, i.z - p.z) < DIRT.reach);
export const isFilthy = (s) => stains(s).length >= DIRT.many;

export default {
  speed: (p, inp, s) => (onStain(p, s) ? DIRT.step : 1) * (isFilthy(s) ? DIRT.slow : 1),
};
