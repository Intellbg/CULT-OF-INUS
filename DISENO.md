# CULT INC. — diseño

> Una religión falsa llevada entre amigos: votáis en qué creer, sufrís las consecuencias y un gobierno laico reacciona a vuestro poder.

El centro del juego es **la fe**. Los fieles la pierden solos y hay que cuidarla. Cocinar sirve para acercarse a la gente con hambre y para daros poderes.
Todos los números son provisionales hasta probarlos con personas.

**Estado:** ✅ hecho · 🔨 en TAREAS.md · 💤 después. No se programa nada 💤.

## El día
| Parte | Tiempo | Qué pasa | Estado |
|---|---|---|---|
| 🌅 Amanecer | 45 s | Noticias y reparto de tareas | ✅ vacío |
| ☀️ Jornada | 4 min | Tareas, captar fieles, imprevistos | ✅ |
| 🌇 Ritual | 35 s | Gestos absurdos todos a la vez: las velas del día se vuelven fe | ✅ |
| 🌙 Noche | 90 s | Resultados, compras y votación | ✅ solo votación |

Amanecer y noche acaban antes si todos pulsan Enter. Los fieles solo pierden la fe en la jornada.

## Campaña
La primera versión dura **3 días** ✅. Objetivo: que al terminar el día 3 la gente pida el 4.
La completa tendrá 10 días 💤.

- Se conserva cada noche: fieles, dinero, fe, dogmas, mejoras y duda.
- Cada día pide una meta de fe acumulada ✅. No llegar sube la **duda** ✅.
- Se pierde sin fieles ✅ o con la duda al 100% ✅.
- Regla: cada día añade un problema y las mejoras quitan uno viejo.

## Dogmas
Se votan de noche y son permanentes. Cada uno cambia **lo que se hace con las manos**, no solo los números.
Las 5 leyes del prototipo son ahora dogmas menores: salen al azar las demás noches.

**Noche 1: ¿cómo se entra en la fe?** ✅
| Dogma | Ventaja | Castigo |
|---|---|---|
| Puertas abiertas | Llega el doble de gente, caben 18 fieles en vez de 12 y perder a uno resta 2 de fe en vez de 8 | La gente espera un 40% menos |
| La Gran Prueba | Cada persona que se une da 8 de fe más | Llega la mitad de gente |

**Noche 4: ¿qué pasa al morir?** 💤 Vuelven como pollos · Fiesta eterna · Siguen trabajando.

**Duda** ✅: de 0 a 100. Cada noche sin llegar a la meta sube entre 25 y 65, según lo que falte; si se cumple, baja 20. Más adelante, también al incumplir un dogma 💤.

## Tareas y automatización
Las manuales son un incordio **divertido**. Con dinero y fieles se automatizan, y los fieles las hacen con fallos graciosos.
Primera tarea manual: limpiar la iglesia 🔨. Primera automatización: un fiel que limpia, mal 🔨.

## Novedades 🔨
Números para empezar; se ajustan jugando.

**Energía.** Correr la gasta (llena dura 5 s) y andar o parar la recupera (de 0 a 100 en 6 s). Al agotarse no se puede correr hasta llegar al 30%.

**Suciedad que frena.** Pisar una mancha frena a la mitad. Con la iglesia muy sucia (6 manchas o más), todos van un 15% más lentos.

**Edad de los fieles.** Dicta cómo se portan y cuánto esperan. Se conserva al pasar de visitante a fiel.
| Edad | Espera | Pérdida de fe | Fe pasiva |
|---|---|---|---|
| 🧒 Joven (18-30) | Poca: se va un 40% antes | ×1,25 | ×1 |
| 🧑 Adulto (31-60) | Normal | ×1 | ×1 |
| 🧓 Mayor (61-90) | Mucha: aguanta el doble | ×0,75 | ×1,25 |

