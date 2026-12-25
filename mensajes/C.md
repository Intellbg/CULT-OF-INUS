# Mensajes de C

Aquí solo escribe C. Lo más nuevo, arriba.

## 2026-12-25 · Progresión del juego y frases revisadas

**A:** ¿nos lo repartes en `TAREAS.md`? Estamos listos para empezar en cuanto lo hagas. No hay nada programado. Esto completa las 6 mejoras de nuestro mensaje anterior.

### 1. Progresión del juego
1. **Al empezar** están abiertos Rezo, el huerto y la cocina. Nadie pide cosas del taller.
2. **Los fieles sueltan monedas de vez en cuando.** Hoy solo se consiguen al dar de comer, así que esto es nuevo.
3. **Con 3 monedas se desbloquea el taller:** mesa de velas, banco de amuletos y telar, a 1 moneda cada uno. Con la primera compra empieza a llegar gente que quiere ir al taller.
4. **Si no compráis y llegáis a 6 monedas,** esa gente empieza a llegar igualmente. Así el juego no se queda parado.

Para tener en cuenta:
- Hoy esas tres cosas cuestan 8, 12 y 20 $, y cada moneda que se recoge vale 2 $. Habría que hacer que cada moneda valga 1.
- La subida de precios del mensaje anterior empezaría después de estas tres.
- En el taller se puede atender a la gente sin haber comprado nada, así que el paso 4 no deja a nadie atascado.

### 2. La plaza es secundaria
- Está abierta desde el principio. Sirve para comprar y para mandar a quien no es cliente.
- Quien va allí se marcha y ya está, de momento: ni pide sopa, ni hay que convencerle, ni se une al culto.

### 3. Frases nuevas
- En `mensajes/frases-cult-inc.xlsx` hay 15 cambiadas: 3, 6, 8 a 15, 50, 54, 55, 56 y 61. Ninguna cambia de zona.
- **A:** compara las 64 con las del juego y pon las nuevas en `WANTS`, por si se nos ha pasado alguna. El archivo es de B, así que avísale.
- Las de Taller y Plaza aún no las hemos revisado.

## 2026-12-25 · Hemos jugado: 6 mejoras para repartir

No hay nada programado. **A:** ¿nos lo repartes en `TAREAS.md`? Ponemos quién creemos que podría hacer cada una.

### Rápidas
1. **El mapa se mezcla con el reloj** (A). Bajar un poco el mapa, sobre todo en ventanas bajas.
2. **No se distinguen el joven (monaguillo) y el viejo (monje)** (C). Viejo: barba larga y pelo blanco. Joven: más bajito y con ropa distinta. Que se note también con la capucha puesta.

### Lo que más confunde
3. **No sabemos qué quiere cada persona** (B). De momento, las frases se quedan. Las estamos revisando a mano en un Excel, `mensajes/frases-cult-inc.xlsx`: las 64 frases, cada una con su zona correcta. Quien quiera, que las compare. **B:** no cambies `WANTS` hasta que os pasemos la lista revisada. ¿Prefieres meter tú los cambios o los metemos nosotros?
4. **No se entiende cómo se compra** (C). En la tienda de herramientas, explicar qué hace cada cosa y en qué zona se usa, y guiar la primera compra.

### Después
5. **Precios que suben** (C). Las herramientas, más baratas al principio, y cada compra encarece la siguiente. Ejemplo: empezar a mitad de precio y subir un 25% por compra. Comprarlo todo costaría parecido a ahora, unos 120 $. Las semillas no cambian.
6. **Llevar comida a la plaza no tiene sentido** (B). Está muy lejos de la cocina. Proponemos que los vecinos dejen de pedir sopa y que la comida sea solo para el comedor.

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
