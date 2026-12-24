// Novedades del juego: cada una en su archivo, ya conectada. Para programar una NO hace falta tocar este archivo.
//
// Memoria propia: `mod`. La hay en la partida (g.mod), cada jugador (p.mod), fiel (f.mod) y visitante (v.mod).
// Usa tu nombre: p.mod.stamina = 100. Solo datos simples: todo lo que guardes llega solo a la pantalla, en el mismo sitio.
//
// Ganchos (todos opcionales):
//   start(g)          empieza una partida             dawn(g) / night(g)   empieza el día / la noche
//   tick(g)           30 veces por segundo, en la jornada
//   player(p, g)      entra un jugador o empieza la partida
//   visitor(v, g)     llega un visitante              follower(f, g)       nace un fiel (si era visitante, conserva su mod)
// Multiplicadores (1 = igual, 0.5 = la mitad):
//   hunger(f, g)      velocidad del hambre            faith(f, g)          fe pasiva que da ese fiel
//   wait(v, g)        rapidez con que un visitante pierde la paciencia
//   speed(p, inp, s)  velocidad del jugador
// Cosas que se trabajan con Espacio en la jornada:
//   targets(p, s)     lista de { x, z, w, d, feature: '<nombre>', id, verb }; verb es el texto de ayuda
//   work(p, o, rate, g)   se está trabajando en `o` (mira o.feature); rate son los segundos trabajados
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
import maps from './maps.js';

export const FEATURES = [stamina, dirt, ages, veterans, helpers, doubt, zones, maps];

export const run = (hook, ...args) => { for (const f of FEATURES) f[hook]?.(...args); };
export const list = (hook, ...args) => FEATURES.flatMap((f) => f[hook]?.(...args) ?? []);
export const mult = (hook, ...args) => FEATURES.reduce((m, f) => m * (f[hook]?.(...args) ?? 1), 1);
