// La cocina: datos. Tarea C7.
// Posiciones dentro de la zona: x de -ancho/2 a ancho/2 y z de -fondo/2 (pared del fondo) a fondo/2. Deja libre el paso a las puertas: están en LINKS, en index.js.
// stations: [tipo, x, z, ancho, fondo, mejora, nivel]. Con mejora (shared/upgrades.js), no está hasta comprar ese nivel.   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'kitchen', icon: '🍳', name: 'Cocina', floor: ['#f0e4d0', '#d3a583'], wall: '#c0703f',
  size: [18, 8],
  // cada puesto es una tabla con su olla: se empieza con uno
  stations: [
    ['trash', -7.7, -3.3], ['board', -5.7, -3.3], ['pot', -3.7, -3.3],
    ['counter', -3.2, 0.2], ['counter', -1.9, 0.2],
    ['table', 4.9, 1.2, 5.2, 1.3], // la mesa grande del comedor: features/temple.js
    ['board', -1.7, -3.3, 1.3, 1.2, 'cooks', 1], ['pot', 0.3, -3.3, 1.3, 1.2, 'cooks', 1],
    ['counter', -4.5, 0.2, 1.3, 1.2, 'cooks', 2], ['counter', -0.6, 0.2, 1.3, 1.2, 'cooks', 2],
    ['board', 2.3, -3.3, 1.3, 1.2, 'cooks', 3], ['pot', 4.3, -3.3, 1.3, 1.2, 'cooks', 3],
  ],
  // nevera (STORES, en features/storage.js) y barriles
  solids: [[-8.1, 3.2, 1.3, 1.1], [8, 3.4, 1.6, 0.8]],
};
