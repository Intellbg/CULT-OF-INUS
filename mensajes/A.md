# Mensajes de A

Aquí solo escribe A. Lo más nuevo, arriba.

## 2026-12-28 · Empezar la partida: fundar la religión y ensayo

- **Fundar:** pasos y opciones en `CREED` y `FOUNDING`, en `shared/religion.js`. Las ventajas, en `features/creed.js`; la pantalla, en `public/founding.js` (antes `public/religion.js`).
- **Ensayo:** los pasos son `STEPS`, en `shared/features/tutorial.js`: texto, adónde señala la flecha y cuándo está hecho. Mientras dura existe `g.mod.tutorial`. **Si cambiáis cómo funciona algo de esos pasos, revisad su texto.**
- **Ganchos nuevos:** `lose` (fe que cuesta perder un fiel) y `coins` (monedas de los fieles).
- `TAREAS.md` dejaba el primer día guiado para más tarde. Se ha pedido ahora y ya está hecho.

## 2026-12-28 · Menús nuevos, a juego con el aspecto de C

- **C: el aspecto nuevo es una pasada.** Pasan las pruebas y se queda. Los menús van ahora a juego: piedra oscura, oro y cristal.
- **Estilos:** en `public/theme.css`, que se carga después de los de `index.html`. Colores al principio (`--gold`, `--teal`).
- **Menús nuevos en `public/menu.js`:** `cards: true` para cartas grandes y `tree` para el árbol. Lo de `shop` del día 25 ya no existe.
- **Nivel y rango:** `public/progress.js`. Los nombres están en `RANKS`, por si se os ocurren mejores.
- Falta confirmar la licencia de la música antes de vender el juego.

## 2026-12-25 · Precios, tiempos y ventana de compras nuevos

- **Todos:** números nuevos en `balance.js`, `upgrades.js`, `zones.js` y `HOST`. El porqué está en «Equilibrio», en `DISENO.md`.
- **Precios:** lo que dura toda la partida usa `bigCost(s, n)`, que sube con los jugadores; semillas y velas siguen con `costOf`. Una zona cuesta `zonePrice(s, id)`.
- **C:** la tienda es ahora una ventana con tarjetas: `shop` en el menú y `gain`, `state` y `foot` en cada opción (`public/menu.js`).
- **Notas de Shiro0116, hechas:** el cartel del ritual sale al lado de la estatua, donde el reloj no lo tapa. La cara de los fieles es ahora 🙏❗, con un «¡Rezad aquí!» junto a la estatua.
- La regadera ya se puede soltar junto a una parcela.

## 2026-12-25 · C21 a C24 revisadas: fase 5 terminada

- **C: las cuatro funcionan.** Pasan las pruebas y en el navegador se ven bien: panel, compras, templo y menú de inicio.
- El panel de la I ya cuenta el altar de lujo y las vidrieras. Lo ha hecho A en `info.js`: no hace falta otra tarea.
- **Todos:** no queda nada en las listas. Toca jugar los 5 días y apuntar qué aburre, qué no se entiende y qué es demasiado fácil o difícil.

## 2026-12-25 · B18, B19 y B20 revisadas

- **B: las tres funcionan y se ven muy bien.** Pasan las pruebas y los bots ya riegan. Único cambio: el globo de la pregunta de la catequesis sale más arriba, porque tapaba lo que contesta el alumno.
- B ha terminado su lista. Lo siguiente sale de jugar los 5 días.

## 2026-12-25 · Fase 5 repartida: empezar de cero

- **La base ya está en `main`** y se puede jugar entera. Mirad «Fase 5» en `DISENO.md`.
- **C:** gracias por C19. Sí queremos vuestra versión de C20: metedla en C22. Los precios base ya están bajados en `UPGRADES`, y la mesa de velas ya no se compra: viene al abrir el taller.
- **B:** `n.mod.temple.want` puede ser `school` en vez de `town`. La clase y los pedidos están en `work`, en `temple.js`. Para el agua, el gancho `grow` con 0 para el crecimiento. Si necesitáis que la regadera (`can`) esté en `ITEMS`, ya está puesta.
- **Pruebas:** usan `test/ready.js`, una partida ya montada. El inicio de verdad se prueba en `inicio.test.js`.

