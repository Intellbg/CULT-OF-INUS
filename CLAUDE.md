# CULT INC. — contexto para futuras sesiones

Juego cooperativo web (Node + ws + Three.js) sobre llevar una religión falsa entre amigos. Es un prototipo para validar diversión; si divierte, el producto final será Godot 4 para Steam. Comunicarse en español.

## Antes de programar
- Lee `GUIA.md` (cómo trabajamos y receta de una novedad).
- Lee `DISENO.md` (qué es el juego) y `TAREAS.md` (qué toca y **de quién es cada archivo**).
- Lee `mensajes/`: avisos entre A, B y C. Escribe solo en el archivo de tu persona.
- Trabajan 3 personas (A, B, C), cada una con su Claude. Si no sabes con quién hablas, pregúntalo.
- Cada tarea de `TAREAS.md` dice qué archivos toca. No salgas de ellos. Si hace falta otro, pídelo en `mensajes/` y dilo.
- Para empezar una tarea: `/siguiente` (o `node scripts/tarea.mjs`), que prepara la rama y enseña tarea, archivos, diseño y mensajes. `/estado` dice qué queda.
- Una tarea por rama. No hagas nada marcado 💤 ni que no esté en el diseño.
- No programan: explica sencillo, y al acabar di cómo verlo jugando. No pares a pedir permiso si la tarea está clara.
- **B y C: programa y sube directo, sin probar.** No ejecutes `npm test`, no abras el navegador y no escribas pruebas. Al acabar: commit, `git fetch origin`, `git merge --no-edit origin/main` y `git push origin HEAD:main`. Di que no está probado.
- **A integra:** revisa lo que llega a `main` y comprueba solo que el juego no se rompe (`npm test` y que abre sin errores en el navegador). Arregla o avisa.
- **La diversión y el equilibrio los prueban las personas jugando.** No escribir pruebas nuevas de cada detalle ni medir el balance con bots, salvo que lo pidan.
- Sin pull requests. Nunca `push --force`.
- **La rama `QA` está protegida: es la partida pública y ningún Claude la toca.** Ni commits, ni merges, ni push, ni cambiar archivos en una carpeta que esté en `QA`. Solo la actualiza una persona. Para programar o probar, usa otra carpeta y otro puerto.
- El equipo son A, B y C.

## Arquitectura
- `shared/`: datos y movimiento, iguales en servidor y cliente. No meter red ni gráficos. Todo se importa desde `config.js`, que reúne `balance.js` (números y partes del día), `dogmas.js` y `tasks.js` (objetos, estaciones, recetas).
- `server/game.js`: simulación autoritativa a 30 Hz, sin red, RNG inyectable. Guarda el estado y el orden de cada tick; las reglas están en `server/systems/`, objetos de métodos que se añaden a `Game` (`this` es la partida).
- `server/systems/days.js`: ciclo amanecer → jornada → ritual → noche. Para probar una parte: `game.goPart('night')`.
- `server/index.js`: HTTP/WebSocket, una sala, valida entradas. `server/play.js`: juego + túnel cloudflared.
- `public/main.js`: predicción y reconciliación del jugador propio, interpolación del resto, HUD. `public/models.js`: modelos con primitivas; `public/assets.js` los cambia por archivos .glb o imágenes.
- El cliente solo envía entradas numeradas con una acción opcional; el servidor manda el estado completo a 15 Hz (`snapshot()`).
- `test/bot.js`: bot con las mismas entradas que un humano. `npm test` lo pasa todo; `npm run dev` arranca con atajos de prueba y se reinicia al cambiar el servidor; `PORT=3457 npm start` usa otro puerto.

## Novedades (`features/`)
Cada novedad es de **una sola persona**, reglas y pantalla incluidas, y no espera a nadie.
- Reglas en `shared/features/<nombre>.js`, pantalla en `public/features/<nombre>.js`, pruebas en `test/<nombre>.test.js`. Ya están creados y conectados.
- Los ganchos están explicados en los dos `index.js`. Si falta uno, pídeselo a A en `mensajes/`; no toques `game.js` ni `main.js`.
- Menús para comprar o elegir: gancho `menu(s, me)` en la pantalla y `pick(p, id, g)` en las reglas (`gods.js`, `seeds.js`). Precios con `costOf(g, n)`.
- Mejoras: una línea en `shared/upgrades.js` (pestaña, precio y niveles) y `valueOf(g, id, base)` donde se use. En `g.mod.upgrades.has` cada nivel es una entrada repetida.
- Muebles que llegan al comprar: en `rooms/<zona>.js`, con la mejora y el nivel al final. Filtra siempre con `isLocked(st, s)`; un `find` por tipo devuelve los del principio porque van primero en la lista.
- La religión (nombre, símbolo, tipo de fe) está en `shared/religion.js` y en `g.religion`. En los textos, `say('{Dios} ...', s)`; nunca «la Rana».
- Lo que se guarda en `mod` (partida, jugador, fiel, visitante, persona o mueble) llega solo a la pantalla: no hay que tocar `snapshot()`.
- `speed` y `move` se ejecutan también en el navegador para predecir el movimiento: mismos datos, sin azar.
- `shared/features/repair.js`: lo roto lleva `st.mod.broken`. `DOORS`, en `zones.js`: zonas enteras con llave.
- La gente nueva entra por el anfitrión, `shared/features/temple.js`: `n.mod.temple.st` dice en qué paso va cada persona, y ella sola cruza de una zona a otra. Se crea con `this.addNpc(...)`.
- La sala funda la religión por pasos (`FOUNDING`) y el ensayo (`features/tutorial.js`) va antes del día 1. Solo con `g.guided`, que pone `server/index.js`: las pruebas empiezan directas.

