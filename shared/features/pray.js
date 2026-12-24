// Rezar: junto a la estatua, con Espacio y en la jornada, sube la fe de todos los fieles. Archivo de A.
import { STATIONS } from '../tasks.js';
import { credit } from './score.js';
import { calm, nervous } from './temple.js';

export const PRAYER = { up: 2.5, score: 0.5 }; // puntos de fe (de 0 a 100) por segundo, a cada fiel y por cada jugador que reza; y cuánto cuenta cada punto en el marcador
const ALTAR = STATIONS.find((s) => s.type === 'altar');

export default {
  start(g) { g.mod.pray = { beat: 0 }; },

  // solo si a alguien le hace falta: si no, Espacio no hace nada
  targets(p, s) {
    if (s.phase !== 'play' || !nervous(s)) return [];
    return [{ x: ALTAR.x, z: ALTAR.z, w: ALTAR.w, d: ALTAR.d, feature: 'pray', id: 'pray', verb: 'rezar: calma a quien espera' }];
  },

  work(p, o, rate, g) {
    if (o.feature !== 'pray') return;
    calm(g, PRAYER.up * rate);
    credit(g, p, rate * PRAYER.score);
    // de vez en cuando, un fiel se emociona
    if ((g.mod.pray.beat += rate) < 1.5) return;
    g.mod.pray.beat = 0;
    const f = g.followers[Math.floor(g.rng() * g.followers.length)];
    if (f) g.emit('emote', f, { id: f.id, e: '🙌' });
  },
};
