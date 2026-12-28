// Novedades del juego: cada una en su archivo, ya conectada. Para programar una NO hace falta tocar este archivo.
//
// Memoria propia: `mod`. La hay en la partida (g.mod), cada jugador (p.mod), fiel (f.mod), visitante (v.mod), persona (n.mod) y mueble (st.mod).
// Usa tu nombre: p.mod.stamina = 100. Solo datos simples: todo lo que guardes llega solo a la pantalla, en el mismo sitio.
//
// Ganchos (todos opcionales):
//   start(g)          empieza una partida             dawn(g) / night(g)   empieza el día / la noche      evening(g)   empieza el ritual
//   tick(g)           30 veces por segundo, en la jornada
//   player(p, g)      entra un jugador o empieza la partida
//   visitor(v, g)     llega un visitante              follower(f, g)       nace un fiel (si era visitante, conserva su mod)
// Multiplicadores (1 = igual, 0.5 = la mitad):
//   fade(f, g)        rapidez con que un fiel pierde su fe (f.zeal, de 100 a 0)     faith(f, g)   fe pasiva que da al culto
//   wait(v, g)        rapidez con que un visitante pierde la paciencia
//   speed(p, inp, s)  velocidad del jugador
//   skill(p, o, g)    rapidez de ese jugador al trabajar con Espacio; o es lo que trabaja (o.type, o.feature o un visitante)
//   burn(st, g)       rapidez con que se quema una olla lista        grow(st, g)   rapidez con que crece un huerto
//   cook(st, g)       rapidez con que se hace una sopa
//   servings(st, g)   raciones que da una olla (1.5 = la mitad más)     stain(g)   rapidez con que salen manchas
//   lose(f, g)        fe que cuesta que se vaya un fiel     coins(g)   rapidez con que se les caen monedas
//   seats(g)          no multiplica: sitios de más para fieles
//   carry(p, g)       platos de comida que caben en la mano (1 = lo normal, 2 = el doble)
// Precios: g.mod.market multiplica lo que paga la tienda de la plaza (2 = el doble). Ponlo y quítalo tú.
// Cosas que se trabajan con Espacio en la jornada:
//   targets(p, s)     lista de { x, z, w, d, feature: '<nombre>', id, verb }; verb es el texto de ayuda
//   work(p, o, rate, g)   se está trabajando en `o` (mira o.feature); rate son los segundos trabajados
//   En los dos, p.held es lo que lleva en la mano: así se vende, se guarda o se entrega algo.
//   swap(p, g)        ha pulsado C o ha girado la rueda: cambiar lo de la mano por lo de la mochila
//   act(p, a, g)      cualquier acción de un jugador ('use', 'throw', 'emote'...), justo antes de hacerse
//   event(e, g)       ha pasado algo: e.k es 'convert', 'leave', 'burnt', 'done'... (lo mismo que recibe la pantalla). No llames aquí a g.emit
//   eat(p, g)         ha pulsado R: comerse lo que lleva en la mano (p.held)
//   choose(p, n, g)   ha pulsado 1, 2 o 3 (n = 0, 1 o 2) sin votación en marcha: para elegir qué pedir o comprar.
//                     Todas las novedades reciben la tecla: comprueba tú que toca (s.part, distancia...). Amanecer: roles. Noche: mejoras
// Menús para comprar o elegir (tienda, nevera, roles...): las opciones se escriben en la pantalla, con el gancho menu, y aquí llega lo elegido:
//   pick(p, id, g)    ha elegido la opción `id` de TU menú. Comprueba siempre que puede (distancia, dinero, parte del día). Ejemplo: gods.js
// Compras: usa costOf(g, precio), de '../religion.js': aplica el descuento de la ciencia.
// Textos con la religión del grupo: say('{Dios} os mira', g), de '../religion.js'. Nunca escribas «la Rana».
// Zonas del mapa: roomOf(o).id dice dónde está algo y place('town', x, z) da una posición (../rooms/index.js).
// Gente que no es fiel ni visitante: g.addNpc({ x, z, color }) la crea y la pantalla la dibuja y la lleva andando
//   si cambias su x y su z. Con n.hungry = true acepta comida; al dársela se llama a fed(p, n, g, plato). Lo tuyo, en n.mod. Para quitarla, sácala de g.npcs. Se vacía en cada partida.
// Movimiento, tras cada paso:
//   move(p, inp, s)   cambia solo p.mod
// Ojo: speed, move y targets se ejecutan también en el navegador. Usa solo p, inp y s (laws, items, followers, mod...), sin azar.
// Los números de BAL se importan de '../balance.js', no de '../config.js'.
import stamina from './stamina.js';
import dirt from './dirt.js';
import ages from './ages.js';
import veterans from './veterans.js';
import helpers from './helpers.js';
import doubt from './doubt.js';
import zones from './zones.js';
import repair from './repair.js';
import temple from './temple.js';
import town from './town.js';
import kitchen from './kitchen.js';
import garden from './garden.js';
import pray from './pray.js';
import gods from './gods.js';
import score from './score.js';
import ritual from './ritual.js';
import miracles from './miracles.js';
import bag from './bag.js';
import storage from './storage.js';
import news from './news.js';
import promises from './promises.js';
import seeds from './seeds.js';
import soups from './soups.js';
import workshop from './workshop.js';
import events from './events.js';
import government from './government.js';
import roles from './roles.js';
import upgrades from './upgrades.js';
import creed from './creed.js';
import tutorial from './tutorial.js';
import missions from './missions.js';
import wild from './wild.js';

export const BY_NAME = { stamina, dirt, ages, veterans, helpers, doubt, zones, repair, temple, town, kitchen, garden, workshop, pray, gods, score, ritual, promises, seeds, soups, events, government, roles, upgrades, miracles, bag, storage, news, creed, tutorial, missions, wild };
export const FEATURES = Object.values(BY_NAME);

export const run = (hook, ...args) => { for (const f of FEATURES) f[hook]?.(...args); };
export const list = (hook, ...args) => FEATURES.flatMap((f) => f[hook]?.(...args) ?? []);
export const mult = (hook, ...args) => FEATURES.reduce((m, f) => m * (f[hook]?.(...args) ?? 1), 1);
