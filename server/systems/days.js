// Ciclo de días: amanecer -> jornada -> ritual -> noche. Archivo de A.
import { STEP, BAL, PARTS, run, say } from '../../shared/config.js';

export const days = {
  // lo suelto y lo que se lleva en la mano no pasa al día siguiente; lo guardado en estaciones, sí
  startDay(n) {
    this.day = n; this.items = [];
    for (const p of this.players) this.place(p);
    this.goPart('dawn');
  },

  goPart(part) {
    this.part = part; this.time = PARTS[part].time;
    for (const p of this.players) p.ready = false;
    this.mod.ritual = null;
    if (part === 'ritual') this.visitors = [];
    if (part === 'night') this.openVote();
    this.emit('part', null, { part });
    if (part === 'dawn' || part === 'night') run(part, this);
  },

  nextPart() {
    if (this.part === 'dawn') this.goPart('work');
    else if (this.part === 'work') this.goPart('ritual');
    else if (this.part === 'night') this.startDay(this.day + 1);
    else if (this.day < BAL.dayGoals.length) this.goPart('night');
    else if (this.faith >= this.goal) this.finish('win', say('¡{Dios} existe de verdad! {nombre}: teníais razón.', this));
    else this.finish('lose', say('Acabó el último día y {dios} sigue siendo mentira.', this));
  },

  dayTick() {
    this.time = Math.max(0, this.time - STEP);
    if (this.part === 'work') { this.community(); run('tick', this); }
    if (!this.live) return; // una novedad puede terminar la partida
    if (this.part === 'ritual') this.ritualTick();
    if (this.vote) this.voting();
    if (!this.followers.length) { this.finish('lose', 'Todos los seguidores se han marchado.'); return; }
    const altar = this.stations.find((s) => s.type === 'altar');
    const skip = PARTS[this.part].skip && !this.vote && this.players.every((p) => p.ready);
    // sin velas (o ya ofrecidas) no queda nada que hacer en el ritual; empezado, se deja acabar
    if ((this.time <= 0 && !this.mod.ritual) || skip || (this.part === 'ritual' && altar.n === 0)) this.nextPart();
  },
};
