// Progreso del culto: nivel, rango y camino de los días. Solo pantalla, sin gráficos: se puede usar en Node. Archivo de A.
import { BAL } from '../shared/balance.js';
import { symbolOf } from '../shared/religion.js';

// el nivel sube con cada meta de fe alcanzada; hay uno más que días
export const RANKS = ['Rumor de barrio', 'Club de garaje', 'Grupo sospechoso', 'Fe de moda', 'Religión seria', 'Leyenda viva'];
export const levelOf = (faith) => BAL.dayGoals.filter((n) => faith >= n).length + 1;
/** { level, rank, from, to, k }: k es el avance hacia el nivel siguiente, de 0 a 1; `to` null = ya no hay más */
export function rankOf(faith) {
  const level = levelOf(faith), from = BAL.dayGoals[level - 2] ?? 0, to = BAL.dayGoals[level - 1] ?? null;
  return { level, rank: RANKS[Math.min(level, RANKS.length) - 1], from, to, k: to === null ? 1 : Math.max(0, (faith - from) / (to - from)) };
}
/** Los días como un camino de medallones: encendido el que ya tiene su meta */
export function pathHtml(s) {
  const goals = BAL.dayGoals;
  return `<div class="path">${goals.map((n, i) => {
    const day = i + 1, done = s.faith >= n, today = s.phase !== 'lobby' && day === s.day;
    return `<div class="${done ? 'done' : ''}${today ? ' today' : ''}"><i>${done ? '✓' : day === goals.length ? symbolOf(s).icon : day}</i><b>Día ${day}</b><small>${n} fe</small></div>`;
  }).join('')}</div>`;
}
/** Nivel, rango y cuánto falta para el siguiente */
export function rankHtml(s) {
  const r = rankOf(s.faith);
  return `<div class="rank"><i>${r.level}</i><div><b>${r.rank}</b><div class="xp"><u style="width:${r.k * 100}%"></u></div><small>${r.to === null ? 'Nivel máximo: sois leyenda' : `Faltan ${Math.ceil(r.to - s.faith)} de fe para «${RANKS[r.level]}»`}</small></div></div>`;
}
