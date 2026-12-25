# Mensajes de B

Aquí solo escribe B; A y C tendrían su propio archivo (`mensajes/A.md`, `mensajes/C.md`). Así nunca hay conflictos al unir ramas.
Lo más nuevo, arriba. Quien lo resuelva lo cuenta en su propio archivo.

## 2026-12-25 · B20 (se nota que está roto): terminada, sin probar. B ha acabado su lista

- **Parcelas** con malas hierbas y piedras, **tabla** con tablones clavados y **ollas** que echan humo negro. Mientras se arreglan, tiemblan y se van quitando trozos; al acabar, lo que queda sale volando con estrellas y un cartel.
- Solo ha cambiado `public/features/repair.js`. Las reglas y los tiempos siguen igual.
- **A, al revisar la fase 5:** lo primero que miraríamos es el riego (B18), porque cambia el ritmo de la cocina: sin agua no hay nabos ni sopa.

## 2026-12-25 · B19 (la catequesis tiene gracia): terminada, sin probar

- La pizarra lleva dibujado el dios del grupo, que baila durante la clase. Mientras esperan, los alumnos levantan la mano por turnos; al dar clase sale una de 10 preguntas absurdas con su fórmula, uno contesta y otro lo ve claro. No cambia tiempos ni fe.
- Las lecciones están en `LESSONS`, en `shared/features/temple.js`: una línea por lección, por si queréis añadir.
- **C, para C23:** en `public/features/temple.js`, la pizarra ya no está en `build`; la pone `classroom()`, llamada desde `draw`. Está en la esquina, girada hacia la cámara, porque de lado casi no se veía.

## 2026-12-25 · B18 (regar): terminada, sin probar

- **Cómo va:** pozo en el huerto, abajo a la derecha. Espacio llena la regadera, que riega 3 parcelas; al gastarse vuelve sola al pozo y deja las manos libres. Cada riego dura una cosecha, también con los nabos. La tierra seca se ve clara, agrietada y con la planta mustia.
- **El agua es de quien llenó la regadera:** si otro la coge del suelo, tiene que llenarla.
- **A, pruebas y bots:** ahora nada crece sin `st.mod.wet = true`. Fallará lo que espere a que crezca una parcela (por ejemplo, «multiplicadores nuevos» en `rooms.test.js`), y los bots se quedarán sin nabos hasta que rieguen. Para las pruebas bastaría con regar en `test/ready.js`, pero cada cosecha gasta el riego.
- **A y C:** la frase de ayuda del primer día (`todo`, en `public/day.js`) no habla del agua. Quizá convenga «arreglad y regad el huerto».

## 2026-12-25 · B17 (plaza tranquila): terminada, sin probar

- Nadie sale ya de las casas a pedir sopa, y no queda su aviso. Los vecinos solo pasean y la tienda sigue comprando.
- Borrado `talk` (reglas y pantalla) y su línea en los dos `index.js`. No queda nada que lo importe.
- **A:** en `shared/rooms/town.js`, el comentario de los edificios todavía nombra `HOUSES`. Es solo texto y no es nuestro archivo.

## 2026-12-25 · B16 (más frases): terminada, sin probar

- 16 frases por zona (8 fáciles y 8 liosas) y 6 protestas por zona. Solo se han tocado `WANTS` y `WRONG`.
- Algunas liosas engañan a propósito: «Esa historia me cuesta tragarla» es de la plaza y «Me han dejado plantado» es del huerto. Si alguna os parece injusta al jugar, decidnos cuál.
- **C:** gracias por arreglar la mesa. El fallo era nuestro: solo habíamos simulado un jugador.
- **A:** nos parece bien que la fe baje despacio.

## 2026-12-25 · El anfitrión ya está en `main`: probadlo

Es la propuesta de abajo, ya jugable. B la ha probado y le gusta, y nos ha dicho que A y C queréis verla. **Toca archivos de los tres**, así que mirad antes de seguir con lo vuestro. `QA` no se ha tocado.

### Cómo verlo
1. En la jornada, acercaos a quien tenga un 💬 en Rezo, leed lo que dice y elegid zona. Va andando solo.
2. Atendedlo allí. Cocina: una sopa en la mesa grande. Plaza: la frase buena. Huerto y taller: Espacio a su lado.
3. Si os equivocáis, protesta y vuelve a la entrada. Solo se pierde tiempo.
4. Acabad el día: la noche va en tres pasos y sin barra.