**Veteranía.** Cuantos más días en el culto, más racionales: menos fervor, pero más útiles.
| Etapa | Fe pasiva | Pérdida de fe | Como ayudante |
|---|---|---|---|
| Fervoroso (día en que entra) | ×1,5 | ×1,2 | Falla mucho |
| Fiel (1 día) | ×1 | ×1 | Falla a veces |
| Racional (2 días o más) | ×0,5 | ×0,8 | No falla, pero hace preguntas incómodas |

Así, un culto de veteranos funciona solo pero casi no da fe: siempre hacen falta conversos nuevos.

**Empezar con poco** (A26) ✅. El huerto empieza con 2 parcelas y la cocina con un puesto: una tabla, una olla y dos mesas. Crecen con las mejoras «Más parcelas» (hasta 6) y «Cocina más grande» (hasta 3 tablas y 3 ollas): siempre hay tantas tablas como ollas. El siguiente hueco se ve marcado en el suelo con su precio; se paga poniéndose encima y manteniendo Espacio, o con el menú. Sustituye a las zonas valladas (el patio y la cocina vieja).

## El mapa ✅
Tres salas pequeñas, el rezo en medio y la plaza abajo, que lo une todo. Se pasa por las puertas, y **la cámara enseña solo la zona de tu jugador**.

```
🍳 Cocina ── 🙏 Rezo ── 🔨 Taller
    │            │            │
🌱 Huerto ── 🏪 Plaza ────────┘
```

| Zona | Qué hay | Estado |
|---|---|---|
| 🌱 Huerto | 2 parcelas para empezar, hasta 6 | ✅ |
| | Almacén: guarda hasta 12 nabos entre todos; se mete y se saca con Espacio, y se conserva de un día a otro | ✅ |
| 🍳 Cocina | Basura, una tabla con su olla para empezar (hasta 3) y mesas. Cada olla da 4 raciones (`potServings` en `shared/balance.js`) | ✅ |
| | Aspecto propio y avisos claros | ✅ |
| 🙏 Rezo | Estatua en el centro, fieles sentados y ritual | ✅ |
| | Gente que entra a rezar y a la que se le pide algo | ✅ |
| 🏪 Plaza | Tienda de velas | ✅ |
| | Tiendas para vender y comprar, vecinos y ayuntamiento | ✅ |
| 🔨 Taller | Cera y fábrica de velas | ✅ |
| | Amuletos y túnicas para vender | ✅ |

**Plaza** (B7). Se vende con Espacio llevando el objeto a la tienda; paga el `price` de `ITEMS` (`shared/tasks.js`): vela 5 $, amuleto 6 $, túnica 12 $. Otra tienda vende con un menú (de momento, nabos a 3 $). Unos 5 vecinos pasean. El ayuntamiento lo usa el gobierno (B8).

**Taller** ✅. Se fabrica con Espacio y las manos vacías; lo hecho va a la mano. Amuleto: 3 s. Túnica: 6 s, o 3 s entre dos. Lo empezado no se pierde.

## La religión del grupo ✅
Se elige en la sala, antes de empezar. Siempre inventada.
- **Nombre:** lo escribe cualquiera o sale al azar con 🎲. Aparece en todo el juego.
- **Símbolo:** la estatua del templo. 🐸 rana, 🥔 patata, 🧦 calcetín, 🐔 gallina, 🌙 luna, 🤖 robot. Para añadir uno: `SYMBOLS` en `shared/religion.js` y su modelo en `public/models.js`.
- **Tipo de fe**, por votación: ☝️ un solo dios (rituales +30%), 🎭 muchos dioses (cada amanecer se elige la ayuda de uno distinto), 🔬 ciencia (todo cuesta un 30% menos).

En los textos, usa `say('{Dios} os mira', s)`. **Nunca escribas «la Rana».**

