// Votaciones. Archivo de A.
import { STEP, BAL, COMMANDMENTS, NIGHT_QUESTION } from '../../shared/config.js';

export const votes = {
  openVote() {
    const ask = NIGHT_QUESTION[this.day] ?? null; // sin pregunta: dos dogmas menores al azar
    const pool = Object.keys(COMMANDMENTS).filter((k) => (COMMANDMENTS[k].ask ?? null) === ask && !this.has(k));
    if (pool.length < 2) return;
    const pick = () => pool.splice(Math.floor(this.rng() * pool.length), 1)[0];
    this.vote = { ask, opts: ask ? pool.slice(0, 2) : [pick(), pick()], by: {}, t: BAL.voteTime };
    this.emit('vote');
  },

  voting() {
    this.vote.t -= STEP;
    const votes = Object.values(this.vote.by);
    if (this.vote.t > 0 && votes.length < this.players.length) return;
    const b = votes.filter((v) => v === 1).length, a = votes.length - b;
    const law = this.vote.opts[a === b ? Math.floor(this.rng() * 2) : a > b ? 0 : 1];
    this.emit('law', null, { law, opts: this.vote.opts, by: this.vote.by });
    this.laws.push(law); this.vote = null;
  },
};