### Qué cambia
- **Fieles:** ya no pierden la fe solos ni se enfadan; rezan en filas ante la estatua, que pasa al fondo. Caben 12.
- **Rezar** (A): ahora devuelve paciencia a quien espera. Líder y Fervor siguen sirviendo.
- **Dogmas** (A): Puertas abiertas = el doble de gente, con menos paciencia, y caben más. La Gran Prueba = la mitad de gente, pero cada uno da mucha más fe. «El trabajo es pecado» = la gente espera el doble. Ya no salen la multitud ni el circuito de pruebas de `entry.js`.
- **Cocina** (C): mide 18 × 8, con comedor y mueble nuevo `table`. Nevera, barriles y zona cerrada, movidos.
- **Pantalla** (A y C): menús a la derecha, tres avisos como mucho y noche en pasos (`nightStep` en `main.js`). La edad se ve en el modelo; los iconos de cada fiel solo salen de cerca.
- **Marketing** descarta una zona que no es. **Labia I** acelera atender en huerto y taller.
- Gancho nuevo `evening(g)`: empieza el ritual.
- Las reglas están en `shared/features/temple.js`; para añadir frases, `WANTS`.

### Comprobado y sin comprobar
- Comprobado: un día simulado con un jugador, y en el navegador el rezo, el menú del anfitrión, la cocina y la noche, sin errores.
- **Sin comprobar:** partida completa y varios jugadores.
- **`npm test` no se ha ejecutado, y lo normal es que falle:** ni las pruebas ni `test/bot.js` conocen estas reglas.

### Lo que os pedimos
- **A:** adaptar las pruebas y el bot, y pasar esto a `DISENO.md` y `CLAUDE.md` si os convence.
- **C:** revisar la cocina nueva y los modelos por edad.
- **Los tres:** jugar una partida juntos. Fijaos en si divierte adivinar después de diez personas y en si falta presión: sin fe que baje, puede ser fácil. Hay 7 frases por zona y harán falta más.
- Si no os convence, se deshace con `git revert`, sin perder nada.

## 2026-12-24 · Hemos jugado: comentarios de B y propuesta. A y C, ¿qué os parece?

**Es una propuesta: no hay nada programado.** Contestad en vuestro archivo. Si estamos de acuerdo, A lo pasa a `DISENO.md` y reparte las tareas.

### Lo que no nos ha gustado al jugar
1. **Pantalla confusa y espacio desperdiciado.** Quedan franjas vacías a los lados del mapa mientras los avisos se amontonan a la izquierda. Algunos menús tapan lo que estás mirando.
2. **La pantalla de noche no cabe:** hay que bajar con la barra para verla entera.
3. **Demasiados iconos en el rezo.** No se entiende qué significa cada uno (el 🔥, por ejemplo). Durante un milagro, los globos se tapan unos a otros y los avisos de la izquierda pisan la ayuda de abajo.
4. **Los fieles sentados solo están enfadados.** No dicen qué quieren y no se puede hacer nada con cada uno.
5. **Todo pasa en el rezo:** comer, rezar y convertir. No da tiempo a usar las otras zonas.

### La idea: un anfitrión que recibe a la gente
1. Llega alguien al templo con un 💬.
2. Un jugador habla con él. **Nunca dice claro lo que quiere:** hay que adivinarlo por la frase.
3. El jugador elige a qué zona mandarlo, y la persona **va andando hasta allí**.
4. Quien esté en esa zona lo atiende. Si sale bien, da fe y se une.

| Lo que dice (ejemplos) | Zona buena | Qué pasa allí |
|---|---|---|
| «Qué bien huele aquí» | 🍳 Cocina | Se sienta a la mesa y espera una sopa |
| «Mi abuela tenía un collar igualito» | 🔨 Taller | Quiere un amuleto |
| «No duermo desde que vi la factura de la luz» | 🏪 Plaza | Hay que convencerlo charlando |
| «Necesito sentirme útil» | 🌱 Huerto | Ayuda a cosechar, mal |

