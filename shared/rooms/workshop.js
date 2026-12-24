// El taller: datos. Tarea A7.
// Posiciones dentro de la zona: x de -10 a 10, z de -6.5 (fondo) a 6.5. Las puertas están a los lados, en z = 0: deja libre ese pasillo.
// stations: [tipo, x, z, ancho, fondo, zona cerrada]   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'workshop', icon: '🔨', name: 'Taller', floor: ['#b98a6a', '#ad7d5d'], wall: '#7a4fb0',
  stations: [['wax', -3, -5.8], ['factory', 0, -5.8]],
  solids: [[4, -5.8, 1.8, 1.2], [7.4, -5.8, 2.2, 1.2]], // bancos de amuletos y de túnicas: BENCHES en features/workshop.js
};
