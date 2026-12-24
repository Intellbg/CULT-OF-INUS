// El huerto: datos. Tarea C8.
// Posiciones dentro de la zona: x de -10 a 10, z de -6.5 (fondo) a 6.5. Las puertas están a los lados, en z = 0: deja libre ese pasillo.
// stations: [tipo, x, z, ancho, fondo, zona cerrada]   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'garden', icon: '🌱', name: 'Huerto', floor: ['#8fbf6a', '#84b35f'], wall: '#7a5a3a',
  stations: [
    ['garden', -2.6, -3, 1.6, 1.6], ['garden', 2.6, -3, 1.6, 1.6], ['garden', -2.6, 3, 1.6, 1.6], ['garden', 2.6, 3, 1.6, 1.6],
    ['garden', -9.1, -5.6, 1.6, 1.6, 'yard'], // zona cerrada: features/zones.js
  ],
  solids: [[7.2, -5.3, 2.6, 1.6]], // almacén: STORE, en features/garden.js
};