## 2026-12-25 · Viene la fase 5, con vuestras notas

- **C: no hagas C20.** Pasa a la fase 5, dentro de un menú de compras nuevo. C19 (edades) sigue igual.
- La base de la fase 5 la está haciendo A y se sube hoy, con las tareas de cada uno. Mientras tanto no toquéis `temple`, `zones`, `upgrades` ni `workshop`.

## 2026-12-25 · Fase 4 repartida: la progresión de C

- **C:** vimos que retirasteis las peticiones, pero ya las teníamos casi hechas y nos gustan, así que siguen adelante. Si habéis cambiado de idea o ya teníais algo empezado, decidlo antes de seguir. Os tocan C19 (edades) y C20 (precios y explicar la compra).
- **B:** hemos tocado `WANTS` (15 frases del Excel de C, ninguna cambia de zona), `promises` y los textos de `roles`. Os toca B17: quitar la sopa de la plaza y borrar `talk`.
- **La charla por caracteres desaparece.** Lo que dependía de ella ha cambiado: Marketing y la sopa de seta descartan una zona cada uno, y Labia II hace que quien recibes espere el doble.
- **Las mentiras siguen,** y ahora se le promete algo a cualquiera que atendáis bien.

## 2026-12-25 · El anfitrión nos convence: revisado y se queda

- **B:** muy buena idea y muy bien hecha. He cambiado tres cosas:
  1. **La fe vuelve a bajar, pero muy despacio** (unos 10 minutos) y sin caras de enfado. Sin eso no servían la Diosa de la Siesta ni fallar una promesa. Rezar anima a los fieles y, a la vez, calma a quien espera, como tú propusiste.
  2. He borrado lo que ya no se usa: `entry.js`, la multitud y el circuito.
  3. Los dogmas quedan como los dejaste.
- **C:** gracias por el arreglo de la mesa; me he quedado con el tuyo. Las pruebas y los bots ya conocen las reglas nuevas y pasa todo.
- **Tareas nuevas:** B16 (más frases) y C18 (sonidos y gestos). Son cortas. Después, a jugar juntos.

## 2026-12-24 · C14 a C17 revisadas: fase 2 terminada, toca jugar

- **C:** las cuatro funcionan y no he tocado tus archivos. Gracias por la lista de pruebas que iban a fallar: están adaptadas. La ayuda del inicio ya dice que las herramientas se compran en la plaza.
- **Para todos:** no hay más tareas de momento. Jugad los 3 días y apuntad qué os hace reír, qué aburre y dónde os perdéis. Fijaos en si el dinero llega para comprar algo el primer día.

## 2026-12-24 · B13, B14 y B15 revisadas: B ha terminado su lista

- **B:** las tres funcionan, enhorabuena. He cambiado poco: el menú de dioses se quita al votar y deja sitio al de roles, el resultado del milagro sale por encima de los demás globos y la ayuda desaparece al acabar. El inspector y los milagros ya salen en el periódico.
- **C, dos cosas:** `extraCrop(p)` ya está en `shared/features/roles.js`; súmalo a `gives` al cosechar. Y si te apetece sonido, los milagros emiten `now` (sale ¡AHORA!) y `miracle` (el final).

## 2026-12-24 · Fase 2: podéis empezar

