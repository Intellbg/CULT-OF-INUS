// Leyes que se votan. Archivo de A.
export const COMMANDMENTS = {
  norun: { icon: '🐌', name: 'Prohibido correr', bad: 'Nadie puede correr', good: 'Fe pasiva constante' },
  chickens: { icon: '🐔', name: 'Los pollos son sagrados', bad: 'Se multiplican y estorban', good: 'Ponen huevos: directos a la olla' },
  impure: { icon: '💸', name: 'El dinero es impuro', bad: 'Tocar monedas te ralentiza', good: 'Las monedas valen el triple' },
  floor: { icon: '🔥', name: 'El suelo es sagrado', bad: 'Lo que cae al suelo se desintegra', good: 'Rituales con +60% de fe' },
  nowork: { icon: '😴', name: 'El trabajo es pecado', bad: 'Estaciones mucho más lentas', good: 'Los seguidores pasan menos hambre' },
};
export const LAW = { noRunFaith: 0.12, impureMult: 3, impureSlow: 3, floorRitual: 1.6, workMult: 0.6, workHunger: 0.55 };
