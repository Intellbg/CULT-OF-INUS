// Fe, seguidores y visitantes. Archivo de A.
import { STEP, BAL, LAW, seatPos, visitorPos } from '../../shared/config.js';

const r2 = (n) => Math.round(n * 100) / 100;

export const faith = {
  addFollower(id, name, hunger) {
    const used = this.followers.map((f) => f.seat);
    let seat = 0;
    while (used.includes(seat)) seat++;
    if (seat >= BAL.seats) return false;
    this.followers.push({ id, name, hunger, seat, ...seatPos(seat) });
    return true;
  },

  addFaith(v, o) {
    if (!this.live) return;
    if (v > 0) v *= BAL.faithByPlayers[this.players.length] ?? 1;
    this.faith = Math.max(0, Math.min(BAL.goal, this.faith + v));
    if (o) this.emit('faith', o, { v: r2(v) });
  },

  convert(v) {
    this.visitors = this.visitors.filter((q) => q !== v);
    if (!this.addFollower(v.id, v.name, 10)) return;
    this.stats.converts++; this.addFaith(BAL.convertFaith, v);
    this.emit('convert', v, { n: v.name });
  },

  community() {
    this.time = Math.max(0, this.time - STEP);
    this.addFaith((this.followers.length * BAL.passiveFaith + (this.has('norun') ? LAW.noRunFaith : 0)) * STEP);

    const rate = 100 / BAL.hungerTime * (BAL.hungerByPlayers[this.players.length] ?? 1) * (this.has('nowork') ? LAW.workHunger : 1);
    for (const f of [...this.followers]) {
      f.hunger += rate * STEP;
      if (f.hunger < 100) continue;
      this.followers = this.followers.filter((q) => q !== f); this.stats.lost++;
      this.addFaith(BAL.leaveFaith, f); this.emit('leave', f, { n: f.name });
    }

    if ((this.visitorT -= STEP) <= 0) {
      this.visitorT = BAL.visitorEvery;
      const spot = [0, 1].find((i) => !this.visitors.some((v) => v.spot === i));
      if (spot !== undefined && this.followers.length + this.visitors.length < BAL.seats) {
        this.visitors.push({ id: this.id(), name: this.name(), spot, ...visitorPos(spot), prog: 0, wait: BAL.visitorWait });
      }
    }
    for (const v of this.visitors) v.wait -= STEP;
    this.visitors = this.visitors.filter((v) => v.wait > 0);

    this.voting();
    if (this.faith >= BAL.goal) this.finish('win', '¡La Rana Suprema existe de verdad!');
    else if (!this.followers.length) this.finish('lose', 'Todos los seguidores se han marchado.');
    else if (this.time <= 0) this.finish('lose', 'Se acabó el día y la Rana sigue siendo mentira.');
  },
};