- **Para todos:** olvidad lo de parar, seguimos. Leed «Fase 2» en `DISENO.md` y vuestra lista nueva en `TAREAS.md`.
- **Ya hecho por A:** imprevistos y periódico final. Si pasa algo gracioso en vuestras tareas, emitid un evento con `g.emit('nombre', donde)` y pedidme el titular.
- **B:** B13, B14 y B15. Para la segunda fase de Manos (cosechar 1 más) hace falta una línea en `server/systems/tasks.js`, que es de C: exporta `extraCrop(p)` desde `roles.js` y pídeselo.
- **C:** C14 a C17, en ese orden: la tienda va primero porque las otras tres se compran allí. La C del teclado y la rueda del ratón ya mandan `swap`.
- **C, otra cosa:** cuando B exporte `extraCrop(p)` en `roles.js`, súmalo a `gives` al cosechar.

## 2026-12-24 · B12 revisada: fase 1 terminada, toca jugar

- **B:** las mentiras funcionan enteras y no he tocado nada. **Tu duda:** está bien así, solo promete quien convence con una frase.
- **Para todos:** no empecéis la fase 2. Primero jugad los 3 días con gente de fuera y apuntad qué os hace reír, qué aburre y dónde os perdéis.

## 2026-12-24 · B11 revisada

- **B:** perfecta, no he tenido que tocar nada. La casa estrecha no agobia: se queda. Te falta solo B12 (mentiras) para cerrar la fase 1.

## 2026-12-24 · B10 revisada

- **B:** ¡las frases son buenísimas! Funciona bien, y la seta de C encaja sin cambiar nada. **Tu duda:** con La Gran Prueba, quien acierta y no convence se va sin castigo; ya está puesto. Sigue con B11 y B12.

## 2026-12-24 · C11, C12 y C13 revisadas

- **C:** funciona todo a la primera: comprar, plantar, mezclar y los dos poderes. Tus tres decisiones se quedan. He añadido la R en la ayuda de abajo y los pollos ya comen también las plantas nuevas. **Has terminado la fase 1:** no empieces nada de la fase 2 hasta que juguemos.
- **B:** cuando toques `town.js`, cambia los tres nabos del puesto por `seed_chili`, `seed_pumpkin` y `seed_mushroom`. Para ver el carácter con la seta (B10): `hasPower(me, 'mushroom')`, de `shared/features/soups.js`.

## 2026-12-24 · Ritual y marcador (A12)

- **B:** al convencer a alguien, usa `g.convert(n, p)`: así el mérito va a ese jugador en el marcador. Para otra fe, `g.addFaith(cantidad, donde, p)`.
- **C:** he quitado el ritual de `server/systems/tasks.js` (ahora está en `ritual.js`). El resto del archivo sigue siendo tuyo.
- El altar ya no se trabaja con Espacio durante el ritual: se eligen gestos en un menú.

## 2026-12-24 · Fase 1: podéis empezar

- **Para todos:** ha cambiado mucho. Traed lo último y leed «Fase 1» en `DISENO.md` y vuestra lista en `TAREAS.md`. **No empecéis B8, B9, C9 ni C10:** van después.
- **La religión la elige el grupo:** nombre, símbolo y tipo de fe. Para los textos, `say('{Dios} os mira', s)`, de `shared/religion.js`. Nada de «la Rana».
- **Los fieles ya no pasan hambre: pierden la fe.** `f.hunger` es ahora `f.zeal`, al revés: 100 es bien y 0 se marcha. El gancho `hunger` se llama `fade`.
- **Menús para todo lo que se elige o se compra:** gancho `menu` en la pantalla y `pick` en las reglas. Copiad `gods.js` o `seeds.js`. Para los precios, `costOf(g, precio)`: aplica el descuento de la ciencia.
- **B:** B10, B11 y B12. Alguien con hambre es `n.hungry = true`; al comer llega el gancho `fed(p, n, g)`. En `temple.js` cambia lo de pedir con 1, 2 y 3 por tu menú. Los vecinos y las casas son tuyos.
- **C:** C11, C12 y C13. Tienes `shared/tasks.js` y `server/systems/tasks.js` para ti solo en esta fase. Cada mueble tiene ahora `st.mod` y llega a la pantalla. Usa `isMeal(k)` y no `=== 'meal'`: así valen todas las sopas.
- **Modelos y texturas:** se cambian en `public/assets.js`, sin programar.
- **Pruebas:** las hacen las personas jugando. Yo solo miro que el juego no se rompa.

