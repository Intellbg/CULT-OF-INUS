// Fe, seguidores y visitantes. Archivo de A.
import { credit } from '../../shared/features/score.js';
import { STEP, BAL, LAW, seatPos, visitorPos, run, mult } from '../../shared/config.js';

const r2 = (n) => Math.round(n * 100) / 100;

export const faith = {
  /** Fieles que caben */
  get seats() { return BAL.seats + (this.has('open') ? LAW.openSeats : 0); },

  addFollower(id, name, zeal, mod = {}) {
    const used = this.followers.map((f) => f.seat);
    let seat = 0;
    while (used.includes(seat)) seat++;
    if (seat >= this.seats) return false;
    const f = { id, name, zeal, seat, mod, ...seatPos(seat) };
    this.followers.push(f); run('follower', f, this);
    return true;
  },

  /** Llega un visitante. `data`: { x, z, wait } y lo que haga falta */
  addVisitor(data) {
    const v = { id: this.id(), name: this.name(), prog: 0, mod: {}, ...data };
    this.visitors.push(v); run('visitor', v, this);
    return v;
  },

  /** Gente que no es fiel ni visitante. `data`: { x, z, color } y lo que haga falta en `mod` */
  addNpc(data) {
    const n = { id: this.id(), name: this.name(), color: '#8fa3b8', mod: {}, ...data };
    this.npcs.push(n);
    return n;
  },

  /** `p`, si se pone, es el jugador que la ha conseguido: sale en el marcador */
  addFaith(v, o, p) {
    if (!this.live) return;
    if (v > 0) v *= BAL.faithByPlayers[this.players.length] ?? 1;
    this.faith = Math.max(0, this.faith + v); this.credit(p, v);
    if (o) this.emit('faith', o, { v: r2(v) });
  },

  credit(p, v) { credit(this, p, v); },

  /** `p`: quién le ha convencido, para el marcador */
  convert(v, p = this.players.find((q) => q.id === v.by)) {
    this.visitors = this.visitors.filter((q) => q !== v);
    if (!this.addFollower(v.id, v.name, 90, v.mod)) return;
    this.stats.converts++; this.addFaith(BAL.convertFaith, v, p);
    this.emit('convert', v, { n: v.name });
  },

  // solo durante la jornada: de noche nadie pierde la fe
  community() {
    // cleanMult lo pone B: 1 = iglesia limpia, menos cuanto más sucia
    this.addFaith((this.followers.reduce((n, f) => n + mult('faith', f, this), 0) * BAL.passiveFaith * (this.cleanMult?.() ?? 1) + (this.has('norun') ? LAW.noRunFaith : 0)) * STEP);

    const rate = 100 / BAL.zealTime * (BAL.zealByPlayers[this.players.length] ?? 1) * (this.has('nowork') ? LAW.workFade : 1);
    // B puede dar a cada fiel su propio aguante (`need`); si no, manda el dogma
    const need = this.has('open') ? LAW.openFade : this.has('trial') ? LAW.trialFade : 1;
    for (const f of [...this.followers]) {
      f.zeal -= rate * (f.need ?? need) * mult('fade', f, this) * STEP;
      if (f.zeal > 0) continue;
      this.followers = this.followers.filter((q) => q !== f); this.stats.lost++;
      this.addFaith(BAL.leaveFaith * (this.has('open') ? LAW.openLeave : 1), f); this.emit('leave', f, { n: f.name });
    }

    // si arrivals() (de B) devuelve true, él decide quién llega
    if (!this.arrivals?.() && (this.visitorT -= STEP) <= 0) {
      this.visitorT = BAL.visitorEvery * (this.has('open') ? LAW.openVisitors : 1) * (this.has('trial') ? LAW.trialVisitors : 1);
      const spot = [0, 1].find((i) => !this.visitors.some((v) => v.spot === i));
      if (spot !== undefined && this.followers.length + this.visitors.length < this.seats) {
        this.addVisitor({ spot, ...visitorPos(spot), wait: BAL.visitorWait });
      }
    }
    for (const v of this.visitors) v.wait -= STEP * mult('wait', v, this);
    this.visitors = this.visitors.filter((v) => v.wait > 0);
  },
};
