# Tareas

**Fase 5: empezar de cero.** La base ya está en `main` y **nadie espera a nadie**. Haz las de tu lista en orden, de una en una y en una rama nueva. Al terminar, márcala con `[x]` en el mismo cambio.

Los detalles están en `DISENO.md`, en «Fase 5». Las fases 1 a 4 están terminadas.

## Qué archivos toca cada tarea
Cada novedad tiene sus reglas en `shared/features/<nombre>.js` y su pantalla en `public/features/<nombre>.js`. **No toques nada más:** así no hay conflictos.

| Tarea | Persona | Nombre | También puede tocar |
|---|---|---|---|
| A18 | A | `temple`, `zones`, `repair` | todo lo que toca la base |
| B18 | B | `garden` | `shared/rooms/garden.js` |
| B19 | B | `temple` | |
| B20 | B | `repair` | |
| C21 | C | `info` (nuevo) | `public/index.html`, `public/main.js` y su línea en `public/features/index.js` |
| C22 | C | `upgrades` | `public/menu.js`, `public/index.html`, `public/main.js` |
| C23 | C | `upgrades` | `shared/features/pray.js`, `public/features/temple.js` (solo `build` y `draw`) |
| C24 | C | | `public/index.html`, `public/main.js` |

C sigue siendo la única que toca `shared/tasks.js`, `server/systems/tasks.js` y `public/models.js`.

Los ganchos se explican en `shared/features/index.js` y `public/features/index.js`. ¿Falta algo? Pídelo a A en `mensajes/` y sigue con tu siguiente tarea.

## A
- [x] **A18. Base de la fase 5.** De cero, 5 días, todo roto, taller con llave, pedidos y catequesis.
- [x] **A22. Objetivo y cadena de trabajo** (`missions`, `temple`, `town`, `workshop`). Encargos del día, huerto útil siempre y taller sin dinero infinito. *Prueba: ¿sabéis en todo momento qué toca hacer?*
- [x] **A24. Expediciones** (`wild`, `shared/rooms/forest.js` y `cave.js`). Bosque y cueva con combate, materiales y reliquias. *Prueba: ¿apetece salir otra vez? ¿Se entiende por qué te han dado?*
- [x] **A25. Mejoras por sitio y con niveles** (`shared/upgrades.js`, `upgrades`, `menu.js`). Una pestaña por sitio, de 3 a 5 niveles cada mejora y sin semillas. *Prueba: ¿se entiende qué compras y qué cambia? ¿Alguna no la compráis nunca?*
- [x] **A26. Empezar con poco** (`shared/rooms/garden.js` y `kitchen.js`, `zones`, `upgrades`). Dos parcelas y una tabla con su olla; el resto se compra en su hueco. *Prueba: ¿se os queda pequeño justo cuando os llega para ampliar?*

## B
- [x] **B18. Regar** (`garden`). Pozo, regadera y parcelas secas. *Prueba: arregla una parcela, no la riegues y mira que no crece; riégala y crece.*
- [x] **B19. La catequesis tiene gracia** (`temple`). Pizarra, preguntas absurdas y frases nuevas. *Prueba: sienta a tres a la vez y dales clase.*
- [x] **B20. Se nota que está roto** (`repair`). Humo, tablones, malas hierbas, y un golpe de efecto al arreglarlo. *Prueba: empieza una partida y busca qué falla sin leer los carteles.*

## C
- [x] **C21. Panel de información** (`info`). *Prueba: acércate a alguien en cada zona y entiende qué hacer sin preguntar.*
- [x] **C22. Menú de compras** (`upgrades`). Aprovechad lo que ya teníais de C20. *Prueba: ábrelo desde el huerto; compra desde la plaza.*
- [x] **C23. Rezo crece** (`upgrades`). *Prueba: compra las tres mejoras y mira cómo cambia el templo.*
- [x] **C24. Menú de inicio** *Prueba: ábrelo y ciérralo en plena partida.*

## Después 💤
Dificultad y tamaño del mapa: se deciden **después** de jugar.

## Cuándo parar
Con estas hechas, jugad los 5 días juntos. ¿Se entiende qué hacer el primer minuto? ¿Aprietan los últimos días? ¿Llega el dinero?