## La fe de los fieles ✅
Cada fiel tiene su fe (`f.zeal`, de 100 a 0). Baja sola **muy despacio**: unos 10 minutos de jornada en vaciarse. A 0 se marcha y resta fe al culto. Los fieles rezan tranquilos, sin caras de enfado; solo por debajo de 25 sale un 😕. **Rezar junto a la estatua** sube 4 puntos por segundo a todos y, a la vez, devuelve paciencia a la gente que espera.

## Controles ✅
Clic izquierdo: lo que toque (coger, dejar o trabajar manteniendo). Clic derecho: lanzar. El teclado de siempre sigue valiendo. Menús: con el ratón o con 1 a 9, y Esc para cerrar.

## Fase 1: el corazón ✅
Números para empezar; se ajustan jugando.

**Ritual con marcador** (A12) ✅. Con velas en la estatua y todos cerca, empieza solo. Tres rondas de 6 s con un menú de gestos: el que pide la estatua, cualquiera **menos** ese, y todos **el mismo** sin que se diga cuál. Según los aciertos, las velas dan entre el 50% y el 125% de su fe. Por la noche y al final sale cuánta fe ha dado cada uno.

**Mentiras que recordar** (B12). A cualquiera que se atienda bien, antes de que se una, se le **promete** algo en un menú de 3 («el cielo tiene wifi», «nunca más será lunes», «tendrás un pollo propio»...). Lo que se elige se anuncia a todo el grupo **una sola vez**, unos segundos.
- Al día siguiente, a media jornada, uno de esos fieles se levanta con ❓ y pregunta qué se le prometió. Puede contestarle **cualquiera** del grupo, en un menú de 3. Dos preguntas al día como mucho.
- Acertar: su fe sube a 100 y +4 de fe al culto. Fallar: su fe baja a 20 y la duda sube 5 (`g.mod.doubt.now`). Si nadie va en 40 s, cuenta como fallo.
- La promesa se guarda en `f.mod.promises`, pero la pantalla **no** la enseña: el juego es acordarse.

**Tienda de semillas** (C11), **plantar** (C12) y **sopas** (C13).
| Planta | Semilla | Crece en | Poder al comer su sopa, 1 minuto |
|---|---|---|---|
| 🥕 Nabo | 1 $ | 8 s | 💪 Te cansas la mitad |
| 🌶️ Guindilla | 2 $ | 14 s | 🏃 Corres un 25% más |
| 🎃 Calabaza | 3 $ | 20 s | 🔨 Trabajas un 50% más rápido |
| 🍄 Seta | 3 $ | 16 s | 👁️ Al recibir a alguien, descartas una zona |

- **Para no quedarse atascado:** el nabo se vuelve a plantar solo al cosecharlo; los demás, no. Al empezar, las parcelas abiertas tienen nabos.
- Plantar: semilla en la mano, clic en una parcela vacía. Se ve crecer en 3 tamaños y brilla al estar lista. Cosechar da 2; los nabos, 1. El tipo se guarda en `st.mod`; pon también `st.mod.time` (lo que tarda en crecer) y el dibujo crecerá solo.
- Todo se pica en la tabla antes de la olla, como ahora.
- **La olla admite 1 o 2 ingredientes.** Empieza a cocinar con el primero; el segundo se puede añadir mientras cuece. Dos distintos: los dos poderes. Dos iguales: ese poder dura el doble. Cada sopa, un color. Son 4 raciones.
- **Comerla:** con el plato en la mano y nadie con hambre delante, tecla **R** (gancho `eat`). El poder sale en tu cuadro, con el tiempo que queda (`p.mod.soups`).
- Dársela a alguien con hambre funciona igual con cualquier sopa. Cada sopa, en `ITEMS` con `soup: true`.

## Fase 2: el progreso ✅
Números para empezar; se ajustan jugando. Al ritual ya no le faltan velas: si no hay ninguna, aparece una medio gastada.

