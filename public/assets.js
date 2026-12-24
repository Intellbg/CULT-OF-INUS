// Cambiar un modelo o una textura sin programar. Archivo de A.
//
// 1. Mete el archivo en public/assets/ (modelos .glb; imágenes .png, .jpg o .webp).
// 2. Añade su línea aquí y recarga. Lo que no esté en la lista sigue con el dibujo de siempre;
//    si el archivo falla, también, y lo dice en la consola (F12).
//
// MODELS: qué se cambia -> { file, scale, y, turn }. scale = tamaño, y = altura, turn = giro en grados (los tres, opcionales).
//   objetos      'item:turnip', 'item:meal'...           (los nombres están en ITEMS, shared/tasks.js)
//   muebles      'station:pot', 'station:garden'...      (el `type` de shared/rooms/*.js)
//   estatuas     'statue:frog', 'statue:potato'...       (SYMBOLS, shared/religion.js)
//   gente        'person' (todos)                        pollos   'chicken'
// TEXTURES: 'floor:temple' o 'wall:temple' -> { file, repeat }. Zonas: temple, kitchen, garden, workshop, town.
//
// Usa solo archivos tuyos o con licencia libre, y apunta de dónde salen en public/assets/LEEME.md.
export const MODELS = {
  // 'item:turnip': { file: 'nabo.glb', scale: 0.5 },
};
export const TEXTURES = {
  // 'floor:temple': { file: 'madera.jpg', repeat: 1 },
};
