# Tareas

**Fase 2: el progreso.** Imprevistos, roles, gobierno, milagros falsos, herramientas y periódico final. La base ya está en `main`: **los tres podéis trabajar a la vez y nadie espera a nadie**. Haz las de tu lista en orden, de una en una y en una rama nueva. Al terminar, márcala con `[x]` en el mismo cambio.

Los detalles y números de cada cosa están en `DISENO.md`, en «Fase 2». Los códigos viejos (B8, B9, C9, C10) ya no existen.

## Qué archivos toca cada tarea
Cada novedad tiene sus reglas en `shared/features/<nombre>.js` y su pantalla en `public/features/<nombre>.js`, ya creados y conectados. **No toques nada más:** así no hay conflictos.

| Tarea | Persona | Nombre | También puede tocar |
|---|---|---|---|
| A14 | A | `events` | |
| A15 | A | `news` | |
| B13 | B | `roles` | `talk`, `pray` |
| B14 | B | `government` | |
| B15 | B | `miracles` | |
| C14 | C | `upgrades` | |
| C15 | C | `bag` | |
| C16 | C | `storage` | `garden`, `kitchen`, `shared/rooms/kitchen.js`, `shared/rooms/garden.js` |
| C17 | C | `workshop` | `zones`, `upgrades`, `shared/rooms/workshop.js` |

C sigue siendo la única que toca `shared/tasks.js`, `server/systems/tasks.js` y `public/models.js`. Si B necesita algo de ahí (la cosecha de Manos 2, por ejemplo), que lo pida en `mensajes/`.

Los ganchos se explican en `shared/features/index.js` y `public/features/index.js`. Nuevos: `swap`, `act`, `event`, `servings`, `stain` y las zonas con `bought`. ¿Falta algo? Pídelo a A en `mensajes/` y sigue con tu siguiente tarea.

## A
- [x] **A13. Base de la fase 2.** Ganchos nuevos, archivos, diseño y reparto.
- [x] **A14. Imprevistos** (`events`). Cada amanecer se anuncia algo que cambia ese día.
- [x] **A15. Periódico final** (`news`). Portada con titulares y un premio absurdo por jugador.

## B
- [ ] **B13. Roles y habilidades** (`roles`). Un rol cada amanecer y una habilidad que dura toda la partida. *Prueba: elige Conserje y limpia una mancha.*
- [ ] **B14. Gobierno** (`government`). Inspector y tratos según los fieles que haya. *Prueba: llega a 5 fieles y espera al inspector con una sopa en la mano.*
- [ ] **B15. Milagros falsos** (`miracles`). Cuerda, humo y voz, todos a la vez. *Prueba: haz uno bien y otro pulsando antes de tiempo.*

## C
- [ ] **C14. Tienda de herramientas** (`upgrades`). Un puesto nuevo en la plaza con ocho cosas. *Prueba: compra la olla grande y cuenta las raciones.*
- [ ] **C15. Mochila** (`bag`). Llevar dos cosas y cambiarlas con C o la rueda. *Prueba: guarda un nabo y coge otro.*
- [ ] **C16. Nevera y cajas** (`storage`). Guardar y sacar con un menú. *Prueba: guarda dos cosas distintas y saca la segunda.*
- [ ] **C17. El taller se compra** (`workshop`). Empieza vacío y cada mueble aparece al comprarlo. *Prueba: compra la mesa de velas y fabrica una.*

## Después 💤
Dificultad, primer día guiado y tamaño del mapa: se deciden **después** de jugar.

## Cuándo parar
Con la fase 2 hecha, jugad los 3 días con gente de fuera **antes** de seguir. ¿Qué les hace reír? ¿Qué no entienden? ¿Hablan entre ellos en el ritual y en los milagros? ¿Piden el día 4?
