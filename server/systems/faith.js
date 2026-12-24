// Fe, seguidores y visitantes. Archivo de A.
import { STEP, BAL, LAW, seatPos, visitorPos } from '../../shared/config.js';

const r2 = (n) => Math.round(n * 100) / 100;

export const faith = {
  /** Fieles que caben */
  get seats() { return BAL.seats + (this.has('open') ? LAW.openSeats : 0); },

  addFollower(id, name, hunger) {
    const used = this.followers.map((f) => f.seat);
    let seat = 0;
    while (used.includes(seat)) seat++;
    if (seat >= this.seats) return false;
    this.followers.push({ id, name, hunger, seat, ...seatPos(seat) });
    return true;
  },

  addFaith(v, o) {
    if (!this.live) return;
    if (v > 0) v *= BAL.faithByPlayers[this.players.length] ?? 1;
    this.faith = Math.max(0, this.faith + v);
    if (o) this.emit('faith', o, { v: r2(v) });
  },

  convert(v) {
    this.visitors = this.visitors.filter((q) => q !== v);
    if (!this.addFollower(v.id, v.name, 10)) return;
    this.stats.converts++; this.addFaith(BAL.convertFaith, v);
    this.emit('convert', v, { n: v.name });
  },

  // solo durante la jornada: de noche nadie pasa hambre
  community() {
    // cleanMult lo pone B: 1 = iglesia limpia, menos cuanto más sucia
    this.addFaith((this.followers.length * BAL.passiveFaith * (this.cleanMult?.() ?? 1) + (this.has('norun') ? LAW.noRunFaith : 0)) * STEP);

    const rate = 100 / BAL.hungerTime * (BAL.hungerByPlayers[this.players.length] ?? 1) * (this.has('nowork') ? LAW.workHunger : 1);
    // B puede dar a cada fiel su propio aguante (`need`); si no, manda el dogma
    const need = this.has('open') ? LAW.openHunger : this.has('trial') ? LAW.trialHunger : 1;
    for (const f of [...this.followers]) {
      f.hunger += rate * (f.need ?? need) * STEP;
      if (f.hunger < 100) continue;
      this.followers = this.followers.filter((q) => q !== f); this.stats.lost++;
      this.addFaith(BAL.leaveFaith * (this.has('open') ? LAW.openLeave : 1), f); this.emit('leave', f, { n: f.name });
    }

    // si arrivals() (de B) devuelve true, él decide quién llega
    if (!this.arrivals?.() && (this.visitorT -= STEP) <= 0) {
      this.visitorT = BAL.visitorEvery * (this.has('open') ? LAW.openVisitors : 1) * (this.has('trial') ? LAW.trialVisitors : 1);
      const spot = [0, 1].find((i) => !this.visitors.some((v) => v.spot === i));
      if (spot !== undefined && this.followers.length + this.visitors.length < this.seats) {
        this.visitors.push({ id: this.id(), name: this.name(), spot, ...visitorPos(spot), prog: 0, wait: BAL.visitorWait });
      }
    }
    for (const v of this.visitors) v.wait -= STEP;
    this.visitors = this.visitors.filter((v) => v.wait > 0);
  },
};
