// Fundar la religión en la sala, paso a paso y entre todos (FOUNDING, en shared/religion.js). Archivo de A.
import { STEP } from '../../shared/balance.js';
import { FOUNDING, SYMBOLS, ballot, cleanName, founded, randomName, stepOf } from '../../shared/religion.js';

// segundos que quedan para cambiar de idea cuando ya han contestado todos, y cuando solo falta alguno (que nadie bloquee la sala)
const WAIT = { all: 1.4, some: 25 };

export const religion = {
  /** Lo que pide un jugador en la sala; lo que no valga se ignora.
   * { name, dice, symbol } cambian el nombre y el símbolo · { ready } listo con el nombre · { vote } su voto en este paso
   * { random } lo que falta, al azar · { again } volver a empezar · { tutorial } con o sin ensayo */
  found(p, m) {
    if (this.phase !== 'lobby') return;
    const r = this.religion, step = stepOf(r);
    if (m.dice === true) r.name = randomName(this.rng);
    else if (typeof m.name === 'string') r.name = cleanName(m.name) || r.name;
    if (Object.hasOwn(SYMBOLS, m.symbol)) r.symbol = m.symbol;
    if (typeof m.tutorial === 'boolean') r.tutorial = m.tutorial;
    if (m.ready === true && step === 'name') (r.by.name ??= {})[p.id] = true;
    const opts = ballot(step);
    if (opts && typeof m.vote === 'string' && Object.hasOwn(opts, m.vote)) (r.by[step] ??= {})[p.id] = m.vote;
    if (m.random === true) while (!founded(r)) this.closeStep();
    if (m.again === true) this.refound();
  },

  refound() { Object.assign(this.religion, { step: 0, t: null, by: {}, kind: 'one', origin: '', teach: '', after: '' }); },

  /** Cierra el paso: gana lo más votado; con empate o sin votos, a suertes */
  closeStep() {
    const r = this.religion, step = stepOf(r), opts = ballot(step);
    if (opts) {
      const votes = Object.values(r.by[step] ?? {}), count = (id) => votes.filter((v) => v === id).length, ids = Object.keys(opts), most = Math.max(...ids.map(count)), top = ids.filter((id) => count(id) === most);
      r[step] = top[Math.floor(this.rng() * top.length)];
    }
    r.step++; r.t = null;
  },

  foundTick() {
    const r = this.religion;
    if (founded(r) || !this.players.length) return;
    const n = Object.keys(r.by[stepOf(r)] ?? {}).length;
    if (!n) { r.t = null; return; }
    r.t = n >= this.players.length ? Math.min(r.t ?? WAIT.all, WAIT.all) : r.t ?? WAIT.some;
    if ((r.t -= STEP) <= 0) this.closeStep();
  },
};
