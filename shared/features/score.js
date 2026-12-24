// Marcador: cuánta fe ha dado cada jugador, hoy y en toda la partida. Archivo de A.
export default {
  // mod.score: { idJugador: { day, total } }
  start(g) { g.mod.score = {}; },
  dawn(g) { for (const q of Object.values(g.mod.score)) q.day = 0; },
};
/** Apunta `v` de fe a ese jugador. addFaith(v, donde, jugador) ya lo hace solo */
export function credit(g, p, v) {
  if (!p || !g.mod.score) return;
  const q = g.mod.score[p.id] ??= { day: 0, total: 0 };
  q.day += v; q.total += v;
}
/** Jugadores ordenados por la fe que han dado. `when`: 'day' o 'total' */
export const ranking = (s, when) => s.players.map((p) => ({ p, v: Math.round(s.mod.score?.[p.id]?.[when] ?? 0) })).sort((a, b) => b.v - a.v);
