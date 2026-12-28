// Aspecto de cada zona. Solo dibujo: los sitios, las medidas y las cantidades salen de las reglas. Archivo de C.
//
// Para volver al dibujo de siempre en una zona, quita su línea. Para cambiar el diseño, apunta otro archivo.
// Una zona sin línea se dibuja como siempre (main.js y public/features/<zona>.js).
//
// Cada aspecto tiene:
//   shell(g, r, door)   suelo, paredes y puertas. g: el grupo de la zona; r: sus datos (shared/rooms); door: media anchura de las puertas
//   y las piezas que pida la pantalla de su zona. El templo: furnish, cushion, glass y altar; la cocina: furnish; el huerto: furnish y chest; la plaza: furnish y stall;
//                       el taller: furnish, bench y rope
//   fence(z)            (opcional) valla de una parte cerrada de la zona
//   station(s, M)       (opcional) dibujo de un mueble de esa zona, o null para el de siempre
import { crystal } from './crystal.js';
import { eclipse } from './eclipse.js';
import { ember } from './ember.js';
import { grove } from './grove.js';
import { mist } from './mist.js';
import { cave, forest } from './wilds.js';

export const LOOKS = {
  temple: crystal,
  kitchen: mist,
  garden: grove,
  town: eclipse,
  workshop: ember,
  forest,
  cave,
};