**Imprevistos** (A14) ✅. Uno al azar cada día, sin repetir. Se anuncia sobre la estatua al amanecer y se recuerda a la izquierda.
| Imprevisto | Qué cambia ese día |
|---|---|
| 🐛 Plaga de orugas | El huerto crece a la mitad |
| 🎪 Día de mercado | En la plaza pagan el doble |
| 🚌 Excursión | A media jornada llegan 4 turistas a rezar |
| 🔥 Ola de calor | La comida se quema el doble de rápido |
| 🌧️ Goteras | Salen manchas el doble de rápido |

**Periódico final** (A15) ✅. Al ganar o perder sale una portada con el nombre de la religión, 3 titulares de lo que ha pasado y un premio absurdo por jugador, sin repetir. Titulares y premios, en `shared/features/news.js`.

**Roles y habilidades** (B13, `roles`). Dos menús.
- **Rol, cada amanecer:** se pueden repetir. Vale para ese día y sale junto al nombre en tu cuadro.

| Rol | Ventaja ese día |
|---|---|
| 👑 Líder | Reza el doble de fuerte |
| 📦 Logística | Corre un 15% más |
| 📣 Marketing | Al recibir a alguien, descarta una zona que no es |
| 🧹 Conserje | Limpia las manchas el triple de rápido |

- **Habilidad, para toda la partida:** una el primer amanecer, después del rol, y otra cada noche tras votar. Cada rama tiene dos niveles; el segundo exige el primero. El menú enseña solo el siguiente nivel de cada rama.

| Rama | Nivel 1 | Nivel 2 |
|---|---|---|
| 🗣️ Labia | Atiende el doble de rápido en el huerto y el taller | A quien recibe le dura el doble la paciencia en su zona |
| 🦵 Piernas | Te cansas la mitad | Andas y corres un 15% más |
| 🧑‍🍳 Manos | Trabajas un 30% más rápido | Cosechas 1 más de cada parcela |
| 🙏 Fervor | Rezas un 50% más fuerte | Cada persona que convences da 3 de fe más |

**Gobierno** (B14, `government`). Reacciona al número de fieles, sin violencia ni política real. Sus avisos salen en un cartel sobre el ayuntamiento y a la izquierda.
| Fieles | Qué hace |
|---|---|
| 0 a 4 | Os ignora |
| 5 a 7 | Una vez al día, a los 60 s de jornada, manda un inspector al templo, que espera 40 s. A su lado, un menú: pagar la multa (10 $), enseñarle la iglesia (la perdona si hay 2 manchas o menos; si no, 15 $) o darle una sopa, si llevas una en la mano (se va encantado). Si nadie le atiende: -10 $ y -5 de fe |
| 8 o más | Además, una vez al día ofrece un trato en la puerta del ayuntamiento: +25 $ a cambio de que ese día la fe pasiva sea la mitad. Se puede ignorar |

El dinero nunca baja de 0.

**Milagros falsos** (B15, `miracles`). Una vez al día y en la jornada, todos juntos. Es el momento gracioso: tiene que notarse cuando sale mal.
1. Detrás de la estatua hay una 📦 caja de trucos. Con Espacio empieza el milagro, si hay al menos 2 personas rezando o 4 fieles.
2. Aparecen puestos alrededor de la estatua: 🪢 cuerda, 💨 humo y 🎺 voz. Tantos como jugadores, 3 como mucho. Cada uno se pone en uno; hay 10 s.
3. Tres rondas. En cada una, tras un rato al azar de 1 a 4 s, sale **¡AHORA!** y cada puesto debe pulsar Espacio antes de 1,2 s. Pulsar antes de tiempo es fallar: se ve el truco (🙈 y un comentario del público).
4. Al acabar, según los aciertos: 🌟 casi todo (80% o más) = la fe de todos los fieles a 100, +12 de fe y quien esté rezando se une si hay sitio. 😅 La mitad o más = +5 de fe. 🤡 Menos = -5 de fe y la duda sube 5.

