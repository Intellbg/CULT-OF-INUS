// Números del juego. Archivo de A.
export const STEP = 1 / 30;
export const MAX_PLAYERS = 4;
export const MAP = { x: 10, z: 6.5 };
export const COLORS = ['#EF5350', '#3D8BFF', '#56D6A0', '#FFC857'];

export const BAL = {
  dayTime: 300, goal: 100, startFollowers: 3, seats: 8,
  walk: 4.4, run: 7, accel: 14, radius: 0.4,
  hungerTime: 60, hungry: 35,           // segundos de 0 a 100; hambre mínima para aceptar comida
  gardenGrow: 5, cookTime: 7, burnTime: 9,
  mealFaith: 2.5, convertFaith: 2, ritualFaith: 10, leaveFaith: -8, passiveFaith: 0.02,
  coinValue: 2, candlePrice: 6, candlesNeeded: 3, ritualRange: 3, ritualTime: 3,
  visitorEvery: 22, visitorWait: 28,
  chickens: 3, maxChickens: 12, voteTime: 10, votesAt: [25, 60], idleTime: 12,
  // índice = número de jugadores
  hungerByPlayers: [1, 0.7, 0.8, 0.9, 1],
  faithByPlayers: [1, 1.5, 1, 0.85, 0.75],
};
