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

**Zonas cerradas** ✅ (en La Choza: el patio, 15 $, con un huerto; la cocina vieja, 25 $, con una olla). Partes del mapa con una valla y un cartel con el precio. Se abren manteniendo Espacio con el dinero del grupo, para toda la partida. Dentro hay algo que ayuda: otra olla, otro huerto o más sitio.

**Mapas.** Cuatro, uno activo cada día. De noche el grupo elige a cuál ir entre los abiertos; fieles, dinero, fe y dogmas viajan con ellos.
| Mapa | Se abre con | Qué cambia |
|---|---|---|
| 🛖 La Choza | Desde el principio | El actual |
| 🌾 La Granja | 30 $ | Mucho huerto y muchos pollos; la cocina, lejos |
| 🏪 La Plaza | 150 de fe | Llega mucha gente; poco sitio y más suciedad |
| ⛪ El Gran Templo | 60 $ y 8 fieles | Rituales con más fe; enorme, hay que correr |

## Después 💤
- **Gobierno laico (controlado por el juego):** con pocos fieles os ignora, con bastantes os regula, con muchos negocia.
- **Roles:** líder (sermones), logística (materiales), marketing (milagros). Con acciones propias, no solo porcentajes.
- **Religión rival:** compite por los fieles. Sin violencia ni odio.
- **Crisis y Gran Ritual final.** Desastres, clima y relaciones entre países, los últimos.
- **Misioneros bot:** sin definir.

## Límites
- Religiones inventadas; no nos burlamos de ninguna real.
- No copiar arte, interfaz, textos ni nombres de otros juegos (*Cult of the Lamb*, *Frostpunk*, *Honey, I Joined a Cult*).
