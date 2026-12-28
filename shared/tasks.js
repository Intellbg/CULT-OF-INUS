// Objetos, estaciones y recetas. Archivo de B.
import { BAL } from './balance.js';
import { costOf } from './religion.js';
import { ROOM_STATIONS } from './rooms/index.js';

// Lo que se planta. seed: precio de la semilla; grow: segundos que tarda; gives: cuántos da al cosechar. Todo se replanta solo: la semilla se paga una vez.
// power: lo que hace su sopa a quien se la come (los efectos, en features/soups.js)
export const PLANTS = {
  turnip: { name: 'nabo', icon: '🥕', color: '#e27bd0', seed: 1, grow: 8, gives: 1, price: 1, power: { icon: '💪', text: 'Te cansas la mitad' } },
  chili: { name: 'guindilla', icon: '🌶️', color: '#EF5350', seed: 4, grow: 14, gives: 2, price: 2, power: { icon: '🏃', text: 'Corres un 25% más' } },
  pumpkin: { name: 'calabaza', icon: '🎃', color: '#FFA53D', seed: 6, grow: 20, gives: 2, price: 3, power: { icon: '🔨', text: 'Trabajas un 50% más rápido' } },
  mushroom: { name: 'seta', icon: '🍄', color: '#8f6fd8', seed: 6, grow: 16, gives: 2, price: 3, power: { icon: '👁️', text: 'Al recibir a alguien, descartas una zona' } },
};
export const SOUP_TIME = 60; // segundos que dura un poder; con dos ingredientes iguales, el doble
/** Qué hay en una parcela: nabos mientras nadie la cambie; null = vacía */
export const plantOf = (st) => (st.mod?.plant === undefined ? 'turnip' : st.mod.plant);

// price: lo que pagan en el pueblo por ello. Sin price, no se vende
export const ITEMS = {
  turnip: { name: 'nabo', icon: '🥕' }, chopped: { name: 'nabo picado', icon: '🥗' },
  egg: { name: 'huevo sagrado', icon: '🥚' }, meal: { name: 'guiso', icon: '🍲' },
  burnt: { name: 'carbón', icon: '💀' }, wax: { name: 'cera', icon: '🧈' },
  candle: { name: 'vela', icon: '🕯️', price: 5 }, coin: { name: 'moneda', icon: '🪙' },
  amulet: { name: 'amuleto', icon: '📿', price: 6 }, robe: { name: 'túnica', icon: '👘', price: 12 },
  idol: { name: 'ídolo de madera', icon: '🗿', price: 8, relic: true }, crown: { name: 'corona de cristal', icon: '👑', price: 14, relic: true }, // reliquias: features/wild.js
  stain: { name: 'mancha', icon: '🧽' }, can: { name: 'regadera', icon: '🪣' },
};

// semillas, cosechas y picados. seedOf, cropOf y cutOf dicen de qué planta son
const CUT = { turnip: 'chopped' }; // planta -> su picado
for (const [id, p] of Object.entries(PLANTS)) {
  CUT[id] ??= 'chopped_' + id;
  ITEMS['seed_' + id] = { name: 'semilla de ' + p.name, icon: '🌰', seedOf: id };
  ITEMS[id] = { name: p.name, icon: p.icon, price: p.price, cropOf: id };
  ITEMS[CUT[id]] = { name: `${p.name} ${p.name.endsWith('a') ? 'picada' : 'picado'}`, icon: id === 'turnip' ? '🥗' : p.icon, cutOf: id };
}
// sopas: una por ingrediente, una doble y una por pareja. powers: { planta: segundos }. El huevo no da ningún poder
const SOUP_COLORS = {
  turnip: '#f2a6e0', chili: '#EF5350', pumpkin: '#FFA53D', mushroom: '#8f6fd8',
  turnip_turnip: '#c73fae', chili_chili: '#a81818', pumpkin_pumpkin: '#d97900', mushroom_mushroom: '#5a3bb0',
  turnip_chili: '#ff5f9a', turnip_pumpkin: '#ffc2a0', turnip_mushroom: '#b9a0ff', chili_pumpkin: '#ff6a1f', chili_mushroom: '#9c2f5f', pumpkin_mushroom: '#8a6a3a',
};
const soupId = (list) => (list.join() === 'turnip' ? 'meal' : 'soup_' + (list.join('_') || 'egg')); // la de nabo es el guiso de siempre
ITEMS.soup_egg = { name: 'sopa de huevo', icon: '🍲', soup: true, color: '#fff3c4', powers: {} };
for (const [key, color] of Object.entries(SOUP_COLORS)) {
  const list = key.split('_'), [a, b] = list, twice = a === b;
  const name = twice ? `sopa doble de ${PLANTS[a].name}` : 'sopa de ' + list.map((k) => PLANTS[k].name).join(' y ');
  ITEMS[soupId(list)] = { name, icon: '🍲', soup: true, color, powers: Object.fromEntries(list.map((k) => [k, SOUP_TIME * (twice ? 2 : 1)])) };
}
/** Qué sopa sale de uno o dos ingredientes ya picados */
export function soupOf(...cut) {
  const order = Object.keys(PLANTS);
  return soupId(cut.map((k) => ITEMS[k]?.cutOf).filter(Boolean).sort((a, b) => order.indexOf(a) - order.indexOf(b)));
}

/** ¿Es un plato listo para comer? Una sopa nueva se añade a ITEMS con `soup: true` */
export const isMeal = (k) => k === 'meal' || !!ITEMS[k]?.soup;

// los muebles de cada zona están en rooms/<zona>.js
export const STATIONS = ROOM_STATIONS;
export const STATION_INFO = {
  garden: { icon: '🌱', name: 'Huerto' }, trash: { icon: '🗑️', name: 'Basura' }, board: { icon: '🔪', name: 'Tabla' },
  pot: { icon: '🍳', name: 'Olla' }, wax: { icon: '🧈', name: 'Cera' }, factory: { icon: '🕯️', name: 'Velas' },
  shop: { icon: '🏪', name: 'Vela' }, altar: { icon: '🕯️', name: 'Altar' }, counter: { icon: '', name: 'Mesa' }, table: { icon: '🍽️', name: 'Comedor' },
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
export const COOKABLE = [...Object.values(CUT), 'egg'];
/** En qué se convierte algo al picarlo en la tabla */
export const cutOf = (k) => CUT[ITEMS[k]?.cropOf];

export function accepts(st, k) {
  switch (st.type) {
    case 'trash': return true;
    case 'counter': return !st.item;
    case 'table': return isMeal(k) && (st.mod?.dishes?.length ?? 0) < 8;
    case 'board': return !st.item && !!cutOf(k);
    case 'factory': return !st.item && RECIPES.factory.in === k;
    // el segundo ingrediente se añade mientras cuece el primero
    case 'pot': return COOKABLE.includes(k) && (!st.item || (COOKABLE.includes(st.item) && !st.mod?.second));
    // se planta en una parcela vacía o en lugar de otra planta
    case 'garden': { const seed = ITEMS[k]?.seedOf, now = plantOf(st); return !!seed && now !== seed; }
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
  if (st.type === 'garden') return !!plantOf(st) && st.grow <= 0;
  if (st.type === 'board') return !!cutOf(st.item);
  return !!RECIPES[st.type] && st.item === RECIPES[st.type].in;
}
