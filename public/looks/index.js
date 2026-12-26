// Aspecto de cada zona. Solo dibujo: los sitios, las medidas y las cantidades salen de las reglas. Archivo de C.
//
// Para volver al dibujo de siempre en una zona, quita su línea. Para cambiar el diseño, apunta otro archivo.
// Una zona sin línea se dibuja como siempre (main.js y public/features/<zona>.js).
//
// Cada aspecto tiene:
//   shell(g, r, door)   suelo, paredes y puertas. g: el grupo de la zona; r: sus datos (shared/rooms); door: media anchura de las puertas
//   y las piezas que pida la pantalla de su zona. El templo: furnish, cushion, glass y altar
import { crystal } from './crystal.js';

export const LOOKS = {
  temple: crystal,
};
