// Cómo se entra en la fe: la multitud de Puertas abiertas y el circuito de La Gran Prueba. Archivo de B.
// Sin ninguno de los dos dogmas, siguen valiendo el visitante y el sermón de siempre.
import { STEP, BAL, LAW, ENTRY, SERMON_TIME } from '../../shared/config.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const entry = {
  /** Lo llama community() en la jornada. Devuelve true si aquí se decide quién llega */
  arrivals() {
    if (this.has('open')) this.crowd();
    else if (this.has('trial')) this.circuit();
    else return false;
    return true;
  },

  /** Puertas abiertas: llega un grupo de golpe, con los que quepan sentados */
  crowd() {
    if ((this.visitorT -= STEP) > 0) return;
    const free = this.seats - this.followers.length - this.visitors.length;
    const spots = ENTRY.door.filter(([x, z]) => !this.visitors.some((v) => dist(v, { x, z }) < 0.5)).slice(0, Math.max(0, free));
    if (!spots.length) return; // lleno: vendrán en cuanto haya sitio
    this.visitorT = ENTRY.crowdEvery;
    for (const [x, z] of spots) this.arrive(x, z, ENTRY.crowdWait);
  },

  /** La Gran Prueba: un candidato cada vez, que va andando de prueba en prueba. Llegan la mitad que sin dogma */
  circuit() {
    const v = this.visitors[0];
    this.visitorT -= STEP;
    if (!v) {
      if (this.visitorT > 0 || this.followers.length >= this.seats) return;
      this.visitorT = BAL.visitorEvery * LAW.trialVisitors;
      const [x, z] = ENTRY.trials[0].at;
      Object.assign(this.arrive(x, z, ENTRY.trialWait), { step: 0, walk: false });
      return;
    }
    const [x, z] = ENTRY.trials[v.step].at, d = dist(v, { x, z }), move = ENTRY.trialSpeed * STEP;
    v.walk = d > move;
    if (v.walk) { v.x += (x - v.x) / d * move; v.z += (z - v.z) / d * move; return; }
    v.x = x; v.z = z;
  },

  arrive(x, z, wait) {
    const v = { id: this.id(), name: this.name(), x, z, prog: 0, wait };
    this.visitors.push(v);
    return v;
  },

  /** Espacio junto a un visitante. `rate` son los segundos trabajados: entre dos se suman */
  welcome(v, rate) {
    if (this.has('trial') && v.step !== undefined) {
      const { time } = ENTRY.trials[v.step];
      if (v.walk || !time) return false;
      if ((v.prog += rate / time) >= 1) this.passTrial(v);
      return true;
    }
    if ((v.prog += rate / (this.has('open') ? ENTRY.greetTime : SERMON_TIME)) >= 1) this.convert(v);
    return true;
  },

  /** Un objeto en el aire: ¿le da al candidato que toca golpear? Vale también mientras camina */
  hitCandidate(i) {
    const v = this.visitors.find((q) => q.step !== undefined && !ENTRY.trials[q.step].time && dist(q, i) < ENTRY.hitRange);
    if (!v) return false;
    i.vx *= -0.3; i.vz *= -0.3;
    this.emit('bump', v); this.passTrial(v);
    return true;
  },

  passTrial(v) {
    if (v.step === ENTRY.trials.length - 1) { this.convert(v); return; }
    Object.assign(v, { step: v.step + 1, prog: 0, wait: ENTRY.trialWait, walk: true });
    this.emit('done', v);
  },
};
