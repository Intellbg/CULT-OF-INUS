// Números del juego. Archivo de A.
export const STEP = 1 / 30;
export const MAX_PLAYERS = 4;
export const MAP = { x: 6.5, z: 7.5 }; // medio ancho y medio fondo del templo; las medidas de cada zona, en rooms/
export const COLORS = ['#EF5350', '#3D8BFF', '#56D6A0', '#FFC857'];

export const BAL = {
  dayGoals: [60, 150, 240, 330, 420],   // fe acumulada que se pide cada día; hay tantos días como metas
  dayTimes: [240, 220, 200, 180, 165],  // segundos de jornada de cada día: cada vez menos
  startStains: 5, seats: 6,             // manchas con que empieza el templo; sitios para fieles (hay más al comprar bancos: upgrades.js)
  walk: 4.4, run: 7, accel: 14, radius: 0.4,
  zealTime: 600, zealLow: 25,           // fe de cada fiel, de 100 a 0: segundos de jornada en vaciarse y desde cuándo avisa
  potServings: 3,                       // raciones por ingrediente: con dos en la misma olla, el doble
  gardenGrow: 5, cookTime: 7, burnTime: 18,
  mealFaith: 6, convertFaith: 2, candleFaith: 3.5, leaveFaith: -8, passiveFaith: 0.02,
  coinValue: 1, coinEvery: 30, coinsMax: 5, // cada cuánto se le cae una moneda a algún fiel (con 3 fieles; con más, antes) y cuántas puede haber en Rezo
  candlePrice: 6, candlesMax: 9, ritualRange: 3,
  chickens: 3, maxChickens: 12, voteTime: 30, idleTime: 12,
  // índice = número de jugadores
  zealByPlayers: [1, 0.6, 0.8, 0.9, 1],
  faithByPlayers: [1, 1.4, 0.8, 0.65, 0.6],
  priceByPlayers: [1, 1, 1.35, 1.9, 2.5], // cuantos más sois, más dinero entra: mejoras y zonas cuestan más
};

// partes del día, en orden. skip: termina antes si todos pulsan Enter
export const PARTS = {
  dawn: { icon: '🌅', name: 'Amanecer', time: 45, skip: true },
  work: { icon: '☀️', name: 'Jornada', time: 240 },
  ritual: { icon: '🌇', name: 'Ritual', time: 35 },
  night: { icon: '🌙', name: 'Noche', time: 90, skip: true },
};
// en la sala se practica todo; en partida, las tareas solo funcionan durante la jornada
/** Segundos que dura la jornada de hoy */
export const workTime = (s) => BAL.dayTimes[Math.min(s.day, BAL.dayTimes.length) - 1];
export const isOpen = (s) => s.phase !== 'play' || s.part === 'work';
