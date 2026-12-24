// Muchos dioses: cada amanecer se elige entre todos qué dios ayuda ese día. Solo con ese tipo de fe. Archivo de A.
// Sirve de ejemplo de menú: las opciones están en public/features/gods.js y aquí llega lo elegido, en `pick`.
export const GODS = {
  rain: { icon: '🌧️', name: 'Dios de la Lluvia', text: 'El huerto crece el doble de rápido' },
  naps: { icon: '😴', name: 'Diosa de la Siesta', text: 'A los fieles les dura más la fe' },
  rush: { icon: '👟', name: 'Dios de las Prisas', text: 'Todos os movéis más rápido' },
  pans: { icon: '🍳', name: 'Diosa de las Sartenes', text: 'La comida tarda el doble en quemarse' },
};
const on = (s) => s.religion?.kind === 'many';

/** Dios de hoy: el más votado; con empate, el primero de la lista. null si nadie ha votado */
export function godOf(s) {
  const by = Object.values(s.mod?.gods?.by ?? {});
  if (!on(s) || !by.length) return null;
  const n = (k) => by.filter((v) => v === k).length;
  return Object.keys(GODS).reduce((a, b) => (n(b) > n(a) ? b : a));
}

export default {
  start(g) { g.mod.gods = { by: {}, last: null }; },
  // el de ayer descansa
  dawn(g) { g.mod.gods = { by: {}, last: godOf(g) }; },
  pick(p, id, g) { if (on(g) && g.part === 'dawn' && Object.hasOwn(GODS, id) && id !== g.mod.gods.last) g.mod.gods.by[p.id] = id; },

  grow: (st, g) => (godOf(g) === 'rain' ? 2 : 1),
  fade: (f, g) => (godOf(g) === 'naps' ? 0.7 : 1),
  speed: (p, inp, s) => (godOf(s) === 'rush' ? 1.15 : 1),
  burn: (st, g) => (godOf(g) === 'pans' ? 0.5 : 1),
};