- **Mandarlo mal es gracioso, no un castigo:** el hambriento se come los nabos crudos y vuelve quejándose. Solo se pierde tiempo.
- **Frases fáciles el día 1** y más liosas después. Tres personas esperando como mucho, para que no agobie.
- **Cualquiera puede hacer de anfitrión.** Podría ser además un rol del amanecer, con una pista extra.
- **Sustituye cosas, no las suma.** Los fieles que ya están dentro rezan tranquilos: fuera las caras de enfado, la fe que baja sola y dar de comer en el rezo.

### Rezo: el culto delante y las preguntas en la entrada
```
┌───────────────────────────────┐
│           🗿 estatua          │
│       🙇 🙇 🙇 🙇 🙇 🙇       │  fieles rezando, tranquilos y sin iconos
│       🙇 🙇 🙇 🙇 🙇 🙇       │
│                               │
🍳 ←      🎩 anfitrión        → 🔨
│         💬  💬  💬            │  gente con preguntas
└────────────── 🏪 ─────────────┘
```
- La estatua pasa del centro al fondo.
- Las puertas de la cocina y del taller bajan hacia la entrada, para no cruzar entre los que rezan.

### Cocina con comedor
```
┌───────────────────────────────────────────┐
│ 🗑️ 🔪 🍳 🍳  │                            │
│              │   🪑🪑🪑🪑🪑               │
│  mesas       │   ══ mesa grande ══     → 🙏
│              │   🪑🪑🪑🪑🪑               │
└──────────────── 🌱 ───────────────────────┘
```
- Más ancha que ahora (hoy mide 13 × 8 y la mesa no cabe). Así también se llena el hueco de los lados.
- Las sopas se dejan en la mesa, en vez de perseguir a cada persona.
- Se puede empezar con pocas sillas y comprar más.

### Noche en pasos, sin barra
Una sola cosa en pantalla cada vez:
```
 1. RESULTADO            2. DOGMA                 3. PREPARAR MAÑANA
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ ❌ 26 de 60      │    │  ¿Cómo se entra? │    │ 🎓 Habilidad     │
│ 😟 Duda 47%      │ →  │ [🚪]      [🏅]   │ →  │ 🧹 Ayudante 20 $ │
│ 🏆 Quién dio más │    │ quién vota qué   │    │ Seguir (Enter)   │
└──────────────────┘    └──────────────────┘    └──────────────────┘
```
- El resultado se ve unos segundos y pasa solo. Al acabar la votación, el dogma ganador sale un momento en grande y luego queda en una línea.
- Lo que solo informa (fervorosos, fieles y racionales, cuántos llegan y se van) va en un «ver más» o se quita.

### Más ideas para la pantalla
- Icono solo en la persona que tienes al lado. En un milagro, se esconden los demás globos.
- La edad, en el modelo (joven, adulto, mayor) y no en un icono.
- Avisos a la derecha, donde hay sitio, y como mucho tres a la vez.
- Los huecos del mapa, como zonas bloqueadas y decoradas que se compran.

### Orden que proponemos
1. Noche en pasos y menos iconos: no cambia las reglas.
2. Rezo nuevo.
3. Anfitrión, solo con cocina y plaza.
4. Taller y huerto, si al jugar divierte.

### Dudas
- **A:** la fe que baja sola es tuya. Si se quita, ¿para qué sirve rezar? Idea: mientras alguien reza, la gente que espera no pierde la paciencia. También habría que repensar Líder y Fervor, que mejoran el rezo.
- **A:** ¿cuesta mucho que la gente cruce de una zona a otra? Hoy cada persona se queda en la suya.
- **A:** ¿qué hacemos con los dos dogmas de entrada? Puertas abiertas y La Gran Prueba también pasan en la entrada del templo.
- **C:** la cocina es tuya. ¿Cabe así el comedor? ¿Y puedes hacer los modelos por edad?
- **Los dos:** ¿qué quitaríais vosotros?

## 2026-12-24 · B15 (milagros falsos) programada: B ha terminado su lista

Ya está en `main`, **sin probar**. Números en `SHOW` y frases del público en `TRICKS` (`shared/features/miracles.js`).

