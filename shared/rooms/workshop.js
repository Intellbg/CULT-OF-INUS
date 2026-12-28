// El taller: datos. Tarea A7.
// Posiciones dentro de la zona: x de -ancho/2 a ancho/2 y z de -fondo/2 (pared del fondo) a fondo/2. Deja libre el paso a las puertas: están en LINKS, en index.js.
// stations: [tipo, x, z, ancho, fondo, mejora, nivel]. Con mejora (shared/upgrades.js), no está hasta comprar ese nivel.   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'workshop', icon: '🔨', name: 'Taller', floor: ['#b98a6a', '#ad7d5d'], wall: '#7a4fb0',
  size: [13, 8],
  stations: [
    ['wax', -5.4, -3.3, 1.3, 1.2, 'candles'], ['factory', -3.4, -3.3, 1.3, 1.2, 'candles'], // se compran: features/upgrades.js
  ],
  // bancos de amuletos y de túnicas: BENCHES en features/workshop.js. Mesa de reliquias: TABLE en features/wild.js
  solids: [[4.6, 2.5, 1.8, 1.2], [-0.2, -3.3, 1.8, 1.2], [3.6, -3.3, 2.2, 1.2]],
};
