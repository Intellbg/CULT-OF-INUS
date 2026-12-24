# Tareas

**El mapa nuevo: 5 zonas.** La base (A6) ya está en `main`, así que **los tres podéis trabajar a la vez y nadie espera a nadie**. Haz las de tu lista en orden, de una en una y en una rama nueva. Al terminar, márcala con `[x]` en el mismo cambio.

Los detalles y números de cada cosa están en `DISENO.md`, en «El mapa».

## Qué archivos toca cada tarea
Cada zona tiene tres archivos, ya creados y conectados. **No toques nada más:** así no hay conflictos.

| Archivo | Para qué |
|---|---|
| `shared/rooms/<zona>.js` | Dónde están los muebles y las paredes, y el color del suelo |
| `shared/features/<zona>.js` | Las reglas |
| `public/features/<zona>.js` | Lo que se ve |

| Tarea | Persona | Zona |
|---|---|---|
| A7 | A | `workshop` |
| B6 | B | `temple` |
| B7 | B | `town` |
| C6 | C | solo `public/features/team.js` |
| C7 | C | `kitchen` |
| C8 | C | `garden` |

Los ganchos se explican en `shared/features/index.js` y `public/features/index.js`. ¿Falta algo? Pídelo a A en `mensajes/` y sigue con tu siguiente tarea.

## A: la base y el taller
- [x] **A6. Base del mapa.** Cinco zonas unidas por puertas, cámara que enseña solo la tuya, olla de 4 raciones y archivos de cada zona.
- [x] **A7. Taller** (`workshop`). Fabricar amuletos y túnicas para venderlos en el pueblo. *Prueba: fabrica un amuleto.*

## B: la gente
- [ ] **B6. Zona de rezo** (`temple`). Entra gente por la puerta y reza ante la estatua. Al acercarte eliges con 1, 2 o 3: pedir dinero, invitar al culto o pedir comida. *Prueba: pide las tres cosas a tres personas.*
- [ ] **B7. Pueblo** (`town`). Tiendas donde vender y comprar, vecinos paseando y el ayuntamiento. *Prueba: lleva una vela y véndela.*

## C: la pantalla y la comida
- [x] **C6. Panel del equipo** (`team`). A la izquierda: nombre y color de cada jugador y la zona en la que está. *Prueba: abre dos ventanas y cambia de zona con una.*
- [x] **C7. Cocina** (`kitchen`). Que se lea de un vistazo: aspecto propio, avisos de olla lista y cuántas raciones quedan. *Prueba: cocina y reparte las 4 raciones.*
- [x] **C8. Huerto y almacén** (`garden`). Un almacén para guardar y sacar nabos. *Prueba: guarda tres nabos y saca uno.*

## Cuándo parar
Con las seis tareas hechas, jugad los 3 días con gente de fuera **antes** de seguir. ¿Se reparten las zonas? ¿Se ríen? ¿Piden el día 4?