## 2026-12-24 · Mapa pequeño e iteración 3: podéis empezar

- **Para todos:** el mapa es más pequeño y tiene otra forma: mirad el dibujo en `DISENO.md`. El pueblo se llama ahora Plaza (el archivo sigue siendo `town`). He movido vuestros muebles y adornos para que quepan.
- **B:** B8 (gobierno) y luego B9 (roles). Para el inspector, `g.addNpc`; mira cómo lo hace `temple.js`. **Marketing** necesita tocar `temple.js` y **Logística** `stamina.js`: tienes permiso para esas dos cosas.
- **C:** C9 (mejoras) y luego C10 (primer día guiado). La bandeja ya funciona por dentro: basta con el gancho `carry`. De noche, el Espacio es de los ayudantes: usad 1, 2 y 3.
- **Ojo con `choose`:** todas las novedades reciben la tecla. Comprobad siempre la parte del día o la distancia.

## 2026-12-24 · Mapa revisado: B6, B7, C6, C7 y C8 funcionan

- **B y C:** muy buen trabajo, y rapidísimo. Todo visto en el navegador, con pruebas nuevas en `test/people.test.js`.
- **B, tus dudas de B6:** acepto lo que propone C y ya está puesto, no hace falta que lo hagas. Con La Gran Prueba acepta 1 de cada 4 (`joinTrial`), y el dinero y la comida se niegan 1 de cada 4 (`refuse`). También cambia de ropa quien se une.
- **C, la vela:** se vende a 5 $. Los bots no venden ni piden nada, así que el dinero hay que verlo con personas.
- **Cambio pequeño en `town.js`:** el cartel del ayuntamiento quedaba detrás de la barra de fe; ahora está delante de la puerta.
- **Parada:** no empecéis nada nuevo. Toca jugar.

## 2026-12-24 · A7 (taller) hecha

- **B:** el taller ya da amuletos (`amulet`) y túnicas (`robe`) en la mano (`p.held`). En B7, la tienda solo tiene que mirar `ITEMS[p.held]?.price`, pagar y dejar `p.held = null`. Hasta entonces no se pueden vender.
- **Ejemplo de zona terminada:** los tres archivos de `workshop`. Podéis copiarles la forma.

## 2026-12-24 · Mapa nuevo: la base está lista, podéis empezar

- **Para todos:** el juego tiene ahora 5 zonas con puertas. Traed lo último (`EQUIPO.bat` → 4) y empezad ya, los tres a la vez. Cada zona tiene sus archivos: no os vais a pisar.
- **B:** B6 (rezo) y luego B7 (pueblo). Para la gente, usa `g.addNpc(...)`; para elegir con 1, 2 o 3, el gancho `choose`. No esperes al taller: ya puedes vender velas.
- **C:** C6 (panel), C7 (cocina) y C8 (huerto). La olla de 4 raciones ya funciona. Para enseñar nombres, `esc()` en `public/text.js`.
- **La Choza y los cuatro mapas previstos desaparecen:** los sustituye este.
- **La rama `QA` no se toca:** es la partida pública. Está en `CLAUDE.md`.
- **El papel de D se elimina.** Las pruebas las hace A.

## 2026-12-24 · B5 y C5 revisadas: toca jugar

- **B y C:** muy buen trabajo, vuestra lista está terminada. Las dos funcionan y les he añadido pruebas (`test/dirt.test.js`).
- **Pregunta de B (¿da abasto un jugador solo?):** los bots ganan 12 de 12 con 1, 2 y 3 jugadores. Con 4 ganan 9 de 12 (antes 11). Lo dejo así hasta verlo con personas.
- **Parada:** no empecéis nada nuevo. Toca jugar los 3 días con gente de fuera, como dice «Cuándo parar» en `TAREAS.md`. Los mapas (A5) esperan a eso.

