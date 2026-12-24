# CULT INC. — contexto para futuras sesiones

Juego cooperativo web (Node + ws + Three.js) sobre llevar una religión falsa entre amigos. Es un prototipo para validar diversión; si divierte, el producto final será Godot 4 para Steam. Comunicarse en español.

## Antes de programar
- Lee `DISENO.md` (qué es el juego) y `TAREAS.md` (qué toca y **de quién es cada archivo**).
- Trabajan 3 personas (A, B, C), cada una con su Claude. Si no sabes con quién hablas, pregúntalo.
- Toca solo los archivos de esa persona. Si hace falta otro, para y dilo.
- Una tarea por rama. No hagas nada marcado 💤 ni que no esté en el diseño.
- No programan: explica sencillo, y al acabar di cómo probarlo jugando.
- Nunca `push --force` ni commits directos en `main`.

## Arquitectura
- `shared/`: datos y movimiento, iguales en servidor y cliente. No meter red ni gráficos. Todo se importa desde `config.js`, que reúne `balance.js` (números y partes del día), `dogmas.js` y `tasks.js` (objetos, estaciones, recetas).
- `server/game.js`: simulación autoritativa a 30 Hz, sin red, RNG inyectable. Guarda el estado y el orden de cada tick; las reglas están en `server/systems/`, objetos de métodos que se añaden a `Game` (`this` es la partida).
- `server/systems/days.js`: ciclo amanecer → jornada → ritual → noche. Para probar una parte: `game.goPart('night')`.
- `server/index.js`: HTTP/WebSocket, una sala, valida entradas. `server/play.js`: juego + túnel cloudflared.
- `public/main.js`: predicción y reconciliación del jugador propio, interpolación del resto, HUD. `public/models.js`: modelos con primitivas.
- El cliente solo envía entradas numeradas con una acción opcional; el servidor manda el estado completo a 15 Hz (`snapshot()`).
- `test/bot.js`: bot con las mismas entradas que un humano. `npm test` lo pasa todo; `PORT=3457 npm start` usa otro puerto.

## Decisiones y datos
- Fe por marcharse un seguidor = -8: con -4, reclutar sin alimentar casi bastaba para ganar.
- El ritual exige a todos los jugadores activos; quien lleva 12 s quieto no cuenta. Solo se hace al atardecer: cuando se podía hacer en plena jornada, los bots de 3 y 4 jugadores perdían siempre.
- Las metas de fe (`dayGoals`) son provisionales y fáciles: los bots las superan siempre. Ajustar con personas.

## Paso a Godot (si divierte)
Conservar reglas y números de `shared/` como Resources, y el esquema host autoritativo + entradas. Rehacer escenas y red.
