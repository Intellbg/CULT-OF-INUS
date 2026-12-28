// Pantalla de cada novedad: un archivo por novedad, ya conectado. Para programar una NO hace falta tocar este archivo.
//
// Ganchos (todos opcionales):
//   hud(s, me)        texto HTML de tu cuadro, arriba a la izquierda ('' = oculto). me = tu jugador, con me.mod
//   night(s, me)      texto HTML de tu cuadro en la pantalla de noche
//   end(s, me)        texto HTML de tu cuadro en la pantalla final, al ganar o perder
//   follower(f, s)    texto HTML junto al fiel, por ejemplo un icono        visitor(v, s)   lo mismo con un visitante
//   npc(n, s)         lo mismo con la gente de g.npcs
//   build(g, M)       solo zonas del mapa: adornos fijos, una vez. g ya está en el centro de tu zona: g.add(M.box(...))
//   event(e, s)       algo ha pasado: e.k es 'faith', 'leave', 'part'... (buen sitio para sonidos)
//   draw(api)         cada fotograma. api: { s, scene, M, dt, t, me, sign } (scene es de Three.js; M, models.js)
//                     sign(id, html, x, y, z) pone un cartel sobre el mapa mientras lo pidas en cada fotograma
//   menu(s, me)       menú para comprar o elegir, mientras devuelvas algo; null = no hay. Se elige con el ratón o con 1-9 y se cierra con Esc.
//                     { title, text, options: [{ id, icon, name, text, price, on, off }] }   on = ya elegido; off = por qué no se puede ('No hay dinero')
//                     Son textos normales, sin HTML. Lo elegido llega a pick(p, id, g), en shared/features/<nombre>.js. Ejemplo: gods.js
// Los nombres de los jugadores nunca van tal cual en HTML: usa textContent o esc(nombre), de '../text.js'.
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
import team from './team.js';
import events from './events.js';
import government from './government.js';
import roles from './roles.js';
import upgrades from './upgrades.js';
import tutorial from './tutorial.js';
import missions from './missions.js';
import wild from './wild.js';
import guide from './guide.js';
import summary from './summary.js';
import info from './info.js';

export const VIEWS = { missions, wild, team, guide, events, roles, stamina, dirt, ages, veterans, helpers, doubt, zones, repair, temple, town, kitchen, garden, workshop, gods, score, ritual, promises, seeds, soups, government, upgrades, summary, news, miracles, bag, storage, info, tutorial };

export const view = (hook, ...args) => { for (const v of Object.values(VIEWS)) v[hook]?.(...args); };
export const html = (hook, ...args) => Object.values(VIEWS).map((v) => v[hook]?.(...args) ?? '').join('');
/** Menús que tocan ahora, uno por novedad como mucho. Los enseña ../menu.js, de uno en uno */
export const menu = (...args) => Object.entries(VIEWS).flatMap(([id, v]) => { const m = v.menu?.(...args); return m ? [{ ...m, id }] : []; });
/** Los cuadros de las novedades de `ids`, en ese orden y como mucho `max` */
export const boxesOf = (ids, max, hook, ...args) => ids.map((id) => VIEWS[id][hook]?.(...args)).filter(Boolean).slice(0, max).map((h) => `<div class="card">${h}</div>`).join('');
/** Un cuadro por novedad, para que ninguna pise a otra */
export const boxes = (hook, ...args) => Object.values(VIEWS).map((v) => v[hook]?.(...args)).filter(Boolean).map((h) => `<div class="card">${h}</div>`).join('');
