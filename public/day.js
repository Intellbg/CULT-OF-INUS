// Aspecto de cada parte del día y textos de la noche. Sin gráficos: se puede probar en Node. Archivo de C.
import { PARTS, COMMANDMENTS, QUESTIONS } from '../shared/config.js';

// from -> to: la luz avanza mientras corre el reloj. sun: [x, y, z] del sol o la luna
const look = (bg, sky, ground, hemi, sunColor, sunPower, sun, altar = 0) => ({ bg, sky, ground, hemi, sunColor, sunPower, sun, altar });
export const LIGHT = {
  dawn: { from: look('#6d4a7c', '#ffc9c0', '#5b4a8c', 1.1, '#ff9d7a', 1.5, [-13, 6, 6]), to: look('#a8708a', '#ffe0c8', '#6a4d9a', 1.5, '#ffc493', 2.1, [-10, 11, 7]) },
  work: { from: look('#4f6fa8', '#fff1d8', '#6a4d9a', 1.7, '#ffe9c4', 2.3, [-7, 15, 8]), to: look('#5f6aa0', '#fff1d8', '#6a4d9a', 1.7, '#ffdca0', 2.3, [7, 14, 8]) },
  ritual: { from: look('#8a3f4f', '#ffb482', '#5a3a80', 1.15, '#ff7e3d', 2.2, [12, 7, 6], 14), to: look('#4d2550', '#d98aa0', '#46306a', 0.9, '#ff5a3d', 1.5, [14, 4, 5], 26) },
  night: { from: look('#10142e', '#6f86d6', '#251c48', 0.85, '#8fb0ff', 0.9, [-6, 14, 5], 22), to: look('#10142e', '#6f86d6', '#251c48', 0.85, '#8fb0ff', 0.9, [-6, 14, 5], 22) },
};
const LOBBY = look('#302047', '#fff1d8', '#6a4d9a', 1.7, '#ffe2b0', 2.3, [-7, 15, 8]);

/** Avance de la parte actual, de 0 a 1 */
export const progress = (s) => (s?.part ? Math.max(0, Math.min(1, 1 - s.time / PARTS[s.part].time)) : 0);

/** Luz que toca ahora: dos aspectos y cuánto mezclar */
export function lightAt(s) {
  const l = s?.phase === 'play' && LIGHT[s.part];
  return l ? { ...l, k: progress(s) } : { from: LOBBY, to: LOBBY, k: 0 };
}

/** Qué hay que hacer ahora, en una frase */
export function todo(s) {
  switch (s.part) {
    case 'dawn': return 'Repartíos las tareas';
    case 'work': return 'Recibid a la gente en Rezo, adivinad qué quiere y atendedla en su zona';
    case 'ritual': return 'Todos junto a la estatua: haced los gestos que pide';
    case 'night': return s.vote ? 'Votad un dogma' : 'Leed el dogma y seguid';
  }
  return '';
}

/** Quién ha votado cada opción: [jugadores de la 1, jugadores de la 2] */
export const voters = (players, by) => [0, 1].map((i) => players.filter((p) => by[p.id] === i));

/** Cómo entra en el culto quien está en la puerta: depende del dogma y, en La Gran Prueba, de por qué prueba va */
const TRIAL = [
  { icon: '😵‍💫', sign: 'Mareadlo: Espacio', verb: 'marear' },
  { icon: '🎯', sign: 'Lanzadle algo: F', verb: 'seguir la prueba' },
  { icon: '📖', sign: 'Que jure en el altar: Espacio', verb: 'tomar juramento' },
];
export function entry(s, v) {
  if (s.laws.includes('trial')) return TRIAL[Math.min(v.step ?? 0, TRIAL.length - 1)];
  if (s.laws.includes('open')) return { icon: '👋', sign: '', verb: 'saludar' };
  return { icon: '🤔', sign: '', verb: 'sermón' };
}

/** Lo que cuenta la pantalla de noche */
export function nightInfo(s) {
  const faith = Math.floor(s.faith), ok = s.faith >= s.goal;
  const law = s.vote ? null : s.laws.at(-1) ?? null;
  return {
    title: `Noche del día ${s.day}`,
    ok, goal: ok ? `✅ Meta cumplida: ${faith} de ${s.goal} de fe` : `❌ Meta sin cumplir: ${faith} de ${s.goal} de fe`,
    ask: QUESTIONS[s.vote?.ask] ?? 'Elegid un dogma',
    law: law && { id: law, ...COMMANDMENTS[law] },
    // quién ha terminado ya: de votar o de leer
    players: s.players.map((p) => ({ id: p.id, slot: p.slot, name: p.name, done: s.vote ? s.vote.by[p.id] !== undefined : p.ready })),
  };
}
