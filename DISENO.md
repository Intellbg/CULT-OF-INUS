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

**Noche 1: ¿cómo se entra en la fe?** ✅ votación y efectos · 🔨 tareas nuevas (B2)
| Dogma | Tarea nueva | Ventaja | Castigo |
|---|---|---|---|
| Puertas abiertas | Recibir a una multitud en la entrada | Llega el doble de gente, caben 12 fieles en vez de 8 y perder a uno resta 2 de fe en vez de 8 | Pierden la fe un 25% más rápido |
| La Gran Prueba | Circuito absurdo para el candidato | Pierden la fe un 35% más despacio | Llega la mitad de gente y ocupa a dos jugadores |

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

**Zonas cerradas** ✅ (en el huerto, el patio: 15 $, con una parcela más; en la cocina, la cocina vieja: 25 $, con otra olla). Partes del mapa con una valla y un cartel con el precio. Se abren manteniendo Espacio con el dinero del grupo, para toda la partida.

## El mapa ✅
Tres salas pequeñas, el rezo en medio y la plaza abajo, que lo une todo. Se pasa por las puertas, y **la cámara enseña solo la zona de tu jugador**.

```
🍳 Cocina ── 🙏 Rezo ── 🔨 Taller
    │            │            │
🌱 Huerto ── 🏪 Plaza ────────┘
```

| Zona | Qué hay | Estado |
|---|---|---|
| 🌱 Huerto | 4 parcelas para cosechar | ✅ |
| | Almacén: guarda hasta 12 nabos entre todos; se mete y se saca con Espacio, y se conserva de un día a otro | ✅ |
| 🍳 Cocina | Basura, tabla, ollas y mesa. Cada olla da 4 raciones (`potServings` en `shared/balance.js`) | ✅ |
| | Aspecto propio y avisos claros | ✅ |
| 🙏 Rezo | Estatua en el centro, fieles sentados y ritual | ✅ |
| | Gente que entra a rezar y a la que se le pide algo | ✅ |
| 🏪 Plaza | Tienda de velas | ✅ |
| | Tiendas para vender y comprar, vecinos y ayuntamiento | ✅ |
| 🔨 Taller | Cera y fábrica de velas | ✅ |
| | Amuletos y túnicas para vender | ✅ |

**Quien viene a rezar** (B6). Llega uno cada 12 s, 4 como mucho (3 de cada 4, con hambre); entra por la puerta de la plaza, reza 25 s y se va. A cada persona se le pide **una sola cosa**, a su lado:
| Tecla | Qué se le pide | Resultado |
|---|---|---|
| 1 | Dinero | Entre 2 y 5 $; 1 de cada 4 se niega |
| 2 | Que se una | 1 de cada 2 veces se vuelve fiel, si hay sitio. Con La Gran Prueba, 1 de cada 4 |
| 3 | Comida | Da un nabo o un huevo; 1 de cada 4 se niega |

Si dice que no, se marcha ofendido y se pierde 1 de fe. Los visitantes de siempre y los dos dogmas de entrada siguen igual.

**Plaza** (B7). Se vende con Espacio llevando el objeto a la tienda; paga el `price` de `ITEMS` (`shared/tasks.js`): vela 5 $, amuleto 6 $, túnica 12 $. Otra tienda vende con un menú (de momento, nabos a 3 $). Unos 5 vecinos pasean. El ayuntamiento lo usa el gobierno (B8).

**Taller** ✅. Se fabrica con Espacio y las manos vacías; lo hecho va a la mano. Amuleto: 3 s. Túnica: 6 s, o 3 s entre dos. Lo empezado no se pierde.

## La religión del grupo ✅
Se elige en la sala, antes de empezar. Siempre inventada.
- **Nombre:** lo escribe cualquiera o sale al azar con 🎲. Aparece en todo el juego.
- **Símbolo:** la estatua del templo. 🐸 rana, 🥔 patata, 🧦 calcetín, 🐔 gallina, 🌙 luna, 🤖 robot. Para añadir uno: `SYMBOLS` en `shared/religion.js` y su modelo en `public/models.js`.
- **Tipo de fe**, por votación: ☝️ un solo dios (rituales +30%), 🎭 muchos dioses (cada amanecer se elige la ayuda de uno distinto), 🔬 ciencia (todo cuesta un 30% menos).

En los textos, usa `say('{Dios} os mira', s)`. **Nunca escribas «la Rana».**

## La fe de los fieles ✅
Cada fiel tiene su fe (`f.zeal`, de 100 a 0). Baja sola en unos 100 s; a 0 se marcha y resta fe al culto. Ya no pasan hambre ni piden comida. Sube **rezando con ellos** junto a la estatua, durante la jornada: 6 puntos por segundo a todos, por cada jugador que reza.

## Controles ✅
Clic izquierdo: lo que toque (coger, dejar o trabajar manteniendo). Clic derecho: lanzar. El teclado de siempre sigue valiendo. Menús: con el ratón o con 1 a 9, y Esc para cerrar.

## Fase 1: el corazón 🔨
Números para empezar; se ajustan jugando.

**Ritual con marcador** (A12) ✅. Con velas en la estatua y todos cerca, empieza solo. Tres rondas de 6 s con un menú de gestos: el que pide la estatua, cualquiera **menos** ese, y todos **el mismo** sin que se diga cuál. Según los aciertos, las velas dan entre el 50% y el 125% de su fe. Por la noche y al final sale cuánta fe ha dado cada uno.

