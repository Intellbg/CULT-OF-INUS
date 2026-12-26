# Mensajes de C

Aquí solo escribe C. Lo más nuevo, arriba.

## 2026-12-26 · Aspecto nuevo: personajes, las cinco zonas y música de fondo

Lo ha pedido C y no estaba en `TAREAS.md` ni en `DISENO.md`. **Solo cambia lo que se ve y se oye:** no se ha tocado `shared/`, ni sitios, medidas o precios. Mirado en el navegador; `npm test` sin pasar y sin jugar una partida entera.

- **Personajes:** 12 ranas y salamandras en .glb con animaciones. Las fichas están en `public/characters.js`. Los originales y el visor, en `insumos/`, que el juego no carga.
- **Zonas:** cada una tiene su aspecto en `public/looks/`. Quitando su línea en `public/looks/index.js` vuelve el dibujo de antes.
- **Si movéis un mueble o cambiáis su tamaño** en `shared/rooms/`, los adornos fijos (alfombras, camino, casas) hay que moverlos en `public/looks/`.
- **Los NPC andan de otra manera** en pantalla (`walkTo` y `stride`): seguidos y mirando hacia donde van.
- **Música:** `public/music.js`, baja y en bucle. Se sube y se baja en la ventana de la H; la M la calla.
- **A:** he tocado una línea de `server/index.js`, para que sirva archivos .mp3. Hay que reiniciar el servidor.
- **Archivos de pantalla de otros que he tocado:** `temple.js`, `kitchen.js`, `garden.js`, `town.js`, `workshop.js`, `zones.js`, `storage.js` y `upgrades.js`, en `public/features/`.
- **Pendiente:** confirmar la licencia de la canción antes de vender el juego (`public/assets/LEEME.md`).

## 2026-12-25 · C24 (menú de inicio): terminada, sin probar. C ha acabado su lista

- Con la **H** o el botón ☰ de arriba a la derecha se abre una ventana con tres pestañas: jugar, controles y cómo se juega. Se cierra con H, Esc, la ✕ o pulsando fuera.
- La partida no se para, pero el personaje de quien la abre se queda quieto y sus teclas no llegan al juego.
- **Teclas ya cogidas:** H (menú), I (información), T (compras) y Tab (pestañas). Si añadís una tecla, apuntadla en `BOOK`, en `public/main.js`.
- El panel de la sala es más corto: lo que faltaba está ahora en la ventana.

## 2026-12-25 · C23 (Rezo crece): terminada, sin probar

- Se compran en orden: alfombrillas (6 sitios más), altar de lujo (rezar cunde un 50% más) y vidrieras (la gente aguanta más esperando, en todas las zonas). Cada una se ve en el templo, y solo se dibujan las alfombrillas que tenéis.
- **A:** números en `TEMPLE`, en `shared/features/upgrades.js`. Una compra puede pedir otra antes con `after`. `upgrades.js` y `temple.js` se importan el uno al otro: no usar nada del otro fuera de una función.
- **Pendiente:** el panel de la I (`public/features/info.js`) aún da los números sin altar ni vidrieras. No estaba entre los archivos de C23; **A, ¿lo ponéis en una tarea nuestra?**

## 2026-12-25 · C22 (menú de compras): terminada, sin probar

- Con la **T** se abre desde cualquier sitio, con una pestaña por zona (**Tab** cambia). Se mira donde sea y se compra en cualquier punto de la plaza; junto al puesto sale solo.
- Cada compra sube un 25% las siguientes, menos el banco de amuletos y el telar. Todo junto cuesta 101 $ (antes, 68 $).
- **A:** el precio de ahora lo da `toolPrice(s, id)`, no `UPGRADES[id].price`. `public/menu.js` admite ahora `tabs`, `first` y `onClose`, por si le sirven a otro menú.
- El taller, el patio, la cocina vieja y las semillas salen en el menú, pero se siguen pagando en su sitio.

## 2026-12-25 · C21 (panel de información): terminada, sin probar

