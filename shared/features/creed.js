// El credo: las pequeñas ventajas de lo que se vota al fundar la religión (CREED, en shared/religion.js). Archivo de A.
import { CREED_POWER as P } from '../religion.js';

const is = (s, step, id) => s.religion?.[step] === id;

export default {
  start(g) {
    if (!g.live) return;
    if (is(g, 'origin', 'sky')) g.faith += P.faith;
    if (is(g, 'origin', 'drawer')) g.money += P.money;
    if (is(g, 'origin', 'dream')) g.addFollower(g.id(), g.name(), 90);
  },
  skill: (p, o, g) => (o.feature === 'pray' && is(g, 'teach', 'song') ? P.pray : 1),
  servings: (st, g) => (is(g, 'teach', 'food') ? P.servings : 1),
  fade: (f, g) => (is(g, 'after', 'party') ? P.fade : 1),
  lose: (f, g) => (is(g, 'after', 'hen') ? P.lose : 1),
  coins: (g) => (is(g, 'after', 'snack') ? P.coins : 1),
};
