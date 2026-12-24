// Dogmas que se votan cada noche. Archivo de A.
// Los que llevan `ask` responden a una pregunta importante; el resto son menores y salen al azar.
export const QUESTIONS = { entry: '¿Cómo se entra en la fe?' };
export const NIGHT_QUESTION = { 1: 'entry' }; // noche -> pregunta
export const COMMANDMENTS = {
  open: { ask: 'entry', icon: '🚪', name: 'Puertas abiertas', bad: 'Tienen menos paciencia', good: 'Llega el doble de gente y caben más' },
  trial: { ask: 'entry', icon: '🏅', name: 'La Gran Prueba', bad: 'Llega la mitad de gente', good: 'Cada uno que se une da mucha más fe' },
  norun: { icon: '🐌', name: 'Prohibido correr', bad: 'Nadie puede correr', good: 'Fe pasiva constante' },
  chickens: { icon: '🐔', name: 'Los pollos son sagrados', bad: 'Se multiplican y estorban', good: 'Ponen huevos: directos a la olla' },
  impure: { icon: '💸', name: 'El dinero es impuro', bad: 'Tocar monedas te ralentiza', good: 'Las monedas valen el triple' },
  floor: { icon: '🔥', name: 'El suelo es sagrado', bad: 'Lo que cae al suelo se desintegra', good: 'Rituales con +60% de fe' },
  nowork: { icon: '😴', name: 'El trabajo es pecado', bad: 'Estaciones mucho más lentas', good: 'La gente espera el doble' },
};
export const LAW = { noRunFaith: 0.12, impureMult: 3, impureSlow: 3, floorRitual: 1.6, workMult: 0.6, workFade: 0.55,
  openVisitors: 0.5, openFade: 1.25, openSeats: 6, openLeave: 0.25, trialVisitors: 2, trialFade: 0.65 };
