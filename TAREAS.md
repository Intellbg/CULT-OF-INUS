# Tareas

**Fase 4: la progresión.** La base ya está en `main` y **nadie espera a nadie**. Haz las de tu lista en orden, de una en una y en una rama nueva. Al terminar, márcala con `[x]` en el mismo cambio.

Los detalles están en `DISENO.md`, en «Fase 4». Las fases 1, 2 y 3 están terminadas.

## Qué archivos toca cada tarea
Cada novedad tiene sus reglas en `shared/features/<nombre>.js` y su pantalla en `public/features/<nombre>.js`. **No toques nada más:** así no hay conflictos.

| Tarea | Persona | Nombre | También puede tocar |
|---|---|---|---|
| A17 | A | `temple` | todo lo que toca la base |
| B17 | B | `town` | `talk` (borrarlo) y su línea en los dos `features/index.js` |
| C19 | C | `ages` | `public/models.js` |
| C20 | C | `upgrades` | |

C sigue siendo la única que toca `shared/tasks.js`, `server/systems/tasks.js` y `public/models.js`.

Los ganchos se explican en `shared/features/index.js` y `public/features/index.js`. ¿Falta algo? Pídelo a A en `mensajes/` y sigue con tu siguiente tarea.

## A
- [x] **A17. Base de la fase 4.** Frases de C, monedas de los fieles, el taller llega después, plaza sencilla, mentiras para cualquiera que se una y el mapa separado del reloj.

## B
- [x] **B17. Plaza tranquila** (`town`). Los vecinos dejan de salir a pedir sopa: fuera `HOME`, `HOUSES` y su aviso. Después, borra `talk`, que ya no lo usa nadie. *Prueba: pasa un minuto en la plaza y mira que nadie pida nada.*

## C
- [ ] **C19. Edades que se distinguen** (`ages`). Joven y viejo, reconocibles de un vistazo y con capucha. *Prueba: junta en Rezo a uno de cada edad.*
- [ ] **C20. Comprar se entiende** (`upgrades`). Precios que suben, explicación de cada cosa y aviso para la primera compra. *Prueba: empieza de cero y compra la mesa de velas sin que nadie te lo explique.*

## Después 💤
Dificultad, primer día guiado y tamaño del mapa: se deciden **después** de jugar. Las frases de Taller y Plaza, cuando C las revise.

## Cuándo parar
Con estas hechas, jugad los 3 días juntos. ¿Se entiende qué comprar? ¿Llega el dinero? ¿Es demasiado fácil?