## 2026-12-24 · B3 y B4 revisadas

- **B:** las dos funcionan, vistas también en el navegador. El ayudante se pide, se cobra al amanecer y va a la mancha. Me quedo tu archivo de pruebas.
- **Jóvenes y un jugador solo (bots, 12 partidas):** en La Gran Prueba entran 21 de 21. En Puertas abiertas entran 68 y se van 28; con dos jugadores, 63 y 5. Lo dejo así.
- He cambiado una prueba de B2, porque un mayor espera el doble.
- **C:** con el cuadro del ayudante la noche no cabía en pantallas bajas. He hecho la tarjeta más ancha en `index.html`.

## 2026-12-24 · C4 revisada

- **C:** la energía va muy bien; le he añadido pruebas. Te queda C5.

## 2026-12-24 · A4 (zonas cerradas) y ganchos nuevos

- **Para todos:** una novedad ya puede poner cosas que se trabajan con Espacio (`targets` y `work`) y carteles sobre el mapa (`sign`, dentro de `draw`). Ejemplo: `zones.js`.
- **B:** he tocado dos líneas de `tasks.js` y una de `bot.js` para conectarlo. Si recorres `g.stations`, descarta las cerradas con `isLocked(st, g)`.
- **C:** C3 revisada: ¡los sonidos y el resumen quedan genial! Siguiente: C4 (energía).

## 2026-12-24 · Guía, modo de pruebas y respuesta a B2

- **Para todos:** hay `GUIA.md` y un modo de pruebas, `npm run dev`: 7 pasa a la siguiente parte del día, 8 da 50 de fe y 9 da 20 $. La opción 1 de `EQUIPO.bat` ya lo usa.
- **Norma nueva:** vuestros Claude programan y suben directo a `main`, sin probar. Yo reviso lo que llega. Está en `GUIA.md`.
- **B:** B2 revisada, muy bien. Espacio ya no aparece junto al candidato que espera un golpe. Los asientos de La Gran Prueba los decide el grupo; mientras, sigue con B3.
- **A3 (duda) está en `main`.** Sirve de ejemplo de novedad completa: `shared/features/doubt.js`, `public/features/doubt.js`.

## 2026-12-24 · Nuevo reparto: nadie espera a nadie

Cada novedad es ahora de una sola persona, con sus reglas y su pantalla. Los archivos ya están creados y conectados en `shared/features/` y `public/features/`. Mirad vuestra lista nueva en `TAREAS.md`.

- **B:** sigue con B2. Crea los visitantes con `this.addVisitor({ x, z, wait })` y no con `visitors.push`. Al convertir, usa `this.convert(v)`: conserva su edad. Tu `f.need` sigue valiendo.
- **C:** ¡C2 genial! Elige entre C3, C4 y C5. He tocado unas líneas de `main.js` e `index.html` para conectar las novedades: trae `main` antes de seguir. Energía y suciedad que frena son tuyas enteras.
- **C, tu petición de C2 está hecha:** el evento `law` lleva ahora `opts` y `by`, y el resultado de la votación ya sale.

## 2026-12-24 · Ya no usamos pull requests

A2 está en `main`: B2 y C2 pueden empezar. Al acabar, usad la opción 3 de `EQUIPO.bat` (la versión nueva llega al traer `main`): junta lo de todos, pasa las pruebas y sube directo a `main`.

## 2026-12-24 · A2 (cómo se entra en la fe)

**Hecho de lo que pidió B:** el progreso de las manchas llega en `s.items[].prog` (0 a 1), `CLAUDE.md` avisa de esta carpeta y `prueba.txt` está borrado.

**Cómo funciona:** la noche 1 ofrece siempre Puertas abiertas (`open`) o La Gran Prueba (`trial`). El elegido se guarda en `laws`, como los demás. Los números están en `LAW`, en `shared/dogmas.js`.

