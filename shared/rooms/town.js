// El pueblo: datos. Tarea B7.
// Posiciones dentro de la zona: x de -ancho/2 a ancho/2 y z de -fondo/2 (pared del fondo) a fondo/2. Deja libre el paso a las puertas: están en LINKS, en index.js.
// stations: [tipo, x, z, ancho, fondo, mejora, nivel]. Con mejora (shared/upgrades.js), no está hasta comprar ese nivel.   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'town', icon: '🏪', name: 'Plaza', floor: ['#b9b3c4', '#aba4b8'], wall: '#5f7fa8',
  size: [18, 10],
  stations: [
    ['shop', 8.2, -4.2],
  ],
  // ayuntamiento, tienda que compra y tienda de semillas (STALLS en features/town.js), herramientas (TOOLS en features/upgrades.js), tres casas y fuente
  solids: [[-8.2, -4.2, 1.6, 1.2], [-6.7, 0.9, 4, 2.2], [-3, -4.2, 2.4, 1.2], [3, -4.2, 2.4, 1.2], [-2.8, 0.9, 1.4, 2.2], [3.3, 0.9, 1.8, 2.2], [7.2, 0.9, 3, 2.2], [0, 1.4, 1.8, 1.8]],
};
