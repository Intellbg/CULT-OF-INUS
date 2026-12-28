// Roles y habilidades: reglas. Cada amanecer se elige un rol para ese día y, a ratos, una habilidad para toda la partida. Tarea B13.
import { STEP } from '../balance.js';
import { valueOf } from '../upgrades.js';
import { STAMINA } from './stamina.js';
import { EFFECT, hasPower } from './soups.js';

export const ROLES = {
  leader: { icon: '👑', name: 'Líder', text: 'Rezas el doble de fuerte' },
  logistics: { icon: '📦', name: 'Logística', text: 'Corres un 15% más' },
  marketing: { icon: '📣', name: 'Marketing', text: 'Al recibir a alguien, descartas una zona que no es' },
  janitor: { icon: '🧹', name: 'Conserje', text: 'Limpias las manchas el triple de rápido' },
};
// levels: lo que da cada nivel; para el segundo hace falta el primero
export const SKILLS = {
  talk: { icon: '🗣️', name: 'Labia', levels: ['Atiendes a la gente en el huerto y el taller el doble de rápido', 'Quien recibes tú espera el doble en su zona'] },
  legs: { icon: '🦵', name: 'Piernas', levels: ['Te cansas la mitad', 'Andas y corres un 15% más'] },
  hands: { icon: '🧑‍🍳', name: 'Manos', levels: ['Trabajas un 30% más rápido', 'Cosechas 1 más de cada parcela'] },
  zeal: { icon: '🙏', name: 'Fervor', levels: ['Rezas un 50% más fuerte', 'Cada persona que convences da 3 de fe más'] },
};
export const POWER = { leader: 2, logistics: 1.15, janitor: 3, sermon: 2, drain: 0.5, legs: 1.15, hands: 1.3, pray: 1.5, convert: 3 };

export const roleOf = (p) => p.mod?.roles?.role ?? null;
export const levelOf = (p, id) => p.mod?.roles?.skills[id] ?? 0;
/** Frutos de más al cosechar: Manos, nivel 2, y la mejora «Cosecha abundante». Solo en el servidor: tira a suertes */
export const extraCrop = (p, g) => (levelOf(p, 'hands') >= 2 ? 1 : 0) + (g.rng() < valueOf(g, 'crop', 0) ? 1 : 0);
/** Fe de más al convencer a alguien (Fervor, nivel 2) */
export const extraFaith = (p) => (levelOf(p, 'zeal') >= 2 ? POWER.convert : 0);
/** Qué toca elegir ahora: 'role', 'skill' o ''. De noche, después de votar. Vale para la partida y para la pantalla */
export function choosing(p, s) {
  const m = p.mod?.roles;
  if (!m || s.phase !== 'play' || s.vote || !['dawn', 'night'].includes(s.part)) return '';
  if (s.part === 'dawn' && !m.role) return 'role';
  return m.picks > 0 && Object.keys(SKILLS).some((id) => levelOf(p, id) < 2) ? 'skill' : '';
}
const running = (p, inp, s) => inp.r && !s.laws.includes('norun') && !p.mod.stamina?.tired;

export default {
  // mod.roles del jugador: { role: el de hoy o null, skills: { rama: nivel }, picks: habilidades que le quedan por elegir }
  player(p) { p.mod.roles = { role: null, skills: {}, picks: 1 }; },
  dawn(g) { for (const p of g.players) p.mod.roles.role = null; },
  night(g) { for (const p of g.players) p.mod.roles.picks++; },

  // id: 'role-<rol>' o 'skill-<rama>'
  pick(p, id, g) {
    const [what, k] = id.split('-'), m = p.mod.roles;
    if (what !== choosing(p, g)) return;
    if (what === 'role' && Object.hasOwn(ROLES, k)) m.role = k;
    if (what === 'skill' && Object.hasOwn(SKILLS, k) && levelOf(p, k) < 2) { m.skills[k] = levelOf(p, k) + 1; m.picks--; }
  },

  skill(p, o) {
    if (o.feature === 'pray') return (roleOf(p) === 'leader' ? POWER.leader : 1) * (levelOf(p, 'zeal') ? POWER.pray : 1);
    if (o.feature === 'temple' || (!o.type && !o.feature)) return levelOf(p, 'talk') ? POWER.sermon : 1; // un visitante
    return (levelOf(p, 'hands') ? POWER.hands : 1) * (o.type === 'stain' && roleOf(p) === 'janitor' ? POWER.janitor : 1);
  },
  speed: (p, inp, s) => (roleOf(p) === 'logistics' && running(p, inp, s) ? POWER.logistics : 1) * (levelOf(p, 'legs') >= 2 ? POWER.legs : 1),

  move(p, inp, s) {
    const e = p.mod.stamina;
    if (!e || !levelOf(p, 'legs') || !running(p, inp, s) || Math.hypot(inp.x, inp.z) <= 0.15) return;
    // stamina.js ya ha gastado la energía de este paso y soups.js puede haber devuelto una parte: aquí, la mitad de lo que quede
    const spent = STAMINA.max * STEP / STAMINA.drain * (hasPower(p, 'turnip') ? EFFECT.drain : 1);
    e.now = Math.min(STAMINA.max, e.now + spent * (1 - POWER.drain));
  },
};