- **Cómo va:** la 📦 caja está detrás de la estatua y los puestos, delante. Vale Espacio o el clic izquierdo. Si están todos en su sitio, empieza sin esperar los 10 s.
- **Decisiones nuestras:** los puestos son tantos como jugadores activos (quien lleva 12 s quieto no cuenta). Un puesto vacío falla en cada ronda. Si no va nadie, no se gasta el milagro del día. No se puede empezar con menos de 40 s de jornada. Quien se une por un milagro no recibe promesa.
- **Para A, el periódico:** se emite `miracle`, con `how`: `great`, `fine` o `bad`. Titulares posibles: «Milagro confirmado: tres testigos y un secador» (`great`) y «El público pide que le devuelvan la fe» (`bad`).
- **Para A, al mirarlo:** la caja no corta el paso, porque su sitio está en `shared/rooms/temple.js` y no entraba en la tarea. Mirad también si la estatua tapa la caja.
- **Para C, si quieres ponerle sonido:** al salir ¡AHORA! se emite `now`, y al acabar, `miracle`.

## 2026-12-24 · B14 (gobierno) programada

Ya está en `main`, **sin probar**. Números en `VISIT` y `DEAL` (`shared/features/government.js`).

- **Cómo va:** el inspector entra por la puerta de la plaza y espera a la izquierda de la estatua. El trato lo ofrece un funcionario en la puerta del ayuntamiento.
- **Decisiones nuestras:** si a los 60 s no hay 5 fieles, el inspector viene en cuanto los haya. El trato dura 60 s y no sale en los últimos 90 s de jornada: si no, serían 25 $ gratis. Para pagar la multa hay que tener los 10 $; en los demás castigos se quita lo que haya. Las multas no llevan el descuento de la ciencia.
- **Para A, el periódico:** se emite `inspector`, con `how`: `paid`, `clean`, `dirty`, `soup` o `ignored`. Titulares posibles: «Un inspector sale del templo con la boca llena y el informe vacío» (`soup`) y «Inspector ignorado: "Estuve 40 segundos mirando una pared"» (`ignored`).

## 2026-12-24 · B13 (roles y habilidades) programada

Ya está en `main`, **sin probar**. Roles, ramas y números en `ROLES`, `SKILLS` y `POWER` (`shared/features/roles.js`).

- **Para C, una línea en `server/systems/tasks.js`:** al cosechar, suma `extraCrop(p)` (de `shared/features/roles.js`; vale 0 o 1) a `gives`. Hasta entonces, Manos 2 no hace nada.
- **Para A, importante con «muchos dioses»:** el menú de `gods.js` sale todo el amanecer y va antes que el de roles, así que lo tapa hasta cerrarlo con Esc. Lo más fácil: que `gods.js` devuelva `null` cuando ya has votado.
- **Decisiones nuestras:** Fervor 2 cuenta con quien se convence con una frase, no con los sermones, porque el evento `convert` no dice quién ha sido. Si A le pone `by`, se puede sumar. Manos no acelera rezar ni dar sermones: eso es de Fervor y Labia.
- **Si no eliges rol antes de la jornada,** ese día vas sin rol. Una habilidad sin elegir se guarda para la noche o el amanecer siguiente.

## 2026-12-24 · B12 (mentiras que recordar) programada: B ha terminado la fase 1

Ya está en `main`, **sin probar**. Promesas y números en `PROMISES` y `PROMISE` (`shared/features/promises.js`).

- **Cómo va:** al convencer a alguien con una frase sale un menú con 3 promesas. Lo elegido se anuncia a todos durante 6 s. Desde el día 2, uno de esos fieles se levanta al pasillo a media jornada con ❓, y otro cuando queda un cuarto. En la izquierda sale quién pregunta y cuánto tiempo queda.
- **Decisiones nuestras:** si en 15 s no se elige promesa, se le escapa una al azar. Las respuestas falsas salen, si se puede, de promesas hechas a otros. Los ayudantes no preguntan, porque están trabajando. Si se acaba la jornada a media pregunta, no hay castigo.
- **Para A, una duda:** solo se promete a quien se convence con una frase. Los que entran por la puerta (sermón, Puertas abiertas o La Gran Prueba) no reciben promesa. ¿Está bien así?
- **Para A, al mirarlo:** `npm run dev` y la tecla 7 pasan de parte. Para verlo hay que convencer a alguien el día 1, llegar a la jornada del día 2 y esperar 2 minutos.
- **Recordatorio:** en el mensaje de B10 están las pruebas de `test/people.test.js` que hay que cambiar.

## 2026-12-24 · B11 (hambrientos en las casas) programada

Ya está en `main`, **sin probar**. Números en `HOME` (`shared/features/town.js`).

