# Tareas

**Fase 1: el corazón del juego.** Plantar, cocinar con poderes, convencer a la gente y mantenerles la fe. La base ya está en `main`: **los tres podéis trabajar a la vez y nadie espera a nadie**. Haz las de tu lista en orden, de una en una y en una rama nueva. Al terminar, márcala con `[x]` en el mismo cambio.

Los detalles y números de cada cosa están en `DISENO.md`, en «Fase 1». Las tareas viejas A9, B8, B9, C9 y C10 pasan a la fase 2: **no las empecéis**.

## Qué archivos toca cada tarea
Cada novedad tiene sus reglas en `shared/features/<nombre>.js` y su pantalla en `public/features/<nombre>.js`, ya creados y conectados. **No toques nada más:** así no hay conflictos.

| Tarea | Persona | Nombre | También puede tocar |
|---|---|---|---|
| A12 | A | `pray` y ritual | |
| B10 | B | `talk` | `temple` |
| B11 | B | `town` | `temple`, `shared/rooms/town.js` |
| B12 | B | `promises` | `talk` |
| C11 | C | `seeds` | `shared/tasks.js`, `item` en `public/models.js` |
| C12 | C | `garden` | `shared/tasks.js`, `server/systems/tasks.js`, el huerto en `public/models.js` |
| C13 | C | `soups` | `kitchen`, `shared/tasks.js`, `server/systems/tasks.js`, `item` en `public/models.js` |

Los ganchos se explican en `shared/features/index.js` y `public/features/index.js`. Nuevos: **`menu` y `pick`** (menús para comprar o elegir; ejemplos: `gods.js` y `seeds.js`), `fed` (alguien ha comido) y `fade`. ¿Falta algo? Pídelo a A en `mensajes/` y sigue con tu siguiente tarea.

## A
- [x] **A11. Base de la fase 1.** Religión a elegir, ratón, menús, modelos y texturas fáciles de cambiar, fe de los fieles y rezar.
- [x] **A12. Ritual con marcador.** Más corto y gracioso, y al acabar dice quién ha dado más fe. *Prueba: haz un ritual entre dos.*

## B
- [x] **B10. Comida y charla** (`talk`). Quien tiene hambre come primero; después eliges qué frase decirle, según su carácter. *Prueba: da un plato a alguien y acierta la frase.*
- [x] **B11. Hambrientos en las casas** (`town`). Algunas casas de la plaza piden comida. *Prueba: lleva un plato a la casa con 🍲.*
- [x] **B12. Mentiras que recordar** (`promises`). Prometes algo al convertir y otro día te lo preguntan. *Prueba: convierte a alguien, pasa al día siguiente y contesta mal.*

## C
- [x] **C11. Tienda de semillas** (`seeds`). El menú ya funciona con el nabo: cámbialo por las cuatro semillas. *Prueba: compra una de cada.*
- [x] **C12. Plantar y cosechar** (`garden`). La semilla se planta en la parcela, se ve crecer y se cosecha. *Prueba: planta dos distintas y compáralas.*
- [x] **C13. Sopas con poderes** (`soups`). Uno o dos ingredientes por olla; te la comes tú o se la das a alguien. *Prueba: mezcla dos y nota los dos poderes.*

## Fase 2, después de jugar 💤
A: imprevistos y periódico final · B: roles, habilidades y gobierno · C: herramientas, mochila, nevera, cajas y mejoras · Entre todos: milagros falsos. Luego, dificultad, primer día guiado y tamaño del mapa.

## Cuándo parar
Con la fase 1 hecha, jugad los 3 días con gente de fuera **antes** de seguir. ¿Se ríen con las frases y las mentiras? ¿Prueban sopas distintas? ¿El mapa se queda pequeño? ¿Piden el día 4?
