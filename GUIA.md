# Guía para trabajar rápido

Para las personas y para sus Claude. Cinco minutos de lectura.

## Cómo trabajamos
**Claude programa y sube directo a `main`. No prueba por su cuenta:** no ejecuta `npm test`, no abre el navegador y no escribe pruebas. A comprueba que `main` no se rompe. Si es divertido, lo decidís las personas jugando.

1. **Abre un chat nuevo de Claude** en la carpeta del juego y escribe **`/siguiente`**. La primera vez te pregunta si eres A, B o C; después se acuerda.
2. **Claude lo hace todo:** trae lo último, coge tu siguiente tarea, la programa entera y la sube a `main`.
3. **Siguiente:** otro chat nuevo y `/siguiente`. Con `/siguiente todas` hace tu lista entera seguida y se queda esperando tareas nuevas: no hay que escribir nada más mientras el chat siga abierto.
4. **Jugad juntos** cada pocas tareas y apuntad lo que no os guste.

**Avisos:** `EQUIPO.bat` → 5 abre una ventana que pita cuando alguien sube algo o cuando tienes una tarea nueva.

Otras órdenes: `/siguiente B14` hace esa tarea en concreto y `/estado` enseña qué le queda a cada uno. Si no sale `/siguiente`, usa `EQUIPO.bat` → 2: trae lo último y te deja el mensaje copiado.

Podéis tener varios chats a la vez, con **una condición: una carpeta por chat**. En la misma carpeta se pisan.

## Jugar sin esperar
Para las personas. La opción 1 abre el modo de pruebas (`npm run dev`):

| Tecla | Qué hace |
|---|---|
| **7** | Pasa a la siguiente parte del día |
| **8** | +50 de fe |
| **9** | +20 $ |

- Si Claude cambia reglas, el servidor se reinicia solo y la partida empieza de nuevo. En el navegador, pulsa **F5**.
- Para probar con dos jugadores, abre el juego en dos ventanas.
- Para jugar con amigos de verdad, usa `JUGAR.bat`: ahí los atajos no funcionan.

## Qué decirle a Claude
| Situación | Copia y pega |
|---|---|
| Algo falla | `Al hacer X esperaba Y, pero pasa Z. Encuentra la causa antes de cambiar nada.` |
| Sale un error | `Me sale esto: (pega el error completo). Explícamelo sencillo y arréglalo.` |
| No se ve bien | Pega una captura: `Esto se ve mal porque... Arréglalo solo en mi archivo de pantalla.` |
| Se está liando | `Para. Resume qué has cambiado y propón la solución más simple.` |
| Lleva 3 intentos | `Deshaz tus últimos cambios sin tocar lo de otros y prueba otro camino.` |

## Si necesitas algo de otro
Escríbelo en tu archivo de `mensajes/`, entrégalo, avisa por el grupo y **sigue con otra tarea de tu lista**. No te quedes esperando ni lo cambies tú.

## Receta de una novedad (para Claude)
Ejemplo completo: la duda, en `shared/features/doubt.js` y `public/features/doubt.js`. Cópiale la forma.

1. **Lee los números** en `DISENO.md` y los ganchos en `shared/features/index.js` y `public/features/index.js`.
2. **Reglas**, en `shared/features/<nombre>.js`. Los números, juntos arriba. Guarda tu estado en `mod.<nombre>`: llega solo a la pantalla.
3. **Pantalla**, en `public/features/<nombre>.js`. Devuelve texto corto; si no hay nada que contar, `''`.
4. **Repasa el código leyéndolo**: ¿empieza de cero en una partida nueva? ¿Has tocado algo fuera de tu tarea?
5. **Marca** la tarea con `[x]` en `TAREAS.md`.
6. **Sube**, sin pasar pruebas:
   ```
   git add -A
   git commit -m "C4: energía"
   git fetch origin
   git merge --no-edit origin/main
   git push origin HEAD:main
   ```
   Si hay conflicto, conserva ambos cambios. Si el `push` se rechaza, repite desde `git fetch`. Nunca `--force`.
7. **Termina** diciendo en 3 pasos cómo verlo en el juego. Di también que no está probado.

Errores típicos:
- Usar azar o datos que solo tiene el servidor en `speed` o `move`: el jugador da tirones.
- Importar `BAL` desde `config.js` en una novedad: usa `../balance.js`.
- Crear visitantes con `visitors.push`: usa `this.addVisitor(...)`.
- Meter el nombre de un jugador o de la religión en HTML: usa `textContent` o `esc()`.
- Escribir «la Rana»: usa `say('{Dios}...', s)`.
- Arreglar de paso cosas de otros. Apúntalas en `mensajes/`.