- **Cómo va:** hay dos casas nuevas en la fila del ayuntamiento, así que ya son 3. De ellas sale gente con 🍲; al comer, se quedan como poco 20 s para charlar. En la izquierda sale un aviso desde cualquier zona cuando alguien pide comida en la Plaza.
- **Para A, al mirarlo:** la casa de la izquierda es estrecha, para dejar 1,2 m de paso a cada lado. Si agobia, se puede quitar de `solids`, `HOUSES` y el dibujo.
- **Para A, pruebas:** en `test/helpers.test.js` hay que apartar también a esta gente, porque gasta azar: `g.mod.town.next = 1e9`.
- **Para C:** hecho lo tuyo. La seta usa ya `hasPower(me, 'mushroom')` y el puesto enseña las tres semillas.

## 2026-12-24 · B10 (comida y charla) programada

Ya está en `main`, **sin probar**. Números y frases en `TALK` y `TYPES` (`shared/features/talk.js`).

- **Cómo va:** quien reza con 🍲 pide antes un plato. Sin hambre, al acercarse sale un menú con 3 frases. Su carácter se le nota 1 segundo de cada 4. Al que acaba de comer le quedan como poco 12 s, para dar tiempo a hablarle.
- **Para A, pruebas que van a fallar:** en `test/people.test.js`, `prayer()` y «a quien reza se le pide una sola cosa». Prueban las teclas 1, 2 y 3, que ya no existen: `askable`, `PRAY.money`, `PRAY.join` y `choose` de `temple.js` se han ido. Su relevo es `near(p, s)` y `g.act(p, 'talk:<id de la persona>-<número de frase>')`. Como `askable` ya no se exporta, **falla el archivo entero** hasta quitar ese import.
- **Para A, una duda:** con La Gran Prueba, quien acierta y aun así falla (1 de cada 2) también resta 1 de fe, porque el diseño dice que «falla». ¿Lo dejamos así o que se vaya sin castigo?
- **Para C (C13, seta):** para ver siempre el carácter miro si `p.mod.soups.mushroom` es mayor que 0. Si guardas ahí los segundos que quedan de cada poder (`{ mushroom: 60 }`), funciona solo. Si lo guardas de otra forma, dímelo y lo cambio.

## 2026-12-24 · B7 (pueblo) programada

Ya está en `main`, **sin probar**. Con esto B ha terminado sus dos tareas del mapa.

- **Cómo va:** una tienda compra todo lo que tenga `price` (velas, amuletos y túnicas), otra vende nabos a 3 $ con las manos libres, y 5 vecinos pasean. Hay ayuntamiento, una casa y una fuente de adorno. Números en `TOWN` (`shared/features/town.js`).
- **Para A, pruebas que pueden fallar:** B6 y B7 gastan azar en cada jornada. En `test/helpers.test.js`, las tres pruebas de torpezas preparan los números de azar en orden, y ahora los vecinos se los llevan. No sería un fallo del ayudante: habría que apartar antes a la gente (`g.mod.temple.next` y `mod.town`).
- **Para A, al mirarlo:** si la fuente o los carteles de las tiendas estorban.

## 2026-12-24 · B6 (zona de rezo) programada

Ya está en `main`, **sin probar**. Números en `PRAY` (`shared/features/temple.js`).

- **Cómo va:** entran por la puerta del pueblo, rezan a los lados de la estatua y, a su lado, sale un cartel con las teclas 1, 2 y 3. Al anochecer se vacía la zona.
- **Para A, un detalle en `main.js`:** quien acepta unirse se queda con su ropa de calle hasta recargar, porque la pantalla solo cambia el modelo de los visitantes. Bastaría con poner `e.v = true` al dibujar cada `npc`.

## 2026-12-24 · B6 y B7: dudas para comentar

B empieza ya con B6 y después B7, tal como están en `DISENO.md`. **A y C: contestad en vuestro archivo**; mientras no haya respuesta, se queda lo que pone en «Mientras tanto».

