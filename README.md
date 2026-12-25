# CULT INC. — prueba online

*Fake it until God exists.* Prototipo web para comprobar si las mecánicas divierten antes de pasar a Godot.

## Jugar
1. Doble clic en `JUGAR.bat` (necesita Node y cloudflared).
2. Pasa a tu amigo el enlace `https://....trycloudflare.com` de la ventana, o usa **Copiar enlace** dentro del juego.
3. Elegid en la sala el nombre, el símbolo y el tipo de fe de vuestra religión, y pulsad **Enter** para empezar.

El enlace cambia cada vez y funciona mientras la ventana siga abierta. Puede entrar cualquiera que lo tenga (máximo 4).

## Objetivo
Sobrevivir 3 días y llegar a la fe que se pide el último. Pierdes si se van todos los seguidores.

Cada día: 🌅 amanecer → ☀️ jornada (4 min) → 🌇 ritual → 🌙 noche. En amanecer y noche, **Enter** cuando estéis listos.

El mapa tiene 5 zonas: cocina, rezo, taller, huerto y plaza. Se pasa de una a otra por las puertas, y cada uno ve solo la suya.

- 🌱 huerto → 🔪 tabla y 🍳 olla en la cocina (4 raciones) → mesa grande del comedor. La olla se quema si la olvidas.
- 🔧 El taller empieza vacío: compra la mesa de velas en la plaza. 🧈 cera → 🕯️ fábrica en el taller → estatua. Al atardecer, todos junto a la estatua hacéis los gestos que pide: más velas y más aciertos, más fe.
- 💬 La gente llega a Rezo con una frase. Adivinad qué quiere, mandadla a su zona y atendedla allí para que se una. Si falláis, vuelve protestando.
- Los fieles pierden la fe muy despacio: reza un rato junto a la estatua (Espacio). Si uno se marcha, pierdes mucha.
- Cada día pasa algo distinto: mirad el aviso al amanecer. Al acabar la partida sale un periódico con lo que habéis hecho.
- Cada noche se vota un dogma que cambia las reglas.
- Correr contra un compañero le tira lo que lleva. Los pollos se comen la comida del suelo.

| Acción | Teclado | Mando (Xbox / PS) |
|---|---|---|
| Mover / correr | WASD o flechas / Shift | Stick / RB o RT (R1, R2) |
| Coger, dejar | Clic izquierdo o E | A / ✕ |
| Trabajar (mantener) | Clic izquierdo o Espacio | X / □ |
| Lanzar | Clic derecho o F | B / ○ |
| Gesto | Q | Y / △ |
| Votar | 1 / 2 | Cruceta izq. / dcha. |

Pruebas: `npm test` (incluye bots que miden el balance).

Para programar: empieza por `GUIA.md`. Después, `DISENO.md` (el juego) y `TAREAS.md` (quién hace qué).
Cada compañero solo necesita `EQUIPO.bat`: instala todo y guía para empezar y entregar tareas.
