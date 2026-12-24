// La zona de rezo: datos. Tarea B6.
// Posiciones dentro de la zona: x de -10 a 10, z de -6.5 (fondo) a 6.5. Las puertas están a los lados, en z = 0: deja libre ese pasillo.
// stations: [tipo, x, z, ancho, fondo, zona cerrada]   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'temple', icon: '🐸', name: 'Rezo', floor: ['#d9a873', '#cf9a64'], wall: '#8a62c4',
  stations: [['altar', 0, -1.6, 2, 2]],
  solids: [],
};
