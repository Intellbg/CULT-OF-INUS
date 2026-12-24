// Dogmas que se votan cada noche. Archivo de A.
// Los que llevan `ask` responden a una pregunta importante; el resto son menores y salen al azar.
export const QUESTIONS = { entry: '¿Cómo se entra en la fe?' };
export const NIGHT_QUESTION = { 1: 'entry' }; // noche -> pregunta
export const COMMANDMENTS = {
  open: { ask: 'entry', icon: '🚪', name: 'Puertas abiertas', bad: 'Tienen hambre antes', good: 'Más gente y sitio; si se van, duele menos' },
  trial: { ask: 'entry', icon: '🏅', name: 'La Gran Prueba', bad: 'Llega la mitad de gente', good: 'Los fieles aguantan más el hambre' },
  norun: { icon: '🐌', name: 'Prohibido correr', bad: 'Nadie puede correr', good: 'Fe pasiva constante' },
  chickens: { icon: '🐔', name: 'Los pollos son sagrados', bad: 'Se multiplican y estorban', good: 'Ponen huevos: directos a la olla' },
  impure: { icon: '💸', name: 'El dinero es impuro', bad: 'Tocar monedas te ralentiza', good: 'Las monedas valen el triple' },
  floor: { icon: '🔥', name: 'El suelo es sagrado', bad: 'Lo que cae al suelo se desintegra', good: 'Rituales con +60% de fe' },
  nowork: { icon: '😴', name: 'El trabajo es pecado', bad: 'Estaciones mucho más lentas', good: 'Los seguidores pasan menos hambre' },
};
export const LAW = { noRunFaith: 0.12, impureMult: 3, impureSlow: 3, floorRitual: 1.6, workMult: 0.6, workHunger: 0.55,
  openVisitors: 0.5, openHunger: 1.25, openSeats: 4, openLeave: 0.25, trialVisitors: 2, trialHunger: 0.65 };