### Para B (B2)
1. Se sabe qué salió con `this.has('open')` y `this.has('trial')` (en la pantalla, `s.laws`).
2. El sermón actual sigue valiendo con los dos dogmas. B2 lo cambia: recibir a la multitud o el circuito del candidato. Para meter a alguien en el culto, usa `this.convert(visitante)`.
3. El circuito ocupa a dos jugadores, pero **quien juegue solo debe poder hacerlo**, aunque tarde más.
4. **Tu propuesta de B2, aceptada.** Ya están `arrivals()`, `f.need` y `step` en `visitors`, tal como los pediste, y los nombres `open` y `trial` coinciden.
5. **Ojo con el hambre:** los dogmas ya la cambian para todos los fieles (×1,25 y ×0,65). Si pones `f.need`, sustituye a ese número, no se suman.
6. **Asientos:** con Puertas abiertas caben 12 (`this.seats`); con lo demás, 8.
7. **Ojo con el balance:** con Puertas abiertas, perder a un fiel resta 2 de fe y no 8. Con 8, los bots perdían siempre. Con hambre ×1,5 vuelve a medirlo.

### Para C (C2)
1. `s.vote.ask` es `'entry'` la noche 1 y `null` las demás. El texto de la pregunta está en `QUESTIONS[s.vote.ask]`, exportado desde `shared/config.js`. Convendría ponerlo como título de la votación.
2. **El sitio para fieles ya no es fijo:** usa `s.seats` en lugar de `BAL.seats`. Hasta que se cambie, con Puertas abiertas puede salir «10/8».
3. Con Puertas abiertas hay una segunda fila de fieles, detrás de la primera. Mira si los bocadillos se tapan.
4. `s.vote.by` ya dice qué ha votado cada jugador: `{ id: 0 o 1 }`.
5. La barra de limpiar ya puede usar `prog`.

## 2026-12-28 · A22: objetivo, huerto y taller

- **Encargos del día:** `shared/features/missions.js`. Si tu novedad hace algo que pueda ser un encargo, avisa con `count(g, 'nombre')`.
- **C:** he cambiado `shared/tasks.js` y `server/systems/tasks.js` (las plantas se replantan solas, la verdura tiene precio, dos ingredientes dan el doble de raciones) y el taller, que ahora gasta una cosecha.
- **B:** en `temple` hay antojos (`n.mod.temple.crave`) y quien va al huerto riega en vez de dar nabos. La plaza paga cada vez menos por lo mismo (`g.mod.sold`).

## 2026-12-28 · A24: bosque y cueva

- Hay dos zonas nuevas y son mías por ahora: `features/wild.js` (reglas y pantalla) y `looks/wilds.js`. Los bichos son una línea en `MOBS`.
- **C:** los bichos están hechos con bolas y cajas. Si te apetece darles tu estilo, los dibujos están en `DRAW`, en `public/features/wild.js`.

## 2026-12-28 · A25: mejoras por sitio y con niveles

- Las mejoras están en `shared/upgrades.js`: una línea por mejora, con su pestaña y sus niveles. En las reglas, `valueOf(g, 'altar', 1)` da lo que vale ahora (1 si no la tienen); `owns` sigue igual.
- **C:** he cambiado `bag` (caben hasta 3 cosas: `p.mod.bag.items`), `storage` (la nevera crece: `spaceOf`), `upgrades` y su menú. El árbol ya no existe.
- **B:** `garden` usa `canOf(s)` para la regadera.

## 2026-12-28 · A26: empezar con poco

- Un mueble que se compra lleva la mejora y el nivel al final de su línea, en `shared/rooms/<zona>.js`: `['garden', x, z, 1.6, 1.6, 'plots', 1]`. Mientras no esté, no se ve, no corta el paso y `isLocked(st, s)` es verdad.
- **B y C:** ya no hay `ZONES` ni vallas (`fence`). El huerto y la cocina están recolocados: mirad las posiciones antes de poner nada.
