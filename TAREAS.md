# Tareas

Haz **una** tarea cada vez, en orden y en una rama nueva. Al terminarla, márcala con `[x]` en el mismo cambio.
No empieces una fila hasta que la anterior de los tres esté en `main`.

## De quién es cada archivo
| Persona | Archivos |
|---|---|
| **A: reglas** | `server/game.js`, `server/index.js`, `server/play.js`, `server/systems/` → `days.js`, `faith.js`, `votes.js` · `shared/` → `balance.js`, `dogmas.js`, `config.js` · `package.json`, documentos |
| **B: tareas** | `server/systems/` → `tasks.js`, `physics.js`, `chickens.js` y los nuevos de tareas · `shared/tasks.js` |
| **C: pantalla** | todo `public/` |
| Todos | `test/`: cada uno añade pruebas de lo suyo en un archivo nuevo · marcar su casilla aquí |

¿Necesitas un archivo de otro? Pídeselo por escrito en `mensajes/` (cada uno en su archivo) y avísale.
Si B añade una estación u objeto, C le hace el modelo; mientras tanto sale una mesa o una bola blanca.
B avisa a A cuando un dato nuevo deba llegar a la pantalla (`snapshot()` en `game.js`).

## Fila 1
- [x] **A1. Cambio de día limpio.** Al amanecer desaparecen los objetos sueltos y lo que llevas en la mano, y los jugadores vuelven a su sitio. Se conserva lo demás. *Prueba: deja nabos por el suelo y pasa la noche.*
- [x] **B1. Limpiar la iglesia.** Durante la jornada aparecen manchas; se limpian manteniendo Espacio. Muchas manchas frenan la fe pasiva. *Prueba: ignóralas y mira la fe; límpialas y compara.*
- [x] **C1. Reloj y noche.** Que se distinga cada parte del día por la luz, y una pantalla de noche clara con la votación. *Prueba: alguien nuevo sabe qué hacer sin preguntar.*

## Fila 2
- [x] **A2. Votar cómo se entra en la fe.** La noche 1 ofrece Puertas abiertas o La Gran Prueba (ver DISENO.md).
- [ ] **B2. Sus dos tareas.** Recibir a la multitud y el circuito del candidato. Necesita A2 en `main`.
- [ ] **C2. Pantalla de votación.** Ventaja, castigo y quién ha votado qué. Necesita A2 en `main`.

## Fila 3
- [ ] **A3. Duda.** No llegar a la meta del día la sube; al 100% se pierde.
- [ ] **B3. Primera automatización.** De noche se compra un fiel que limpia, con fallos graciosos.
- [ ] **C3. Resumen del día y sonido.** Fe ganada, fieles que llegan y se van, meta y duda.

## Y entonces, parar
Jugad los 3 días con gente de fuera antes de añadir nada. ¿Se ríen? ¿Discuten los dogmas? ¿Piden el día 4?
