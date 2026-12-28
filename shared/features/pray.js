// Rezar: junto a la estatua, con Espacio y en la jornada, sube la fe de todos los fieles. Archivo de A.
import { STATIONS } from '../tasks.js';
import { credit } from './score.js';
import { calm, nervous } from './temple.js';
import { TEMPLE, owns } from './upgrades.js';

// por cada jugador que reza y cada segundo: up, paciencia que recupera quien espera; zeal, fe (de 0 a 100) que sube a cada fiel; score, lo que cuenta en el marcador
export const PRAYER = { up: 2.5, zeal: 4, enough: 85, score: 0.5 };
const ALTAR = STATIONS.find((s) => s.type === 'altar');

export default {
  start(g) { g.mod.pray = { beat: 0 }; },

  // solo si a alguien le hace falta: si no, Espacio no hace nada
  targets(p, s) {
    if (s.phase !== 'play' || !(s.mod.tutorial || nervous(s) || s.followers.some((f) => f.zeal < PRAYER.enough))) return [];
    return [{ x: ALTAR.x, z: ALTAR.z, w: ALTAR.w, d: ALTAR.d, feature: 'pray', id: 'pray', verb: 'rezar: anima a los fieles y calma a quien espera' }];
  },

  work(p, o, rate, g) {
    if (o.feature !== 'pray') return;
    const power = rate * (owns(g, 'altar') ? TEMPLE.pray : 1); // el altar de lujo no cuenta más en el marcador
    calm(g, PRAYER.up * power);
    for (const f of g.followers) f.zeal = Math.min(100, f.zeal + PRAYER.zeal * power);
    credit(g, p, rate * PRAYER.score);
    // de vez en cuando, un fiel se emociona
    if ((g.mod.pray.beat += rate) < 1.5) return;
    g.mod.pray.beat = 0;
    const f = g.followers[Math.floor(g.rng() * g.followers.length)];
    if (f) g.emit('emote', f, { id: f.id, e: '🙌' });
  },
};