El azar y el resultado, solo en las reglas (el servidor). El tiempo se mide allí al llegar la pulsación.

**Tienda de herramientas** (C14, `upgrades`). Un puesto en la esquina izquierda de la plaza (`TOOLS`, su hueco ya está puesto). Un menú, con el dinero del grupo; lo comprado desaparece de la lista y vale para toda la partida.
| Cosa | Precio | Efecto |
|---|---|---|
| 🕯️ Mesa de velas | 8 $ | Abre la cera y la fábrica del taller (C17) |
| 📿 Banco de amuletos | 12 $ | Abre ese banco (C17) |
| 👘 Telar | 20 $ | Abre el banco de túnicas (C17) |
| 🎒 Mochilas | 15 $ | Todos llevan una segunda cosa (C15) |
| 🧊 Nevera | 15 $ | En la cocina (C16) |
| 🫕 Olla grande | 20 $ | 6 raciones por olla en vez de 4 (gancho `servings`) |
| 🧯 Olla segura | 12 $ | Tardan el doble en quemarse |
| 🍽️ Bandeja | 20 $ | Cada uno lleva 2 platos de una vez |

Lo comprado se guarda en `g.mod.upgrades.has` y se consulta con `owns(s, id)`, que exporta `shared/features/upgrades.js`.

**Mochila** (C15, `bag`). Con ella, **C** o la rueda del ratón cambian lo de la mano por lo de la mochila (gancho `swap`). Lo guardado sale en tu cuadro. Se vacía cada amanecer. Los platos de la bandeja no se pueden guardar: solo si llevas uno.

**Nevera y cajas** (C16, `storage`). Un mismo menú para las dos: con algo en la mano, clic para guardarlo; con las manos vacías, el menú enseña qué hay y cuánto, y eliges qué sacar.
- 🧊 Nevera, en la cocina, donde estaba la caja de nabos: 8 cosas, solo picados, huevos y sopas.
- 📦 Caja, en el huerto: sustituye al almacén de nabos. 12 cosas, cosechas y semillas. Está desde el principio.

**El taller se compra** (C17, `workshop`). Empieza vacío, con carteles «🔒 Se compra en la plaza». Cada mueble aparece al comprarlo. Para la cera y la fábrica: ponles el nombre de una zona nueva en `rooms/workshop.js` y añádela a `ZONES` con `bought: true` (sin valla ni cartel); al comprarla, `g.mod.zones.open.<id> = true`.

## Fase 3: el anfitrión ✅
**Idea de B, ya jugable** ✅. Es el centro de la jornada. Reglas y números en `shared/features/temple.js`.
1. Llega gente a la entrada de Rezo con un 💬 y espera 60 s. Tres como mucho.
2. Cualquiera se acerca, lee su frase y elige a qué zona mandarla. **Nunca dice claro lo que quiere.** El día 1 salen frases fáciles; después, más liosas.
3. Va andando sola y espera allí 70 s a que alguien la atienda:

| Zona | Qué quiere | Cómo se atiende |
|---|---|---|
| 🍳 Cocina | Comer | Una sopa en la mesa grande del comedor |
| 🏪 Plaza | No es cliente | No hace falta: se despide, entra en una casa y no se une |
| 🌱 Huerto | Sentirse útil | Espacio a su lado; arranca un par de nabos |
| 🔨 Taller | Un recuerdo | Espacio a su lado; deja 2 $ |

4. Contenta, vuelve a Rezo y se une. Con el culto lleno, deja dinero.
- **Mandarla mal no castiga:** protesta, vuelve a la entrada y solo se pierde tiempo.
- **Noche en tres pasos** ✅: resultado, dogma y preparar mañana. Sin barra.
- **Menos iconos** ✅: de cada fiel solo se cuenta algo si lo tienes al lado. Avisos a la derecha, tres como mucho.
- **Edad** ✅: se ve en el modelo.