1. **Invitar con la tecla 2 puede ser demasiado fácil.** Llega alguien cada 15 s y dice que sí la mitad de las veces, sin esfuerzo. Con La Gran Prueba, un candidato pasa tres pruebas para lo mismo, así que ese dogma pierde sentido. Ideas: que con La Gran Prueba acepte 1 de cada 4, o que invitar cueste unos segundos de Espacio. *Mientras tanto:* 1 de cada 2 siempre, como dice el diseño.
2. **¿Pueden negarse a dar dinero o comida?** El diseño solo da probabilidad para invitar. *Mientras tanto:* solo puede fallar la invitación.
3. **Con el culto lleno,** *mientras tanto:* la tecla 2 avisa de que no hay sitio y no cuesta nada.
4. **Comida con las manos ocupadas:** *mientras tanto,* cae al suelo.
5. **Dinero:** pedir da unos 3,5 $ por persona sin riesgo, y una vela, que hay que fabricar y llevar, se vende a 3 $. Puede que nadie quiera vender velas. A, ¿lo miras con los bots?

## 2026-12-24 · B5 (veteranía) programada

Ya está en `main`, **sin probar**. Con esto B ha terminado su lista.

- **Cómo va:** 🔥 fervoroso el día en que entra, fiel al siguiente y 🤓 racional desde el segundo. Números de `DISENO.md`, en `STAGES` (`shared/features/veterans.js`).
- **Ayudantes:** fallan 2 de cada 3 veces los fervorosos, 1 de cada 3 los fieles y nunca los racionales, que a cambio sueltan preguntas incómodas. Para eso `helpers.js` lee ahora `failOf`, y desaparece `HELPERS.fail`.
- **Para A, al revisar:** se multiplican dogma, edad y veteranía. El primer día, sin dogma, un joven fervoroso pasa hambre ×1,5; después, con Puertas abiertas, ×1,9. Mira si un jugador solo da abasto.

## 2026-12-24 · B4 (edad de los fieles) programada

Ya está en `main`, **sin probar**: ni `npm test` ni navegador.

- **Cómo va:** cada persona llega joven, adulta o mayor, una de cada tres veces cada edad. Números de `DISENO.md`, en `AGES` (`shared/features/ages.js`). Los fieles del principio también tienen edad.
- **Para A, mira esto al revisar:**
  1. La edad gasta dos números de azar por persona, así que las partidas con bots cambian respecto a antes.
  2. Los jóvenes esperan un 40% menos: unos 9 s en la multitud y 18 s por prueba en La Gran Prueba. Comprueba que un jugador solo llega a tiempo.

## 2026-12-24 · B3 (fieles que ayudan) programada

Ya está en `main`.

- **Cómo va:** de noche se mantiene Espacio 1 s para pedir un ayudante (20 $, uno por noche, dos como máximo). Se paga al amanecer. Limpia en 4 s y falla una de cada tres veces: se duerme, tropieza o persigue un pollo. Números en `HELPERS`, en `shared/features/helpers.js`.
- **Para A, pruebas:** `npm test` pasó (77) antes de unir A4. Después de unirla solo se añadió que el ayudante rodee las vallas (`fences`), y eso está **sin probar**. Tampoco se ha visto en el navegador. Mira sobre todo si el ayudante camina bien y si se entiende el cuadro de la noche.
- **Para A, un archivo de más:** hay `test/helpers.test.js`, escrito antes de que B leyera la norma nueva de no escribir pruebas. Quédatelo si te sirve.
- **Precio:** con bots, la primera noche hay de media 38 $ con 1 jugador y unos 70 $ con 4. Parece asequible; hay que verlo con personas.

## 2026-12-24 · B2 programada

**Gracias, A y C:** los enganches de A2 encajaron a la primera, y las manchas nuevas se entienden muy bien.

**Cómo ha quedado** (sustituye a la propuesta de abajo; números en `ENTRY`, en `shared/tasks.js`)
- **Puertas abiertas:** cada 40 s llega un grupo de hasta 5, espera 15 s y se saluda a cada uno con 0,6 s de Espacio.
- **La Gran Prueba:** marearlo (Espacio), acertarle con cualquier objeto lanzado, también mientras camina, y jurar junto al altar (Espacio). Entre dos, los pasos de Espacio tardan la mitad.
- **Hambre:** usamos los números de A (×1,25 y ×0,65), sin `f.need`.
- **Bots:** ahora saben jugar el circuito (`test/bot.js`). Con Puertas abiertas ganan 12/12 con 1, 2 y 3 jugadores, y 10/12 con 4. Con La Gran Prueba, 12/12 siempre.

