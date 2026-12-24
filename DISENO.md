# CULT INC. — diseño

> Una religión falsa llevada entre amigos: votáis en qué creer, sufrís las consecuencias y un gobierno laico reacciona a vuestro poder.

El centro del juego es **la fe**. Cocinar es una tarea secundaria (comedor social) para atraer fieles.
Todos los números son provisionales hasta probarlos con personas.

**Estado:** ✅ hecho · 🔨 en TAREAS.md · 💤 después. No se programa nada 💤.

## El día
| Parte | Tiempo | Qué pasa | Estado |
|---|---|---|---|
| 🌅 Amanecer | 45 s | Noticias y reparto de tareas | ✅ vacío |
| ☀️ Jornada | 4 min | Tareas, captar fieles, imprevistos | ✅ |
| 🌇 Ritual | 45 s | Todos juntos en el altar: las velas del día se vuelven fe | ✅ |
| 🌙 Noche | 90 s | Resultados, compras y votación | ✅ solo votación |

Amanecer y noche acaban antes si todos pulsan Enter. El hambre solo avanza en la jornada.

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
| Puertas abiertas | Recibir a una multitud en la entrada | Llega el doble de gente, caben 12 fieles en vez de 8 y perder a uno resta 2 de fe en vez de 8 | Pasan hambre un 25% más rápido |
| La Gran Prueba | Circuito absurdo para el candidato | Pasan hambre un 35% más despacio | Llega la mitad de gente y ocupa a dos jugadores |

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
| Edad | Espera | Hambre | Fe pasiva |
|---|---|---|---|
| 🧒 Joven (18-30) | Poca: se va un 40% antes | ×1,25 | ×1 |
| 🧑 Adulto (31-60) | Normal | ×1 | ×1 |
| 🧓 Mayor (61-90) | Mucha: aguanta el doble | ×0,75 | ×1,25 |

**Veteranía.** Cuantos más días en el culto, más racionales: menos fervor, pero más útiles.
| Etapa | Fe pasiva | Hambre | Como ayudante |
|---|---|---|---|
| Fervoroso (día en que entra) | ×1,5 | ×1,2 | Falla mucho |
| Fiel (1 día) | ×1 | ×1 | Falla a veces |
| Racional (2 días o más) | ×0,5 | ×0,8 | No falla, pero hace preguntas incómodas |

Así, un culto de veteranos funciona solo pero casi no da fe: siempre hacen falta conversos nuevos.

**Zonas cerradas** ✅ (en el huerto, el patio: 15 $, con una parcela más; en la cocina, la cocina vieja: 25 $, con otra olla). Partes del mapa con una valla y un cartel con el precio. Se abren manteniendo Espacio con el dinero del grupo, para toda la partida.

## El mapa ✅
Tres salas pequeñas, el rezo en medio y la plaza abajo, que lo une todo. Se pasa por las puertas, y **la cámara enseña solo la zona de tu jugador**.

```
🍳 Cocina ── 🐸 Rezo ── 🔨 Taller
    │            │            │
🌱 Huerto ── 🏪 Plaza ────────┘
```

| Zona | Qué hay | Estado |
|---|---|---|
| 🌱 Huerto | 4 parcelas para cosechar | ✅ |
| | Almacén: guarda hasta 12 nabos entre todos; se mete y se saca con Espacio, y se conserva de un día a otro | ✅ |
| 🍳 Cocina | Basura, tabla, ollas y mesa. Cada olla da 4 raciones (`potServings` en `shared/balance.js`) | ✅ |
| | Aspecto propio y avisos claros | ✅ |
| 🐸 Rezo | Estatua en el centro, fieles sentados y ritual | ✅ |
| | Gente que entra a rezar y a la que se le pide algo | ✅ |
| 🏪 Plaza | Tienda de velas | ✅ |
| | Tiendas para vender y comprar, vecinos y ayuntamiento | ✅ |
| 🔨 Taller | Cera y fábrica de velas | ✅ |
| | Amuletos y túnicas para vender | ✅ |

