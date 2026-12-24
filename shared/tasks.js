// Objetos, estaciones y recetas. Archivo de B.
import { BAL } from './balance.js';

export const ITEMS = {
  turnip: { name: 'nabo', icon: '🥕' }, chopped: { name: 'nabo picado', icon: '🥗' },
  egg: { name: 'huevo sagrado', icon: '🥚' }, meal: { name: 'guiso', icon: '🍲' },
  burnt: { name: 'carbón', icon: '💀' }, wax: { name: 'cera', icon: '🧈' },
  candle: { name: 'vela', icon: '🕯️' }, coin: { name: 'moneda', icon: '🪙' },
  stain: { name: 'mancha', icon: '🧽' },
};

const S = (type, x, z, w = 1.3, d = 1.2) => ({ type, x, z, w, d });
export const STATIONS = [
  S('garden', -9, -3, 1.6, 1.6), S('garden', -9, 0, 1.6, 1.6), S('garden', -9, 3, 1.6, 1.6),
  S('trash', -7, -5.8), S('board', -4.6, -5.8), S('pot', -1.8, -5.8), S('pot', 0, -5.8),
  S('wax', 3.4, -5.8), S('factory', 6, -5.8), S('shop', 9.2, -3.6),
  S('altar', 5.6, -0.4, 2, 2),
  S('counter', -4.4, -1.4), S('counter', -3.1, -1.4), S('counter', -1.8, -1.4), S('counter', -0.5, -1.4),
  // dentro de zonas cerradas (features/zones.js)
  { ...S('garden', -9.1, -5.6, 1.6, 1.6), zone: 'yard' }, { ...S('pot', 8.6, -5.8), zone: 'kitchen' },
];
export const STATION_INFO = {
  garden: { icon: '🌱', name: 'Huerto' }, trash: { icon: '🗑️', name: 'Basura' }, board: { icon: '🔪', name: 'Tabla' },
  pot: { icon: '🍳', name: 'Olla' }, wax: { icon: '🧈', name: 'Cera' }, factory: { icon: '🕯️', name: 'Velas' },
  shop: { icon: '🏪', name: 'Vela 6$' }, altar: { icon: '🐸', name: 'Altar' }, counter: { icon: '', name: 'Mesa' },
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
  crowdEvery: 40, crowdWait: 15, greetTime: 0.6, door: [[9, 1.8], [7.6, 1.8], [9, 3.3], [7.6, 3.3], [8.3, 4.7]],
  // La Gran Prueba: paciencia en cada prueba y velocidad andando
  trialWait: 30, trialSpeed: 3, hitRange: 0.9,
  // pruebas en orden; la que no tiene `time` se pasa acertándole con un objeto lanzado
  trials: [
    { at: [9, 3.3], time: 3 }, // marearlo
    { at: [2.4, 2.2] }, // lanzarle algo
    { at: [5.6, 1.8], time: 3 }, // jurar ante el altar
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
    case 'shop': return s.money >= BAL.candlePrice;
    case 'pot': return st.item === 'meal' || st.item === 'burnt';
    case 'board': case 'factory': case 'counter': return !!st.item;
  }
  return false;
}
export function canWork(st, s) {
  if (st.type === 'garden') return st.grow <= 0;
  if (st.type === 'altar') return st.n > 0 && (s.phase !== 'play' || s.part === 'ritual');
  return !!RECIPES[st.type] && st.item === RECIPES[st.type].in;
}