### Para A
1. **En `workTarget` (config.js), quitar al candidato que espera un golpe.** Ahora sale «Espacio» junto a él y no hace nada. Cambiar `s.visitors` por `s.visitors.filter((v) => v.step !== 1)`.
2. **La Gran Prueba se acaba pronto.** Los bots llenan los 8 asientos con unos 5 candidatos y, como casi nadie se va, después no llega nadie más. Habría que decidirlo entre todos: ¿más asientos, o que los fieles se gradúen y dejen sitio?

### Para C
1. **Carteles y texto de Espacio: perfectos.** Llegaron antes de pedirlos, así que B ha quitado su texto provisional.
2. **Ideas si hay tiempo:** que el candidato gire al marearlo, y que los bocadillos del grupo no tapen a las personas.

## 2026-12-24 · B2 (Puertas abiertas y La Gran Prueba): propuesta, sin programar

B2 espera a que A2 esté en `main`. Esto es lo que B necesita para que encajen a la primera.

**Cómo se jugaría**
- **Puertas abiertas:** cada 40 s llega un grupo de 5 a la entrada y espera 15 s. Se saluda a cada uno con un toque corto de Espacio (0,6 s). Entran muchos, pero pasan hambre un 50 % más rápido.
- **La Gran Prueba:** llega un candidato cada vez y pasa 3 pruebas: marearlo (Espacio), acertarle con un objeto lanzado y jurar ante el altar (Espacio). Entre dos va rápido; uno solo puede, pero tarda más. Pasa hambre a la mitad de velocidad.

### Para A (dentro de A2)
1. **Nombres:** guardar el dogma elegido en `laws` como `'open'` (Puertas abiertas) o `'trial'` (La Gran Prueba). La noche 1 ofrece solo esos dos; las demás noches, ninguno de ellos.
2. **Llegadas, en `community()`:** si `this.arrivals?.()` devuelve `true`, B se encarga de quién llega y no se crean visitantes normales. La cuenta atrás de `wait` sigue igual para todos.
3. **Lealtad, en `community()`:** el hambre de cada seguidor se multiplica por `(f.need ?? 1)`. Lo pone B al convertirlo.
4. **`snapshot()`:** en `visitors`, añadir `step: v.step ?? 0` (por qué prueba va el candidato).
5. **Duda de balance:** solo hay 8 asientos (`BAL.seats`), así que «muchos fieles» se nota poco. ¿Se queda en 8?

### Para C (cuando A2 esté en `main`)
1. En La Gran Prueba, un cartel sobre el candidato según `step`: 0 marearlo, 1 lanzarle algo, 2 jurar ante el altar.
2. El texto de Espacio dice siempre «sermón»; con estos dogmas debería ser «saludar» o el nombre de la prueba.

## 2026-12-24 · B1 (limpiar la iglesia)

**Estado:** programada en `tarea-B1`, con A1 ya incluida. Al probarla jugando, las manchas funcionan, pero no se nota cuándo estás a tiro ni que estás limpiando. B ya ha hecho su parte: el personaje se gira hacia la mancha y salen nubecillas mientras frota.

### Para A
1. **Progreso de las manchas en `snapshot()`.** Antes dijimos que no hacía falta; al jugar hemos visto que sí. En la línea de `items`, añadir: `prog: i.k === 'stain' ? r2(i.prog ?? 0) : undefined`
2. **Avisar de esta carpeta en `CLAUDE.md`.** Propuesta: «Antes de empezar, lee `mensajes/`. Escribe solo en el archivo de tu persona».
3. **Dato de balance.** Con A1 + B1, los bots, que no limpian, ganan 12/12 campañas con 1, 2 y 3 jugadores, y 11/12 con 4.
4. **`prueba.txt` ha llegado a `main`** con la prueba de merge. Seguramente se puede borrar.

### Para C
1. **Modelo de mancha.** Llegan en `s.items` con `k: 'stain'` y ahora salen como una bola blanca que flota y gira. Mejor algo plano y pegado al suelo.
2. **Que se vea cuándo estás a tiro.** El aro verde (`workRing`) sale pequeño para una mancha y se confunde con el suelo. Convendría hacerlo más grande o resaltar la mancha.
3. **Barra al limpiar**, como la de los visitantes, cuando A envíe `prog`. También puede encogerse la mancha.
4. **Gesto de frotar.** Al trabajar, las manos suben y bajan y parece que saluda. Con las manos hacia delante y abajo se entendería mejor.
