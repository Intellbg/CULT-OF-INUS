// El huerto: datos. Tarea C8.
// Posiciones dentro de la zona: x de -ancho/2 a ancho/2 y z de -fondo/2 (pared del fondo) a fondo/2. Deja libre el paso a las puertas: están en LINKS, en index.js.
// stations: [tipo, x, z, ancho, fondo, zona cerrada]   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'garden', icon: '🌱', name: 'Huerto', floor: ['#8fbf6a', '#84b35f'], wall: '#7a5a3a',
  size: [13, 8],
  stations: [
    ['garden', 0.2, -2.6, 1.6, 1.6], ['garden', 2.2, -2.6, 1.6, 1.6], ['garden', -4.6, 2.2, 1.6, 1.6], ['garden', -1.6, 2.2, 1.6, 1.6],
    ['garden', -5.6, -3.1, 1.6, 1.6, 'yard'], // zona cerrada: features/zones.js
  ],
  // caja: STORES, en features/storage.js. Pozo: WELL, en features/garden.js
  solids: [[4.9, -3, 2.6, 1.6], [4.6, 2.2, 1.3, 1.3]],
};
