---
description: Coge tu siguiente tarea del juego, la programa y la sube
argument-hint: "[A, B o C la primera vez] [todas]"
---
Haz la siguiente tarea de esta persona, de principio a fin.

Argumentos: `$ARGUMENTS`

1. Ejecuta `node scripts/tarea.mjs`. Si en los argumentos hay una letra (A, B o C) o un código como B14, pásaselo. La palabra «todas» no se la pases.
2. Si la respuesta empieza por `PARA:`, no sigas ni lo arregles a la fuerza: explícaselo a la persona en una o dos frases sencillas. Si falta saber quién es, pregúntaselo y repite con su letra.
3. Si dice que ha terminado su lista, díselo y acaba.
4. Lee `GUIA.md` («Receta de una novedad») y los dos `features/index.js`. El resto que necesitas ya te lo ha dado el guion.
5. Programa la tarea entera sin parar a preguntar, tocando solo sus archivos. No pruebes: ni `npm test`, ni navegador, ni escribir pruebas.
6. Marca la tarea con `[x]` en `TAREAS.md`. Si otro compañero tiene que saber algo, escríbelo arriba en `mensajes/<tu letra>.md`.
7. Súbelo como dice `GUIA.md`: commit, `git fetch origin`, `git merge --no-edit origin/main` y `git push origin HEAD:main`. Nunca `--force` y nunca a `QA`.
8. Cuenta en pocas líneas qué has hecho y cómo verlo jugando, y di que no está probado.

Si en los argumentos está «todas», al terminar vuelve al paso 1 sin preguntar. Cuando el guion diga que ha terminado la lista, no acabes: ejecuta `node scripts/tarea.mjs espera` en segundo plano y di que estás esperando. Cuando termine con `TIENES TAREA`, vuelve al paso 1. Si se corta sin decirlo, lánzalo otra vez.

Si no está «todas», termina diciendo: «Para la siguiente, abre un chat nuevo y escribe /siguiente».