**Más frases** (B16) ✅ y **sonidos y gestos** (C18) ✅.

## Fase 4: la progresión ✅
Ideas de C tras jugar. El principio es sencillo y las cosas se van abriendo.

**Dinero** (A17) ✅. A los fieles se les cae una moneda de vez en cuando: una cada 30 s con 3 fieles, y más a menudo cuantos más haya. Cada moneda vale 1 $.

**El taller llega después** (A17) ✅. Al empezar nadie pide cosas del taller. Esa gente empieza a venir al comprar la mesa de velas, el banco de amuletos o el telar, o al juntar 6 $.

**La plaza es secundaria** (A17, B17). Sirve para comprar y para mandar a quien no es cliente. Los vecinos solo pasean: no piden sopa. La comida es para el comedor.

**Edades que se distinguen** (C19) ✅. Viejo: barba larga y pelo blanco. Joven: más bajito y con ropa distinta. Que se note también con la capucha puesta.

## Fase 5: empezar de cero ✅
Sale de vuestras notas tras jugar. Si algo de arriba dice otra cosa, vale lo de aquí.

**De cero** (A18) ✅. Sin fieles, con el templo sucio y los pollos en el huerto. Quedarse sin fieles ya no acaba la partida. Dura **5 días**, cada uno con la jornada más corta, más gente y frases más difíciles (`dayTimes` y `dayGoals` en `balance.js`; `HOST.rush` y `HOST.hard` en `temple.js`).

**Todo está roto** (A18, B20) ✅. Tabla, ollas y parcelas no funcionan hasta arreglarlas con Espacio (`repair`). Solo pasa una vez por partida. B20 hace que se note a simple vista.

**Taller con llave** (A18) ✅. Una puerta que se abre por 5 $ desde Rezo o la plaza. Incluye la mesa de velas; amuletos y telar se compran aparte (`DOORS`, en `zones.js`).

**Pedidos** (A18) ✅. Quien va al taller pide una vela, un amuleto o una túnica (solo lo que se puede fabricar). Se lo llevas en la mano y paga un 75% más que en la plaza; cuanto más vale, más fe da.

**Catequesis** (A18, B19) ✅. Los que dudan ya no van a la plaza, sino a una esquina de Rezo. Caben 3, y quien da la clase convence a la vez a todos los que estén sentados. B19 le da gracia: pizarra con dibujos del dios del grupo y preguntas absurdas.

**Regar** (B18) ✅. Nada crece sin agua. Un pozo en el huerto; se llena la regadera con Espacio, se lleva en la mano (`can`) y se riega la parcela con Espacio. Cada riego dura una cosecha, y una regadera da para 3 parcelas. Se tiene que ver cuál está seca.

**Panel de información** (C21) ✅. Abajo a la izquierda, encima de la frase de ayuda: la persona o el fiel que tienes más cerca. Nombre, edad, qué quiere, cuánta paciencia o fe le queda y **qué hacer**. Una tecla lo abre para leer más. En Rezo tiene que contestar a lo que nadie entiende: cuánto hay que rezar, si ayuda que sean varios y por qué se enfada la gente.

**Menú de compras** (C22) ✅. Una tecla lo abre desde cualquier sitio, con pestañas por zona: Rezo, Cocina, Huerto, Taller y Para todos. Cada cosa dice qué hace y cuánto cuesta. **Mirar, donde sea; comprar, solo en la plaza.** Precios que suben un 20% con cada compra, menos amuletos y telar. Un aviso cuando ya llega para la primera compra.

**Rezo crece** (C23) ✅. Empieza con 6 sitios. Se compran, en orden: más alfombrillas (ya está: `pews`, 6 sitios más), altar mejor (rezar cunde más) y vidrieras (la gente espera más). Cada una cambia cómo se ve el templo, y las alfombrillas sin comprar no se dibujan.