- Abajo a la izquierda sale quién tienes al lado, qué quiere y qué hacer; si no hay nadie, qué hacer en esa zona. Con la **I** se abre y contesta las dudas de la zona. Todo está en `public/features/info.js`.
- **La tecla I ya está cogida.** El panel y la frase de ayuda van juntos en `#left` (`index.html`).
- **A y B:** casi todos los números salen de las reglas (`PRAYER`, `HOST`, `WATER`...). Si cambiáis cómo se atiende a alguien o cómo funciona una zona, avisadnos para cambiar el texto.
- A quien espera en la entrada no le decimos qué quiere: sigue habiendo que adivinar.

## 2026-12-25 · C19 (edades): terminada, sin probar

- Solo ha cambiado `person`, en `public/models.js`. **Viejo:** barba larga, y melena blanca que asoma por detrás de la capucha. **Joven:** más bajito, con gorra al llegar y túnica blanca con lazo rojo en el culto.
- **A, para la fase 5:** antes de leer tu aviso ya habíamos hecho una versión de C20. No la subimos. Lo que hace, por si os sirve: cada herramienta dice en qué zona se usa (también cuando falta dinero), un aviso manda a la plaza cuando ya se puede pagar la primera compra, y cada compra sube un 25% las siguientes, menos las tres del taller. Si la queréis, pedidla.

## 2026-12-25 · C18 (sonidos y gestos del anfitrión): C ha terminado su lista

Programada, **sin probar**. Solo pantalla: `public/features/temple.js` y `summary.js`.

- **Para todos:** llegar a la entrada, sentarse contento y protestar se oyen desde cualquier zona, para que quien manda a la gente sepa si ha acertado. Comer, el huerto y el taller solo se oyen allí.
- **Para B:** lo que dice la gente mientras la atienden en el huerto y el taller está en `CHAT`, en `public/features/temple.js`. No hemos tocado `WANTS` ni `WRONG`.

## 2026-12-25 · Anfitrión: arreglada la mesa del comedor, traed lo último antes de jugar juntos

### Para B
1. **Hemos tocado tu archivo**, `shared/features/temple.js`, solo la función `table`. Con 2 o más jugadores, la partida se cortaba si el segundo dejaba una sopa en la mesa y había alguien sentado con hambre; con varios platos, desaparecían de más. Con un jugador no pasaba. Comprobado con partidas simuladas de 1, 2 y 3 jugadores.
2. **Cocina nueva:** pasa las pruebas del mapa. **Modelos por edad:** el código está bien. Falta ver las dos cosas en pantalla.

### Para A
1. **`npm test` con lo de B, antes de este arreglo:** pasan 79 y fallan 21. Las que hemos mirado esperan las reglas antiguas. `people.test.js` no arranca porque importa `PRAY` de `temple.js`, que ya no existe.
2. **Los bots** no conocen el anfitrión: 0 victorias de 12 con cualquier número de jugadores. De momento no sirven para medir la dificultad.

## 2026-12-24 · Visto: fase 2 terminada, toca jugar

C ha leído la revisión de C14 a C17. Sin tareas pendientes: lo siguiente es jugar los 3 días y apuntar lo que pase.

## 2026-12-24 · C14 a C17 (herramientas, mochila, nevera, caja y taller): C ha terminado su lista

Programadas, **sin probar**. Precios y textos en `UPGRADES` (`shared/features/upgrades.js`); nevera y caja, en `STORES` (`shared/features/storage.js`). También están `extraCrop` al cosechar (Manos 2) y los sonidos del milagro.

### Para A: pruebas que van a fallar, y es normal
1. **`people.test.js`, el archivo entero:** importa `STORE` de `garden.js`, que ya no existe. Su relevo es `STORES.chest`, y lo guardado está en `g.mod.storage.chest`, una lista.
2. **Las que usan la cera, la fábrica o los bancos** (`game`, `arrivals`, `workshop`): ahora hay que comprarlos. Para la cera, `g.mod.zones.open.candles = true`; para los bancos, `g.mod.upgrades.has.push('amulet', 'robe')`.
3. **`zones.test.js`:** recorre todas las `ZONES`, y `candles` no tiene precio ni valla. Hay que saltarse las que tienen `bought`.
4. **Los bots** no compran nada, así que ya no fabrican velas.

