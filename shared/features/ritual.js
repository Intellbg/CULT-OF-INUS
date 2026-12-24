// El ritual: tres rondas de gestos absurdos, todos a la vez. Aquí, los datos y lo que elige cada uno; el orden, en server/systems/ritual.js. Archivo de A.
export const GESTURES = {
  hen: { icon: '🐔', name: 'La gallina' },
  hands: { icon: '🙌', name: 'Manos arriba' },
  spin: { icon: '🌀', name: 'La peonza' },
  flip: { icon: '🤸', name: 'La voltereta' },
};
// do: el que pide la estatua · not: cualquiera menos ese · same: todos el mismo, sin decir cuál
export const ROUNDS = ['do', 'not', 'same'];
export const RITUAL = { round: 6, show: 1.6, late: 15, worst: 0.5, best: 1.25 }; // segundos por ronda y enseñando el resultado; con cuánto tiempo se empieza aunque falte gente; fe si se falla todo y si se acierta todo

/** ¿Acierta `id` en esta ronda? `all` son las respuestas de todos los que participan */
export function right(m, id, all) {
  if (!id) return false;
  const kind = ROUNDS[m.n];
  return kind === 'do' ? id === m.ask : kind === 'not' ? id !== m.ask : all.every((q) => q === id);
}

export default {
  // g.mod.ritual, solo durante el ritual: { n: ronda, ask, order: orden de los botones, by: { jugador: gesto }, t, show: null o [aciertos, de cuántos], hits, asked, who }
  pick(p, id, g) {
    const m = g.mod.ritual;
    if (m && !m.show && m.who.includes(p.id) && Object.hasOwn(GESTURES, id)) m.by[p.id] = id;
  },
};
