// El pueblo: datos. Tarea B7.
// Posiciones dentro de la zona: x de -10 a 10, z de -6.5 (fondo) a 6.5. Las puertas están a los lados, en z = 0: deja libre ese pasillo.
// stations: [tipo, x, z, ancho, fondo, zona cerrada]   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'town', icon: '🏪', name: 'Pueblo', floor: ['#b9b3c4', '#aba4b8'], wall: '#5f7fa8',
  stations: [['shop', 0, -5.6]],
  solids: [],
};
