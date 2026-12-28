// Encargos del día: tres metas concretas que pide {dios}, siempre a la vista. Dan fe; los tres, además, dinero y menos duda. Reglas y textos. Archivo de A.
// Las reglas de cada cosa avisan con count(g, 'meals'). Para un encargo nuevo: una línea en MISSIONS, su count y ponerlo en DAYS.
import { BAL } from '../balance.js';
import { room } from '../rooms/index.js';

const at = (id) => `${room(id).icon} ${room(id).name}`;
// text(n): qué se pide; how: cómo se hace; flat: lo mismo con uno que con cuatro jugadores
export const MISSIONS = {
  served: { icon: '🤝', text: (n) => `Atended a ${n} personas`, how: `Recibidlas en ${at('temple')} y dadles en su zona lo que quieren` },
  harvest: { icon: '🌱', text: (n) => `Haced ${n} cosechas`, how: `En ${at('garden')}: preparad la tierra, regad y recoged` },
  open: { icon: '🔨', text: () => 'Abrid el taller', how: 'Juntad monedas: se paga en su puerta o con las mejoras (T), en la plaza', flat: true },
  meals: { icon: '🍲', text: (n) => `Servid ${n} sopas`, how: `En ${at('kitchen')}: tabla, olla y mesa grande` },
  buy: { icon: '🛒', text: (n) => (n === 1 ? 'Comprad una mejora' : `Comprad ${n} mejoras`), how: `Con la T las veis; se compran en ${at('town')}`, flat: true },
  candles: { icon: '🕯️', text: (n) => `Poned ${n} velas en la estatua`, how: `Se hacen en ${at('workshop')}, con cera` },
  exotic: { icon: '🎃', text: (n) => `Cosechad ${n} veces algo que no sea nabo`, how: `Comprad una semilla en ${at('town')} y plantadla` },
  craft: { icon: '📿', text: (n) => `Fabricad ${n} amuletos o túnicas`, how: `Comprad su banco (T, pestaña Taller) y llevad allí una cosecha` },
  crave: { icon: '😋', text: (n) => (n === 1 ? 'Cumplid un antojo' : `Cumplid ${n} antojos`), how: 'Plantad algo que no sea nabo: habrá quien pida esa sopa' },
  school: { icon: '📖', text: (n) => `Dad catequesis a ${n} personas`, how: `En la esquina de ${at('temple')}` },
  mobs: { icon: '⚔️', text: (n) => `Tumbad ${n} bichos`, how: `En ${at('forest')}: se sale por ${at('town')}. Clic: golpe; clic derecho: esquivar` },
  relic: { icon: '🗿', text: (n) => (n === 1 ? 'Ofreced una reliquia' : `Ofreced ${n} reliquias`), how: `Materiales de ${at('forest')}, a la mesa de ${at('workshop')} y a la estatua`, flat: true },
  clean: { icon: '🧽', text: (n) => `Limpiad ${n} manchas`, how: `En ${at('temple')}, con Espacio` },
};
// cada día enseña algo nuevo y usa lo del día anterior. [encargo, cuántos jugando uno solo]
export const DAYS = [
  { title: 'Abrid las puertas', list: [['harvest', 2], ['served', 3], ['open', 1]] },
  { title: 'Que se corra la voz', list: [['meals', 4], ['buy', 1], ['candles', 2]] },
  { title: 'Una fe con marca', list: [['exotic', 2], ['craft', 2], ['school', 3]] },
  { title: 'Multitudes', list: [['mobs', 5], ['served', 7], ['crave', 1]] },
  { title: 'El gran despertar', list: [['relic', 1], ['candles', 4], ['served', 8]] },
];
export const PRIZE = { faith: [8, 12, 16, 20, 24], money: 5, doubt: 15, more: [1, 1, 1.4, 1.7, 2] }; // more: cuánto más se pide según los jugadores
export const dayTitle = (s) => DAYS[Math.min(s.day, DAYS.length) - 1].title;
/** Fe que da cada encargo de hoy, ya con lo que toca según los jugadores */
export const prizeOf = (s) => Math.round(PRIZE.faith[Math.min(s.day, DAYS.length) - 1] * (BAL.faithByPlayers[s.players.length] ?? 1));
export const allMoney = (s) => Math.round(PRIZE.money * (BAL.priceByPlayers[s.players.length] ?? 1));

/** Ha pasado algo que cuenta para los encargos */
export function count(g, id, n = 1) {
  const m = g.live && g.part === 'work' && !g.mod.tutorial && g.mod.missions, q = m && m.list.find((o) => o.id === id);
  if (!q || q.n >= q.need) return;
  q.n = Math.min(q.need, q.n + n);
  if (q.n < q.need) return;
  const all = m.list.every((o) => o.n >= o.need), v = prizeOf(g);
  g.addFaith(v / (BAL.faithByPlayers[g.players.length] ?? 1));
  if (all) { g.money += allMoney(g); g.mod.doubt.now = Math.max(0, g.mod.doubt.now - PRIZE.doubt); }
  g.emit('mission', null, { id, need: q.need, v, all });
}

export default {
  // mod.missions: { list: [{ id, n: hechos, need: pedidos }] }. Se cambian cada amanecer
  dawn(g) {
    const more = PRIZE.more[g.players.length] ?? 1;
    g.mod.missions = { list: DAYS[Math.min(g.day, DAYS.length) - 1].list.map(([id, n]) => ({ id, n: 0, need: MISSIONS[id].flat ? n : Math.round(n * more) })) };
  },
  // si el taller ya estaba abierto (por ejemplo, desde el ensayo), cuenta igual
  tick(g) { if (g.mod.zones.open.workshop) count(g, 'open'); },
};
