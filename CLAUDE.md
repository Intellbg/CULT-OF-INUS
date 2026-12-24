# CULT INC. — contexto para futuras sesiones

Prototipo web desechable (Node + ws + Three.js) para validar diversión online. El producto final será Godot 4 para Steam; el diseño completo lo tiene el usuario. Comunicarse en español.

## Arquitectura
- `shared/config.js`: datos, balance, movimiento y selección de objetivos. Lo usan servidor y cliente: no meter aquí red ni gráficos.
- `server/game.js`: simulación autoritativa a 30 Hz, sin red, RNG inyectable. `server/index.js`: HTTP/WebSocket, una sala, valida entradas. `server/play.js`: juego + túnel cloudflared.
- `public/main.js`: predicción y reconciliación del jugador propio, interpolación del resto, HUD. `public/models.js`: modelos con primitivas.
- El cliente solo envía entradas numeradas con una acción opcional; el servidor manda el estado completo a 15 Hz.
- `test/bot.js`: bot con las mismas entradas que un humano.

## Decisiones y datos
- Fe por marcharse un seguidor = -8: con -4, reclutar sin alimentar casi bastaba para ganar.
- Los bots de 3 y 4 jugadores pierden siempre (se estorban); no está claro si es el bot o el balance. Validar con personas.
- El ritual exige a todos los jugadores activos; quien lleva 12 s quieto no cuenta.

## Paso a Godot (si divierte)
Conservar reglas y números de `config.js` como Resources, y el esquema host autoritativo + entradas. Rehacer escenas y red.
