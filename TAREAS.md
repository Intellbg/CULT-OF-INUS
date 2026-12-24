# Tareas

**Iteración 3: cada día pasa algo distinto.** El mapa (A6 a A8, B6, B7, C6 a C8) está hecho. La base de esta iteración ya está en `main`, así que **los tres podéis trabajar a la vez y nadie espera a nadie**. Haz las de tu lista en orden, de una en una y en una rama nueva. Al terminar, márcala con `[x]` en el mismo cambio.

Los detalles y números de cada cosa están en `DISENO.md`, en «Iteración 3».

## Qué archivos toca cada tarea
Cada novedad tiene un archivo de reglas, `shared/features/<nombre>.js`, y otro de pantalla, `public/features/<nombre>.js`, ya creados y conectados. **No toques nada más:** así no hay conflictos.

| Tarea | Persona | Nombre |
|---|---|---|
| A9 | A | `events` |
| A10 | A | `shared/balance.js` |
| B8 | B | `government` |
| B9 | B | `roles` |
| C9 | C | `upgrades` |
| C10 | C | solo `public/features/guide.js` |

Los ganchos se explican en `shared/features/index.js` y `public/features/index.js`. Nuevos: `skill`, `burn`, `grow`, `carry` y `g.mod.market`. ¿Falta algo? Pídelo a A en `mensajes/` y sigue con tu siguiente tarea.

## A
- [x] **A8. Mapa pequeño.** Salas con su propio tamaño y puertas como en el dibujo, con la plaza uniéndolo todo.
- [ ] **A9. Imprevistos** (`events`). Cada amanecer se anuncia algo que cambia ese día. *Prueba: juega dos días y compara.*
- [ ] **A10. Dificultad.** Ajustar metas y hambre **después** de jugar con personas.

## B
- [ ] **B8. Gobierno** (`government`). El ayuntamiento reacciona según cuántos fieles tengáis. *Prueba: llega a 6 fieles y espera al inspector.*
- [ ] **B9. Roles** (`roles`). Al amanecer cada uno elige con 1, 2 o 3: Líder, Logística o Marketing. *Prueba: elige cada uno y nota la diferencia.*

## C
- [ ] **C9. Mejoras** (`upgrades`). De noche se compran con dinero: bandeja, olla segura y zapatos. *Prueba: compra la bandeja y reparte dos platos de un viaje.*
- [ ] **C10. Primer día guiado** (`guide`). Pistas cortas de qué hacer y dónde. *Prueba: juega el día 1 siguiendo solo las pistas.*

## Cuándo parar
Con las seis tareas hechas, jugad los 3 días con gente de fuera **antes** de seguir. ¿Se pierden por el mapa? ¿Hablan entre ellos? ¿Se ríen? ¿Piden el día 4?
