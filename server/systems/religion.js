// Elegir la religión en la sala. Archivo de A.
import { SYMBOLS, KINDS, cleanName, randomName } from '../../shared/religion.js';

export const religion = {
  /** Cambio pedido por un jugador: { name, dice, symbol, kind }. Solo antes de empezar; lo que no valga se ignora */
  found(p, m) {
    if (this.live) return;
    const r = this.religion;
    if (m.dice === true) r.name = randomName(this.rng);
    else if (typeof m.name === 'string') r.name = cleanName(m.name) || r.name;
    if (Object.hasOwn(SYMBOLS, m.symbol)) r.symbol = m.symbol;
    if (Object.hasOwn(KINDS, m.kind)) { r.by[p.id] = m.kind; this.countKinds(); }
  },

  /** El tipo de fe más votado; con empate se queda el que estaba */
  countKinds() {
    const r = this.religion, votes = (k) => Object.values(r.by).filter((v) => v === k).length;
    for (const k of Object.keys(KINDS)) if (votes(k) > votes(r.kind)) r.kind = k;
  },
};
