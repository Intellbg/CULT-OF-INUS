// Objetos, estaciones y recetas. Archivo de B.
import { BAL } from './balance.js';
import { costOf } from './religion.js';
import { ROOM_STATIONS } from './rooms/index.js';

// price: lo que pagan en el pueblo por ello. Sin price, no se vende
export const ITEMS = {
  turnip: { name: 'nabo', icon: '🥕' }, chopped: { name: 'nabo picado', icon: '🥗' },
  egg: { name: 'huevo sagrado', icon: '🥚' }, meal: { name: 'guiso', icon: '🍲' },
  burnt: { name: 'carbón', icon: '💀' }, wax: { name: 'cera', icon: '🧈' },
  candle: { name: 'vela', icon: '🕯️', price: 5 }, coin: { name: 'moneda', icon: '🪙' },
  amulet: { name: 'amuleto', icon: '📿', price: 6 }, robe: { name: 'túnica', icon: '👘', price: 12 },
  stain: { name: 'mancha', icon: '🧽' },
};

/** ¿Es un plato listo para comer? Una sopa nueva se añade a ITEMS con `soup: true` */
export const isMeal = (k) => k === 'meal' || !!ITEMS[k]?.soup;

// los muebles de cada zona están en rooms/<zona>.js
export const STATIONS = ROOM_STATIONS;
export const STATION_INFO = {
  garden: { icon: '🌱', name: 'Huerto' }, trash: { icon: '🗑️', name: 'Basura' }, board: { icon: '🔪', name: 'Tabla' },
  pot: { icon: '🍳', name: 'Olla' }, wax: { icon: '🧈', name: 'Cera' }, factory: { icon: '🕯️', name: 'Velas' },
  shop: { icon: '🏪', name: 'Vela' }, altar: { icon: '🕯️', name: 'Altar' }, counter: { icon: '', name: 'Mesa' },
};
// estaciones que se trabajan con Espacio: entrada -> salida
export const RECIPES = {
  garden: { time: 0.9, out: 'turnip', verb: 'cosechar' },
  board: { time: 1.4, in: 'turnip', out: 'chopped', verb: 'picar' },
  factory: { time: 2, in: 'wax', out: 'candle', verb: 'fabricar vela' },
  stain: { time: 1.5, verb: 'limpiar' }, // no es una estación: es una mancha del suelo
};
// manchas: segundos entre una y otra, máximo, cuántas no molestan, hueco libre alrededor y nubecillas al limpiar una
export const STAIN = { every: 12, max: 8, free: 2, gap: 1.2, puffs: 5 };
export const SERMON_TIME = 2.2;
// cómo se entra en la fe (B2). Tiempos en segundos
export const ENTRY = {
  // Puertas abiertas: cada cuánto llega un grupo, cuánto espera, cuánto se tarda en saludar y dónde se ponen
  crowdEvery: 40, crowdWait: 15, greetTime: 0.6, door: [[4.2, 0.2], [5.7, 0.2], [2.9, 1.5], [4.3, 1.7], [5.8, 1.7]],
  // La Gran Prueba: paciencia en cada prueba y velocidad andando
  trialWait: 30, trialSpeed: 3, hitRange: 0.9,
  // pruebas en orden; la que no tiene `time` se pasa acertándole con un objeto lanzado
  trials: [
    { at: [4.8, 1], time: 3 }, // marearlo
    { at: [-4.6, 0.8] }, // lanzarle algo
    { at: [2, 0.9], time: 3 }, // jurar ante el altar
  ],
};
export const COOKABLE = ['chopped', 'egg'];

export function accepts(st, k) {
  switch (st.type) {
    case 'trash': return true;
    case 'counter': return !st.item;
    case 'board': case 'factory': return !st.item && RECIPES[st.type].in === k;
    case 'pot': return !st.item && COOKABLE.includes(k);
    case 'altar': return k === 'candle' && st.n < BAL.candlesMax;
  }
  return false;
}
export function canTake(st, s) {
  switch (st.type) {
    case 'wax': return true;
    case 'shop': return s.money >= costOf(s, BAL.candlePrice);
    case 'pot': return isMeal(st.item) || st.item === 'burnt';
    case 'board': case 'factory': case 'counter': return !!st.item;
  }
  return false;
}
export function canWork(st, s) {
  if (st.type === 'garden') return st.grow <= 0;
  if (st.type === 'altar') return st.n > 0 && (s.phase !== 'play' || s.part === 'ritual');
  return !!RECIPES[st.type] && st.item === RECIPES[st.type].in;
}
