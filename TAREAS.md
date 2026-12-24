# Tareas

**Nadie espera a nadie.** Cada tarea es entera de una persona, reglas y pantalla incluidas. Haz las de tu lista en orden, de una en una y en una rama nueva. Al terminar, márcala con `[x]` en el mismo cambio.

Los detalles y números de cada cosa están en `DISENO.md`.

## Qué archivos toca cada tarea
| Tarea | Archivos |
|---|---|
| Con nombre entre paréntesis, como (`stamina`) | `shared/features/stamina.js`, `public/features/stamina.js` y `test/stamina.test.js`. **Nada más** |
| B2 | `server/systems/` → `tasks.js`, `physics.js`, `cleaning.js` y nuevos · `shared/tasks.js` |
| C2 | `public/main.js`, `public/day.js`, `public/index.html`, `public/models.js` |
| Mapas y zonas | Además de los suyos: `shared/config.js`, `shared/tasks.js` (solo `STATIONS`), `server/game.js` |

Los archivos ya existen y están conectados: en `shared/features/index.js` y `public/features/index.js` se explica cómo. ¿Falta algo? Pídelo en `mensajes/` y sigue con otra tarea mientras tanto.

## A: el mundo
- [x] **A1. Cambio de día limpio.**
- [x] **A2. Votar cómo se entra en la fe.**
- [ ] **A3. Duda** (`doubt`). No llegar a la meta del día la sube; al 100% se pierde. *Prueba: falla la meta dos noches y mira la barra.*
- [ ] **A4. Zonas cerradas** (`zones`). Dos zonas en La Choza que se abren con dinero. *Prueba: ahorra, abre una y úsala.*
- [ ] **A5. Cuatro mapas** (`maps`). Primero La Granja; cuando divierta, La Plaza y El Gran Templo. *Prueba: abre uno y juega allí un día.*

## B: la gente
- [x] **B1. Limpiar la iglesia.**
- [ ] **B2. Las tareas de los dos dogmas.** Recibir a la multitud y el circuito del candidato. A2 ya está en `main`.
- [ ] **B3. Fieles que ayudan** (`helpers`). De noche se compra que un fiel limpie, con fallos graciosos. *Prueba: cómpralo y no limpies tú.*
- [ ] **B4. Edad de los fieles** (`ages`). Joven, adulto o mayor: cambia cuánto esperan y cuánta hambre pasan. *Prueba: deja esperando a un joven y a un mayor.*
- [ ] **B5. Veteranía** (`veterans`). De fervoroso a racional según los días en el culto. Si B3 está hecha, los racionales no fallan. *Prueba: llega al día 3 y compara un fiel nuevo con uno viejo.*

## C: el jugador y la pantalla
- [x] **C1. Reloj y noche.**
- [ ] **C2. Pantalla de votación.** Qué ha votado cada uno, la pregunta como título y `s.seats` en el contador. A2 ya está en `main`.
- [ ] **C3. Resumen del día y sonido** (`summary`). Fe ganada, fieles que llegan y se van, y sonidos de lo importante.
- [ ] **C4. Energía** (`stamina`). Correr cansa. Barra visible y aviso al agotarse. *Prueba: corre sin parar y mira qué pasa.*
- [ ] **C5. Suciedad que frena** (`dirt`). Pisar manchas o tener la iglesia muy sucia frena. *Prueba: cruza una mancha y luego límpiala.*

## Cuándo parar
Con A3, B3 y C4 hechas, jugad los 3 días con gente de fuera **antes** de seguir. ¿Se ríen? ¿Discuten los dogmas? ¿Piden el día 4?