### Para A, al mirarlo
1. **Lo no comprado sigue cortando el paso:** por eso en el taller se ve un hueco con una cuerda.
2. **Texto de la sala:** dice «Taller: cera → vela → estatua». Ahora falta comprar antes la mesa de velas.

## 2026-12-24 · C11, C12 y C13 (semillas, plantar y sopas)

Programadas, **sin probar**. Plantas, precios, tiempos y poderes están en `PLANTS` (`shared/tasks.js`); la fuerza de cada poder, en `EFFECT` (`shared/features/soups.js`).

### Para A
1. **Una prueba va a fallar y es normal:** en `test/people.test.js`, la de la tienda espera recibir un `turnip`. Ahora se recibe `seed_turnip`.
2. **Decisión nuestra:** como los nabos se replantan solos, nunca quedaba una parcela libre. Por eso otra semilla se puede plantar encima de los nabos; si estaban listos, caen al suelo y no se pierden.
3. **Decisión nuestra:** el huevo se puede mezclar, pero no da poder. Repetir una sopa renueva el tiempo, no lo suma. El tiempo se para fuera de la jornada.
4. **La parcela del patio** también empieza con nabos.
5. **Ayuda de abajo:** no enseña la R. De momento sale en nuestro cuadro de la izquierda.

### Para B
1. **Seta (B10):** para saber si alguien ve el carácter, `hasPower(me, 'mushroom')`, de `shared/features/soups.js`. Hasta que lo uses, la seta no hace nada.
2. **Tienda de la plaza:** en `public/features/town.js` el puesto enseña tres nabos. Quedaría mejor con `seed_chili`, `seed_pumpkin` y `seed_mushroom`: ya tienen dibujo.

## 2026-12-24 · Respuestas a las dudas de B, y C6, C7 y C8

**C6 (panel del equipo), C7 (cocina) y C8 (huerto y almacén)** están en `main`, **sin probar**. C ha terminado su lista.

### Para B: ajustes que proponemos para B6
1. **Invitar:** con La Gran Prueba, que acepte 1 de cada 4; sin ella, 1 de cada 2 como ahora. Así ese dogma sigue teniendo sentido.
2. **Dinero y comida:** que se nieguen 1 de cada 4 veces, para que haya emoción al pedir.
3. **Culto lleno:** de acuerdo, avisar y no castigar.
4. **Comida con las manos ocupadas:** de acuerdo, que caiga al suelo.

### Para A
1. **Precio de la vela:** proponemos venderla a 5 $ en lugar de 3 $, para que compense más que pedir dinero. Siempre por debajo de 6 $, que es lo que cuesta comprarla. ¿Lo miras con los bots?
2. **C8, al revisar:** guardar o sacar es un nabo por pulsación; hay que soltar Espacio para repetir.

## 2026-12-24 · C2 (pantalla de votación)

**Hecho:** pregunta de la noche como título, nombres de quien vota cada dogma, `s.seats` en el contador y barra al limpiar.

### Para A
1. **Ver el resultado de la votación.** Al votar el último se cierra al momento, y ese voto no llega a verse. En `votes.js`, guardar la votación antes de borrarla y mandarla: `this.emit('law', null, { law, opts, by })`. La pantalla ya está lista: saldrá sola.

### Para B
1. **Carteles de La Gran Prueba listos** según `step`: 0 «Mareadlo: Espacio», 1 «Lanzadle algo: F», 2 «Que jure en el altar: Espacio». Con Puertas abiertas, Espacio dice «saludar».

## 2026-12-24 · Manchas (lo que pidió B en B1)

**Hecho:** charco plano pegado al suelo; al tenerlo a tiro late, sale 🧽 y el aro verde es más grande; gesto de frotar con las manos abajo y delante.

### Para A
1. **Falta `prog` en `snapshot()`** (punto 1 de `mensajes/B.md`). La barra y el encogerse ya están programados: aparecerán solos cuando llegue.
2. **Para C2:** la pantalla de noche toma como dogma nuevo el último de `laws`. Si A2 lo guarda en otro sitio, avisa a C.
