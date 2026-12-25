// La religión del grupo: nombre, símbolo y tipo de fe. Se elige en la sala, antes de empezar. Archivo de A.
// Todo es inventado: aquí no se nombra ni se imita ninguna religión real.
import { BAL } from './balance.js';

// símbolo = la estatua (public/models.js, `statue`). Para añadir uno: una línea aquí y su modelo allí.
export const SYMBOLS = {
  frog: { icon: '🐸', name: 'Rana', god: 'la Gran Rana', one: 'una rana', sound: 'CROAC' },
  potato: { icon: '🥔', name: 'Patata', god: 'la Gran Patata', one: 'una patata', sound: '...' },
  sock: { icon: '🧦', name: 'Calcetín', god: 'el Gran Calcetín', one: 'un calcetín', sound: 'Huele a milagro' },
  hen: { icon: '🐔', name: 'Gallina', god: 'la Gran Gallina', one: 'una gallina', sound: 'CO-CO-ROCÓ' },
  moon: { icon: '🌙', name: 'Luna', god: 'la Gran Luna', one: 'una lámpara', sound: 'AUUUU' },
  robot: { icon: '🤖', name: 'Robot', god: 'el Gran Robot', one: 'una tostadora', sound: 'BIP BOP' },
};

// tipo de fe: se vota en la sala. ritual multiplica la fe del ritual; price, lo que cuestan las compras
export const KINDS = {
  one: { icon: '☝️', name: 'Un solo dios', text: 'Los rituales dan un 30% más de fe', ritual: 1.3 },
  many: { icon: '🎭', name: 'Muchos dioses', text: 'Cada amanecer elegís la ayuda de un dios distinto' },
  science: { icon: '🔬', name: 'Ciencia', text: 'Todo lo que compráis cuesta un 30% menos', price: 0.7 },
};

const WHO = ['Los Hijos', 'La Hermandad', 'La Orden', 'Los Guardianes', 'El Club', 'Los Amigos', 'La Pandilla', 'Los Sabios'];
const WHAT = ['del Microondas', 'de la Siesta', 'del Wifi Perdido', 'de la Croqueta', 'del Lunes', 'de la Tortilla', 'del Mando a Distancia', 'del Último Yogur', 'de la Pelusa', 'del Enchufe', 'del Táper Sin Tapa', 'de la Baldosa Suelta'];
export const NAME_MAX = 32;
export const randomName = (rng) => `${WHO[Math.floor(rng() * WHO.length)]} ${WHAT[Math.floor(rng() * WHAT.length)]}`;
/** Lo que escriben los jugadores, en una línea y sin caracteres invisibles. En pantalla, siempre con textContent o esc() */
export const cleanName = (t) => [...String(t ?? '').replace(/\p{C}/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, NAME_MAX).join('').trim();

export const newReligion = (rng) => ({ name: randomName(rng), symbol: Object.keys(SYMBOLS)[Math.floor(rng() * Object.keys(SYMBOLS).length)], kind: 'one', by: {} });
export const symbolOf = (s) => SYMBOLS[s.religion?.symbol] ?? SYMBOLS.frog;
export const kindOf = (s) => KINDS[s.religion?.kind] ?? KINDS.one;

/** Precio de algo que se compra, ya con el descuento de la ciencia. Vale en el servidor y en la pantalla */
export const costOf = (s, n) => Math.ceil(n * (kindOf(s).price ?? 1));

/** Precio de lo que dura toda la partida (mejoras y zonas): sube con los jugadores, que también ganan más */
export const bigCost = (s, n) => costOf(s, Math.round(n * (BAL.priceByPlayers[s.players?.length] ?? 1)));

/** Pone la religión en un texto: {nombre}, {dios} (la Gran Rana), {Dios} (La Gran Rana) y {uno} (una rana) */
export function say(text, s) {
  const y = symbolOf(s), words = { nombre: s.religion?.name ?? '', dios: y.god, Dios: y.god[0].toUpperCase() + y.god.slice(1), uno: y.one };
  return text.replace(/\{(\w+)\}/g, (all, k) => words[k] ?? all);
}