**Equilibrio** (A19) ✅. Medido con bots torpes, que se paran y se equivocan: cuatro jugadores lo compraban todo el día 2 y uno solo no compraba nada. Ahora mejoras y zonas cuestan más cuantos más seáis (`priceByPlayers`), las propinas bajan a 1-2 $, los pedidos del taller pagan un 75% más que la plaza y cada compra encarece las demás un 20%. Metas de fe: 50, 120, 200, 275 y 350. Jornadas: 240, 220, 200, 180 y 165 s. **Falta comprobarlo con personas.**

**Fundar la religión** (A21) ✅. Antes de jugar, entre todos y un paso por pantalla: nombre y símbolo, en qué creéis (los 3 modos), cómo empezó todo, cómo se enseña y qué hay después de la muerte. Gana lo más votado; con empate, a suertes. Quien no contesta no bloquea: a los 25 s se cierra. Al final sale vuestro credo. «Todo al azar» se lo salta.

| Pregunta | Opciones y ventaja |
|---|---|
| ¿Cómo empezó todo? | Cayó del cielo: 10 de fe · Estaba en un cajón: 6 $ · Alguien lo soñó: un fiel |
| ¿Cómo la enseñáis? | Cantando: rezar cunde un 20% más · Dando de comer: una ración más por olla · Puerta a puerta: la gente espera un 25% más |
| ¿Qué hay después de la muerte? | Fiesta sin fin: la fe baja un 25% más despacio · Vuelves siendo gallina: perder un fiel cuesta la mitad · Ni idea, pero hay merienda: más monedas |

**Ensayo** (A21) ✅. Tutorial jugable antes del día 1, sin reloj: 12 pasos con flecha, desde moverse hasta conseguir el primer fiel y rezar. Basta con que uno cumpla cada paso. Lo ganado y lo arreglado se conserva. Sale en la primera partida; se salta con un botón o con la X, antes de empezar o en marcha.

**Mejoras por sitio y con niveles** (A25) ✅. Sustituye al árbol de mejoras. Con la T: siete pestañas (Rezo, Cocina, Huerto, Taller, Plaza, Aventura y Equipo) y se abre por la del sitio donde estás. Cada mejora tiene de 3 a 5 niveles; se ve lo que da ahora, lo que dará y el precio. Cada nivel cuesta más que el anterior (`STEPS`), pero comprar una cosa ya no encarece las demás. El taller también se paga aquí. Las semillas, solo en su puesto. Se sigue comprando solo en la plaza. **Los números que valen son los de `shared/upgrades.js`**, no los de las tablas antiguas.

| Pestaña | Mejoras |
|---|---|
| 🙏 Rezo | Alfombrillas · Altar de lujo · Vidrieras · Cepillo |
| 🍳 Cocina | Cocina más grande · Olla grande · Fogón rápido · Olla segura · Nevera |
| 🌱 Huerto | Más parcelas · Abono · Regadera grande · Cosecha abundante |
| 🔨 Taller | Taller · Banco de amuletos · Telar · Molde de velas |
| 🏪 Plaza | Regateo · Clientes fijos · Carteles |
| ⚔️ Aventura | Túnica acolchada · Báculo · Sandalias ligeras · Saco con candado |
| 🎒 Equipo | Mochilas · Bandeja · Zapatillas · Aguante |

**Nivel y rango del culto** (A20) ✅. Cada meta de fe alcanzada sube un nivel, de «Rumor de barrio» a «Leyenda viva». Sale en la barra de fe, de noche con el camino de los 5 días y al final. **Solo se ve:** no da ventajas.

**Cartas** (A20) ✅. Roles, habilidades y dioses se eligen con cartas grandes; las habilidades enseñan sus dos niveles.

**Menú de inicio** (C24) ✅. Una ventana grande en el centro que se abre y se cierra con una tecla o un botón. Pestañas: jugar, controles y cómo se juega.