**Quien viene a rezar** (B6). Llega uno cada 15 s, 4 como mucho; entra por la puerta de la plaza, reza 25 s y se va. A cada persona se le pide **una sola cosa**, a su lado:
| Tecla | Qué se le pide | Resultado |
|---|---|---|
| 1 | Dinero | Entre 2 y 5 $; 1 de cada 4 se niega |
| 2 | Que se una | 1 de cada 2 veces se vuelve fiel, si hay sitio. Con La Gran Prueba, 1 de cada 4 |
| 3 | Comida | Da un nabo o un huevo; 1 de cada 4 se niega |

Si dice que no, se marcha ofendido y se pierde 1 de fe. Los visitantes de siempre y los dos dogmas de entrada siguen igual.

**Plaza** (B7). Se vende con Espacio llevando el objeto a la tienda; paga el `price` de `ITEMS` (`shared/tasks.js`): vela 5 $, amuleto 6 $, túnica 12 $. Otra tienda vende nabos a 3 $. Unos 5 vecinos pasean. El ayuntamiento lo usa el gobierno (B8).

**Taller** ✅. Se fabrica con Espacio y las manos vacías; lo hecho va a la mano. Amuleto: 3 s. Túnica: 6 s, o 3 s entre dos. Lo empezado no se pierde.

## Iteración 3 🔨
Que ningún día se juegue igual. Números para empezar.

**Imprevistos** (A9). Uno al azar cada día, sin repetir, anunciado al amanecer y visible toda la jornada.
| Imprevisto | Qué cambia ese día |
|---|---|
| 🐛 Plaga | Los huertos crecen a la mitad |
| 🎪 Día de mercado | La tienda de la plaza paga el doble |
| 🚌 Excursión | Un grupo de turistas entra a rezar a mitad del día |
| 🔥 Ola de calor | Las ollas se queman el doble de rápido |
| 🌧️ Goteras | Salen manchas el doble de rápido |

**Gobierno** (B8). Reacciona al número de fieles, sin violencia ni política real.
| Fieles | Qué hace |
|---|---|
| 0 a 5 | Os ignora |
| 6 a 9 | Una vez al día manda un inspector al templo. A su lado: **1** pagar la multa (10 $), **2** enseñarle la iglesia (la perdona si hay 2 manchas o menos). Si nadie le atiende en 40 s: -10 $ y -5 de fe |
| 10 o más | Ofrece un trato en el ayuntamiento, una vez al día: **1** aceptar (+25 $ y ese día la fe pasiva a la mitad), **2** rechazarlo |

**Roles** (B9). Se eligen al amanecer; se pueden repetir y cambiar cada día. Sin elegir, no hay rol.
| Tecla | Rol | Ventaja |
|---|---|---|
| 1 | 👑 Líder | Sermones y juramentos el doble de rápido |
| 2 | 📦 Logística | Corre sin cansarse tanto: se gasta la mitad de energía |
| 3 | 📣 Marketing | Saca 2 $ más a quien reza y nunca se ofenden con él |

**Mejoras** (C9). De noche, tras votar, con 1, 2 o 3 y el dinero del grupo. Para toda la partida, y al momento.
| Tecla | Mejora | Precio | Efecto |
|---|---|---|---|
| 1 | 🍽️ Bandeja | 20 $ | Cada uno lleva 2 platos de una vez |
| 2 | 🫕 Olla segura | 15 $ | Tardan el doble en quemarse |
| 3 | 👟 Zapatos cómodos | 25 $ | Todos van un 10% más rápido |

**Primer día guiado** (C10). Solo el día 1: una pista cada vez, la siguiente cuando se cumple. Cosecha un nabo → pícalo → cuécelo → da de comer → lleva una vela al altar → pide algo a quien reza. Dice a qué zona ir.

## Después 💤
- **Religión rival:** compite por los fieles. Sin violencia ni odio.
- **Crisis y Gran Ritual final.** Desastres, clima y relaciones entre países, los últimos.
- **Misioneros bot:** sin definir.

## Límites
- Religiones inventadas; no nos burlamos de ninguna real.
- No copiar arte, interfaz, textos ni nombres de otros juegos (*Cult of the Lamb*, *Frostpunk*, *Honey, I Joined a Cult*).
