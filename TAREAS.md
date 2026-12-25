# Tareas

**Fase 3: el anfitrión.** La base ya está en `main`: la hizo B y A la ha revisado. Queda poco. Haz las de tu lista en orden, de una en una y en una rama nueva. Al terminar, márcala con `[x]` en el mismo cambio.

Los detalles están en `DISENO.md`, en «Fase 3». Las fases 1 y 2 están terminadas.

## Qué archivos toca cada tarea
Cada novedad tiene sus reglas en `shared/features/<nombre>.js` y su pantalla en `public/features/<nombre>.js`. **No toques nada más:** así no hay conflictos.

| Tarea | Persona | Nombre | También puede tocar |
|---|---|---|---|
| A16 | A | `temple` | todo lo que toca la base |
| B16 | B | `temple` (solo `WANTS` y `WRONG`, en las reglas) | |
| C18 | C | `summary` | `public/features/temple.js`, `kitchen`, `garden`, `workshop` (solo pantalla) |

C sigue siendo la única que toca `shared/tasks.js`, `server/systems/tasks.js` y `public/models.js`.

Los ganchos se explican en `shared/features/index.js` y `public/features/index.js`. ¿Falta algo? Pídelo a A en `mensajes/` y sigue con tu siguiente tarea.

## A
- [x] **A16. Revisar el anfitrión.** Pruebas y bots con las reglas nuevas, la fe que baja despacio y fuera el código que ya no se usa.

## B
- [x] **B16. Más frases** (`temple`). De 7 a 16 por zona, y 6 protestas por zona. *Prueba: recibe a diez personas y mira si se repite alguna.*

## C
- [x] **C18. Que se note** (`summary`). Sonidos y gestos de la gente del anfitrión. *Prueba: con el sonido puesto, manda a alguien mal y luego bien.*

## Después 💤
Dificultad, primer día guiado y tamaño del mapa: se deciden **después** de jugar.

## Cuándo parar
Con estas dos hechas, jugad los 3 días juntos y con gente de fuera **antes** de seguir. ¿Sigue divirtiendo adivinar después de diez personas? ¿Hay presión o es fácil? ¿Se reparten por las zonas y se hablan?
