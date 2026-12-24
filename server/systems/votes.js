// Votaciones. Archivo de A.
import { STEP, BAL, COMMANDMENTS } from '../../shared/config.js';

export const votes = {
  voting() {
    if (!this.vote) {
      if (this.votesDone >= BAL.votesAt.length || this.faith < BAL.votesAt[this.votesDone]) return;
      const pool = Object.keys(COMMANDMENTS).filter((k) => !this.laws.includes(k));
      const pick = () => pool.splice(Math.floor(this.rng() * pool.length), 1)[0];
      this.votesDone++; this.vote = { opts: [pick(), pick()], by: {}, t: BAL.voteTime };
      this.emit('vote');
      return;
    }
    this.vote.t -= STEP;
    const votes = Object.values(this.vote.by);
    if (this.vote.t > 0 && votes.length < this.players.length) return;
    const b = votes.filter((v) => v === 1).length, a = votes.length - b;
    const law = this.vote.opts[a === b ? Math.floor(this.rng() * 2) : a > b ? 0 : 1];
    this.laws.push(law); this.vote = null; this.emit('law', null, { law });
  },
};
