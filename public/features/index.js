// Pantalla de cada novedad: un archivo por novedad, ya conectado. Para programar una NO hace falta tocar este archivo.
//
// Ganchos (todos opcionales):
//   hud(s, me)        texto HTML de tu cuadro, arriba a la izquierda ('' = oculto). me = tu jugador, con me.mod
//   night(s, me)      texto HTML de tu cuadro en la pantalla de noche
//   follower(f, s)    texto HTML junto al fiel, por ejemplo un icono        visitor(v, s)   lo mismo con un visitante
//   event(e, s)       algo ha pasado: e.k es 'faith', 'leave', 'part'... (buen sitio para sonidos)
//   draw(api)         cada fotograma. api: { s, scene, M, dt, t, me, sign } (scene es de Three.js; M, models.js)
//                     sign(id, html, x, y, z) pone un cartel sobre el mapa mientras lo pidas en cada fotograma
// Los nombres de los jugadores nunca van en HTML: usa textContent.
import stamina from './stamina.js';
import dirt from './dirt.js';
import ages from './ages.js';
import veterans from './veterans.js';
import helpers from './helpers.js';
import doubt from './doubt.js';
import zones from './zones.js';
import maps from './maps.js';
import summary from './summary.js';

export const VIEWS = { stamina, dirt, ages, veterans, helpers, doubt, zones, maps, summary };

export const view = (hook, ...args) => { for (const v of Object.values(VIEWS)) v[hook]?.(...args); };
export const html = (hook, ...args) => Object.values(VIEWS).map((v) => v[hook]?.(...args) ?? '').join('');
/** Un cuadro por novedad, para que ninguna pise a otra */
export const boxes = (hook, ...args) => Object.values(VIEWS).map((v) => v[hook]?.(...args)).filter(Boolean).map((h) => `<div class="card">${h}</div>`).join('');
