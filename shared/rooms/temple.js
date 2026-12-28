// La zona de rezo: datos. Tarea B6.
// Posiciones dentro de la zona: x de -ancho/2 a ancho/2 y z de -fondo/2 (pared del fondo) a fondo/2. Deja libre el paso a las puertas: están en LINKS, en index.js.
// stations: [tipo, x, z, ancho, fondo, mejora, nivel]. Con mejora (shared/upgrades.js), no está hasta comprar ese nivel.   solids: [x, z, ancho, fondo], cosas que cortan el paso (casas, vallas...)
export default {
  id: 'temple', icon: '🙏', name: 'Rezo', floor: ['#d9a873', '#cf9a64'], wall: '#8a62c4',
  size: [13, 15],
  stations: [
    ['altar', 0, -5.9, 2, 2],
  ],
  solids: [],
};
