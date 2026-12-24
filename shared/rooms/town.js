// El pueblo: datos. Tarea B7.
// Posiciones dentro de la zona: x de -10 a 10, z de -6.5 (fondo) a 6.5. Las puertas están a los lados, en z = 0: deja libre ese pasillo.
// stations: [tipo, x, z, ancho, fondo, zona cerrada]   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'town', icon: '🏪', name: 'Pueblo', floor: ['#b9b3c4', '#aba4b8'], wall: '#5f7fa8',
  stations: [['shop', 0, -5.6]],
  // ayuntamiento, tienda que compra y verdulería (STALLS en features/town.js), casa y fuente
  solids: [[-7.6, -5.3, 4, 2.2], [-3.2, -5.7, 2.4, 1.2], [3.2, -5.7, 2.4, 1.2], [7.8, -5.3, 3, 2.2], [0, 3.8, 1.8, 1.8]],
};
