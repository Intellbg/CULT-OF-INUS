// El huerto: datos. Tarea C8.
// Posiciones dentro de la zona: x de -ancho/2 a ancho/2 y z de -fondo/2 (pared del fondo) a fondo/2. Deja libre el paso a las puertas: están en LINKS, en index.js.
// stations: [tipo, x, z, ancho, fondo, mejora, nivel]. Con mejora (shared/upgrades.js), no está hasta comprar ese nivel.   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'garden', icon: '🌱', name: 'Huerto', floor: ['#8fbf6a', '#84b35f'], wall: '#7a5a3a',
  size: [13, 8],
  // el campo: dos filas de tres. Se empieza con dos parcelas, las más cercanas al pozo
  stations: [
    ['garden', -1.6, 2.45, 1.6, 1.6], ['garden', -3.5, 2.45, 1.6, 1.6],
    ['garden', -5.4, 2.45, 1.6, 1.6, 'plots', 1], ['garden', -1.6, -0.35, 1.6, 1.6, 'plots', 2], ['garden', -3.5, -0.35, 1.6, 1.6, 'plots', 3], ['garden', -5.4, -0.35, 1.6, 1.6, 'plots', 4],
  ],
  // caja: STORES, en features/storage.js. Pozo: WELL, en features/garden.js
  solids: [[4.9, -3, 2.6, 1.6], [4.6, 2.2, 1.3, 1.3]],
};