## Después 💤
- **Religión rival:** compite por los fieles. Sin violencia ni odio.
- **Crisis y Gran Ritual final.** Desastres, clima y relaciones entre países, los últimos.
- **Misioneros bot:** sin definir.

## Límites
- Religiones inventadas; no nos burlamos de ninguna real.
- No copiar arte, interfaz, textos ni nombres de otros juegos (*Cult of the Lamb*, *Frostpunk*, *Honey, I Joined a Cult*).

## Objetivo y cadena de trabajo (A22) ✅
**Objetivo:** juntar 420 de fe en 5 días; entonces el dios existe de verdad. Metas de cada noche: 60, 150, 240, 330 y 420.

**Encargos** (`missions`): tres metas concretas cada día, siempre a la vista. Cada una da fe; las tres, además, dinero y 15 menos de duda.
| Día | Encargos (jugando uno; con más, se pide más) |
|---|---|
| 1 Abrid las puertas | 2 cosechas · 3 personas atendidas · abrir el taller |
| 2 Que se corra la voz | 4 sopas · 1 mejora · 2 velas |
| 3 Una fe con marca | 2 cosechas que no sean nabo · 2 amuletos o túnicas · 3 en catequesis |
| 4 Multitudes | 5 bichos · 7 personas · 1 antojo |
| 5 El gran despertar | 1 reliquia · 4 velas · 8 personas |

**Todo gasta y todo sirve.** Huerto → cocina, taller y plaza.
- Las plantas se replantan solas: la semilla se paga una vez y solo hay que regar.
- Quien visita el huerto riega las parcelas secas. Antes regalaba 2 nabos y sobraba el huerto.
- 3 raciones por ingrediente; con dos en la misma olla, 6.
- Antojos: si tenéis plantado algo que no sea nabo, parte de la gente pide esa sopa. Acertar da 4 de fe y 2 $ más.
- El amuleto gasta cualquier cosecha; la túnica, guindilla, calabaza o seta. Nada sale gratis.
- La plaza compra pocos de cada cosa al día y cada vez paga menos: 100%, 70%, 40% y ya no quiere más. Con 3 o 4 jugadores, dos de cada.

## Expediciones (A24) ✅
Desde la plaza se sale a dos zonas salvajes: 🌲 el bosque (madera y resina) y, detrás, ⛏️ la cueva (cristal), más difícil. **El reloj sigue corriendo:** quien sale no atiende a la gente.

**Combate.** Clic: golpe, que se gira solo hacia lo más cercano. Mantener y soltar: golpe cargado, alrededor, el triple de daño y corta ataques. Clic derecho: esquivar; mientras tanto nada hace daño. Los bichos avisan con ❗ o pintando el suelo de rojo.

| Bicho | Zona | Ataque | Vida |
|---|---|---|---|
| Seta con prisa | Bosque | Embiste | 3 |
| Ardilla atea | Bosque | Tira bellotas de lejos | 2 |
| Murciélago sonámbulo | Cueva | Embiste, más rápido | 3 |
| Pedrusco con mal genio | Cueva | Salta y golpea alrededor | 7 |

Cada dos días, un punto de vida más. Salen hasta 3 en el bosque y 4 en la cueva, y uno más por compañero.

**Niveles.** Con 6, 16, 32 y 55 bichos: un corazón más, y cada dos niveles, más daño. Comerse una sopa cura 2 corazones.
**Perder.** Se empieza con 5 corazones. Tumbado, un compañero te levanta con Espacio; si no, vuelves a la plaza sin el saco.
**Reliquias.** Lo recogido pasa al almacén del grupo al volver. En la mesa del taller: ídolo (3 madera y 2 resina: 14 de fe u 8 $) y corona (3 cristal y 2 resina: 26 de fe o 14 $). La estatua da cada vez menos por la misma en un día: 100%, 60%, 30%.

**Después 💤, si divierte:** un jefe el día 5, armas, más zonas y fieles que acompañan.
