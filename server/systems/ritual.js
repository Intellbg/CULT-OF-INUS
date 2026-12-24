// Orden del ritual: esperar a todos, tres rondas y repartir la fe. Archivo de A.
import { STEP, BAL, LAW, edgeDist, kindOf } from '../../shared/config.js';
import { GESTURES, RITUAL, ROUNDS, right } from '../../shared/features/ritual.js';

export const ritual = {
  /** En cada paso de la parte del ritual */
  ritualTick() {
    const altar = this.stations.find((s) => s.type === 'altar');
    const near = this.players.filter((p) => edgeDist(altar, p) < BAL.ritualRange - 1);
    let m = this.mod.ritual;
    if (!m) {
      // hacen falta todos los que estén jugando; con el tiempo casi acabado, basta con los que hayan venido
      const need = this.players.filter((p) => p.idle < BAL.idleTime);
      if (!altar.n || !near.length || (this.time > RITUAL.late && need.some((p) => !near.includes(p)))) return;
      m = this.mod.ritual = { n: -1, hits: {}, asked: 0 };
      this.ritualRound(m);
    }
    m.who = near.map((p) => p.id);
    m.t -= STEP;
    if (m.show) {
      if (m.t > 0) return;
      if (m.n < ROUNDS.length - 1) this.ritualRound(m); else this.ritualEnd(altar, m);
      return;
    }
    if (m.t > 0 && !(near.length && near.every((p) => m.by[p.id]))) return;
    const all = near.map((p) => m.by[p.id]), ok = near.filter((p) => right(m, m.by[p.id], all));
    for (const p of near) this.emit('emote', p, { id: p.id, e: `${GESTURES[m.by[p.id]]?.icon ?? '💤'}${ok.includes(p) ? '✅' : '❌'}` });
    for (const p of ok) m.hits[p.id] = (m.hits[p.id] ?? 0) + 1;
    m.asked += near.length; m.show = [ok.length, near.length]; m.t = RITUAL.show;
  },

  ritualRound(m) {
    const ids = Object.keys(GESTURES), order = [];
    while (ids.length) order.push(...ids.splice(Math.floor(this.rng() * ids.length), 1));
    Object.assign(m, { n: m.n + 1, ask: order[Math.floor(this.rng() * order.length)], order, by: {}, t: RITUAL.round, show: null });
  },

  ritualEnd(altar, m) {
    const hits = Object.values(m.hits).reduce((a, b) => a + b, 0), good = m.asked ? hits / m.asked : 0;
    const faith = altar.n * BAL.candleFaith * (this.has('floor') ? LAW.floorRitual : 1) * (kindOf(this).ritual ?? 1) * (RITUAL.worst + (RITUAL.best - RITUAL.worst) * good);
    altar.n = 0; this.mod.ritual = null; this.stats.rituals++;
    const before = this.faith; this.addFaith(faith, altar);
    // a cada uno, su parte según los aciertos
    for (const p of this.players) if (m.hits[p.id]) this.credit(p, (this.faith - before) * m.hits[p.id] / hits);
    this.emit('ritual', altar);
  },
};