## Mapa (`shared/rooms/`)
- Siete zonas (dos salvajes, `wild: true`: bosque y cueva), cada una con su `size`, separadas `GAP` metros en el mismo mundo. No hay campo «zona»: la dice la posición, con `roomOf(o)`; sus medidas son `hx` y `hz`. El templo es la zona del (0, 0) y `MAP` son sus medidas: asientos, visitantes y manchas usan sus coordenadas.
- Cada `rooms/<zona>.js` son solo datos con posiciones locales; `rooms/index.js` las pasa al mundo. No importar ahí `features/` ni `tasks.js`: se formaría un círculo.
- Las puertas se definen en `LINKS`, en `rooms/index.js`. Entre muebles, huecos de menos de 0,8 m o de más de 1,1: en medio uno se queda encajado (`test/rooms.test.js` lo comprueba).
- Las puertas (`crossDoor`) se cruzan en `stepPlayer`, así que el navegador las predice. Los objetos lanzados no las cruzan.
- La cámara y el sol van en `rig` (`main.js`), que se mueve a la zona del jugador propio. Las demás zonas se dibujan igual, pero quedan fuera de plano.
- Los bots buscan el camino con `route` (`helpers.js`) y las puertas con `WAY` (`test/bot.js`).

## Pantalla (C)
Hecho en C1: luz por partes del día, reloj con las 4 partes, frase de ayuda y pantalla de noche.
- `public/day.js`: colores de luz (`LIGHT`), qué hacer ahora (`todo`) y datos de la noche (`nightInfo`). Sin Three.js ni DOM, para probarlo en Node (`test/pantalla.test.js`). Importa con `../shared/` y no `/shared/`: así vale en Node y en el navegador.
- `public/main.js`: `daylight()` mezcla la luz poco a poco, `track()` pinta el reloj y `night()` la noche (`#night` en `index.html`). Una parte del día nueva necesita su luz en `LIGHT` y su frase en `todo`.
- La noche va en tres pasos (`nightStep` en `main.js`): resultado, dogma y preparar mañana. Enseña meta, pregunta, los dos dogmas con los nombres de quien vota cada uno, el elegido y a quién se espera.
- `nightInfo` toma como dogma de esta noche el último de `laws`. Si A2 guarda los dogmas en otro sitio, hay que cambiarlo ahí.
- El reloj debe seguir bajo: más alto tapa las ollas y la fábrica (comprobado a 1280×720).
- Los nombres los escriben los jugadores: ponerlos con `textContent`, nunca con `innerHTML`.

## Decisiones y datos
- Se empieza sin fieles y quedarse sin ellos no acaba la partida. Las pruebas usan `test/ready.js` (partida ya montada).
- Los fieles pierden la fe muy despacio (`zealTime`): sin nada, rezar, la Diosa de la Siesta y las promesas dejaban de servir. Más rápido, todo pasaba en el rezo.
- Los bots siempre adivinan a la primera a qué zona va cada uno: ganan siempre y no miden la dificultad.
- Fe por marcharse un seguidor = -8: con -4, reclutar sin alimentar casi bastaba para ganar.
- El ritual espera a todos los jugadores activos (quien lleva 12 s quieto no cuenta); a 15 s del final empieza con los que haya. Siempre hay al menos una vela. Solo se hace al atardecer: cuando se podía hacer en plena jornada, los bots de 3 y 4 jugadores perdían siempre.
- Nada que dé dinero puede salir gratis ni venderse sin límite: el taller gasta cosechas y la plaza paga cada vez menos (`DEMAND`, en `town.js`). Antes había dinero infinito y sobraba el huerto.
- El combate está en `features/wild.js`: golpe y esquiva van en `move`, que el navegador predice; el daño, en `tick`, solo en el servidor. Los bots no salen al bosque.
- Encargos del día en `features/missions.js`: las reglas avisan con `count(g, 'meals')`. Los bots no hacen los difíciles (túnicas, antojos).
- Las metas de fe (`dayGoals`) y los precios se ajustaron con bots torpes (se paran el 45% del tiempo y se equivocan): pasan justos. Los bots de `test/bot.js` ganan siempre. Falta comprobarlo con personas.
- Con Puertas abiertas, perder a un fiel resta 2 y no 8: con 8, los bots perdían siempre, porque entra y sale mucha gente.

## Paso a Godot (si divierte)
Conservar reglas y números de `shared/` como Resources, y el esquema host autoritativo + entradas. Rehacer escenas y red.
