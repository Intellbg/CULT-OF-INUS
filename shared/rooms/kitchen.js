// La cocina: datos. Tarea C7.
// Posiciones dentro de la zona: x de -10 a 10, z de -6.5 (fondo) a 6.5. Las puertas están a los lados, en z = 0: deja libre ese pasillo.
// stations: [tipo, x, z, ancho, fondo, zona cerrada]   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'kitchen', icon: '🍳', name: 'Cocina', floor: ['#f0e4d0', '#d3a583'], wall: '#c0703f',
  stations: [
    ['trash', -5, -5.8], ['board', -2.4, -5.8], ['pot', 0.4, -5.8], ['pot', 2.4, -5.8],
    ['counter', -2, -2], ['counter', -0.7, -2], ['counter', 0.6, -2], ['counter', 1.9, -2],
    ['pot', 8.6, -5.8, 1.3, 1.2, 'kitchen'], // zona cerrada: features/zones.js
  ],
  solids: [[-8.9, 5.4, 1.3, 1.1], [8.8, 5.5, 1.6, 0.8]], // caja de nabos y barriles
};