**Comida y charla** (B10). Sustituye a pedir con 1, 2 y 3 en la zona de rezo. A cada persona se le habla **una vez**:
1. Si tiene hambre (🍲), primero hay que darle un plato. Sin eso no escucha.
2. A su lado sale un menú con 3 frases graciosas, una por carácter y en orden al azar. Acertar la convence; fallar la ofende: se va y se pierde 1 de fe.
3. Con el culto lleno, en vez de unirse deja entre 2 y 5 $.

| Carácter | Se nota en | Qué le convence |
|---|---|---|
| 😱 Miedoso | mira a los lados, 💦 | que le protejan |
| 🤑 Interesado | 🪙 | que le toque algo gratis |
| 🧐 Listillo | 🤓 | que suene a dato científico |
| 😴 Vago | 💤 | que no haya que hacer nada |

El carácter se ve con un icono pequeño que aparece y desaparece: hay que fijarse. Con el poder de la seta se ve siempre y claro. Las 3 frases incluyen siempre la buena. Unas 4 frases por carácter para que no se repitan. Con La Gran Prueba, 1 de cada 2 veces ni la frase buena basta: se va, pero sin castigo.

**Hambrientos en las casas** (B11). En la plaza hay 3 casas. Cada 25 s, si hay menos de 2 pidiendo, sale alguien a una puerta con 🍲 y espera 45 s. Al comer, quiere charlar ahí mismo, como en el rezo. Si nadie va, entra en casa sin castigo.

**Mentiras que recordar** (B12). Al convencer a alguien, se le **promete** algo en un menú de 3 («el cielo tiene wifi», «nunca más será lunes», «tendrás un pollo propio»...). Lo que se elige se anuncia a todo el grupo **una sola vez**, unos segundos.
- Al día siguiente, a media jornada, uno de esos fieles se levanta con ❓ y pregunta qué se le prometió. Puede contestarle **cualquiera** del grupo, en un menú de 3. Dos preguntas al día como mucho.
- Acertar: su fe sube a 100 y +4 de fe al culto. Fallar: su fe baja a 20 y la duda sube 5 (`g.mod.doubt.now`). Si nadie va en 40 s, cuenta como fallo.
- La promesa se guarda en `f.mod.promises`, pero la pantalla **no** la enseña: el juego es acordarse.

**Tienda de semillas** (C11), **plantar** (C12) y **sopas** (C13).
| Planta | Semilla | Crece en | Poder al comer su sopa, 1 minuto |
|---|---|---|---|
| 🥕 Nabo | 1 $ | 8 s | 💪 Te cansas la mitad |
| 🌶️ Guindilla | 2 $ | 14 s | 🏃 Corres un 25% más |
| 🎃 Calabaza | 3 $ | 20 s | 🔨 Trabajas un 50% más rápido |
| 🍄 Seta | 3 $ | 16 s | 👁️ Ves el carácter de la gente |

- **Para no quedarse atascado:** el nabo se vuelve a plantar solo al cosecharlo; los demás, no. Al empezar, las parcelas abiertas tienen nabos.
- Plantar: semilla en la mano, clic en una parcela vacía. Se ve crecer en 3 tamaños y brilla al estar lista. Cosechar da 2; los nabos, 1. El tipo se guarda en `st.mod`; pon también `st.mod.time` (lo que tarda en crecer) y el dibujo crecerá solo.
- Todo se pica en la tabla antes de la olla, como ahora.
- **La olla admite 1 o 2 ingredientes.** Empieza a cocinar con el primero; el segundo se puede añadir mientras cuece. Dos distintos: los dos poderes. Dos iguales: ese poder dura el doble. Cada sopa, un color. Son 4 raciones.
- **Comerla:** con el plato en la mano y nadie con hambre delante, tecla **R** (gancho `eat`). El poder sale en tu cuadro, con el tiempo que queda (`p.mod.soups`).
- Dársela a alguien con hambre funciona igual con cualquier sopa. Cada sopa, en `ITEMS` con `soup: true`.

## Fase 2: el progreso 💤
Se diseña con detalle después de jugar la fase 1.
- **Imprevistos al amanecer:** plaga (el huerto crece a la mitad), día de mercado (pagan el doble), excursión de turistas, ola de calor (se quema antes), goteras (más manchas).
- **Roles y árbol de habilidades:** cada noche, una habilidad para toda la partida. El rol se elige al amanecer.
- **Gobierno:** según los fieles que haya, inspector, multas y tratos. Los avisos salen en la plaza.
- **Tienda de herramientas:** olla grande, mochila (de 1 a 2 objetos), cosas del taller. Nevera y cajas con el mismo menú. El taller empieza cerrado y se compra.
- **Milagros falsos en equipo:** uno tira de la cuerda, otro echa humo, otro pone la voz. Si sale mal, se ve el truco.
- **Periódico final:** portada con el nombre de la religión, titulares de lo que ha pasado y un premio absurdo por jugador.

## Después 💤
- **Religión rival:** compite por los fieles. Sin violencia ni odio.
- **Crisis y Gran Ritual final.** Desastres, clima y relaciones entre países, los últimos.
- **Misioneros bot:** sin definir.

## Límites
- Religiones inventadas; no nos burlamos de ninguna real.
- No copiar arte, interfaz, textos ni nombres de otros juegos (*Cult of the Lamb*, *Frostpunk*, *Honey, I Joined a Cult*).
