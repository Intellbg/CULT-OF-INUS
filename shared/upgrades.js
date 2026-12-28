// Mejoras: datos. Qué hay en cada pestaña, sus niveles y lo que cuestan. Las reglas de comprar, en features/upgrades.js. Archivo de A.
import { bigCost } from './religion.js';
import { DOORS, zonePrice } from './features/zones.js';

/** Las pestañas, una por sitio. Con `room`, el nombre y el icono son los de la zona */
export const TABS = [{ id: 'temple', room: 'temple' }, { id: 'kitchen', room: 'kitchen' }, { id: 'garden', room: 'garden' }, { id: 'workshop', room: 'workshop' }, { id: 'town', room: 'town' }, { id: 'wild', icon: '⚔️', name: 'Aventura' }, { id: 'all', icon: '🎒', name: 'Equipo' }];
const times = (v) => `×${String(v).replace('.', ',')}`;
const more = (v) => `+${Math.round((v - 1) * 100)}%`;
// levels: lo que vale cada nivel, tal cual lo usan las reglas con valueOf(); say(v): cómo se cuenta. price: el primer nivel jugando uno solo
// place: es una puerta con llave (zones.js), con un solo nivel; needs: lo que hay que tener antes
export const UPGRADES = {
  pews: { tab: 'temple', icon: '🪑', name: 'Alfombrillas', price: 4, levels: [2, 4, 6], text: 'Caben más fieles', say: (v) => `+${v} sitios` },
  altar: { tab: 'temple', icon: '✨', name: 'Altar de lujo', price: 5, levels: [1.25, 1.5, 1.75, 2, 2.5], text: 'Rezar cunde más', say: more },
  glass: { tab: 'temple', icon: '🪟', name: 'Vidrieras', price: 6, levels: [0.1, 0.2, 0.35], text: 'Quien espera, en cualquier zona, recupera paciencia', say: (v) => `+${Math.round(v * 60)} s por minuto` },
  alms: { tab: 'temple', icon: '🪙', name: 'Cepillo', price: 5, levels: [1.3, 1.6, 2], text: 'A los fieles se les caen monedas más a menudo', say: more },

  cooks: { tab: 'kitchen', icon: '🔪', name: 'Cocina más grande', price: 7, levels: ['2 tablas y 2 ollas', '4 mesas', '3 tablas y 3 ollas'], text: 'Otra tabla con su olla, o más mesas', say: (v) => v },
  bigpot: { tab: 'kitchen', icon: '🫕', name: 'Olla grande', price: 5, levels: [1, 2, 3], text: 'Más raciones por cada ingrediente', say: (v) => `+${v} por ingrediente` },
  stove: { tab: 'kitchen', icon: '🔥', name: 'Fogón rápido', price: 4, levels: [1.3, 1.6, 2], text: 'La sopa se hace antes', say: more },
  safepot: { tab: 'kitchen', icon: '🧯', name: 'Olla segura', price: 3, levels: [1.5, 2, 3], text: 'La comida tarda más en quemarse', say: times },
  fridge: { tab: 'kitchen', icon: '🧊', name: 'Nevera', price: 4, levels: [4, 8, 12], text: 'Guarda picados, huevos y sopas', say: (v) => `${v} huecos` },

  plots: { tab: 'garden', icon: '🌾', name: 'Más parcelas', price: 4, levels: [3, 4, 5, 6], text: 'Otra parcela en el campo', say: (v) => `${v} parcelas` },
  soil: { tab: 'garden', icon: '🪱', name: 'Abono', price: 4, levels: [1.2, 1.4, 1.6, 1.8, 2.2], text: 'Todo crece más deprisa', say: more },
  bucket: { tab: 'garden', icon: '🪣', name: 'Regadera grande', price: 3, levels: [4, 5, 6], text: 'Riega más parcelas sin volver al pozo', say: (v) => `${v} parcelas` },
  crop: { tab: 'garden', icon: '🧺', name: 'Cosecha abundante', price: 7, levels: [0.25, 0.5, 1], text: 'A veces sale una pieza más', say: (v) => (v === 1 ? 'siempre' : `${v * 100}% de las veces`) },

  door: { tab: 'workshop', place: 'workshop', icon: '🔑', name: 'Abrir el taller', text: 'Con mesa de velas y mesa de reliquias', say: () => 'velas y reliquias' },
  amulet: { tab: 'workshop', needs: 'door', icon: '📿', name: 'Banco de amuletos', price: 5, levels: [1, 1.5, 2.2], text: 'Hace amuletos con cualquier cosecha', say: (v) => (v === 1 ? 'se puede usar' : `${more(v)} de rapidez`) },
  robe: { tab: 'workshop', needs: 'door', icon: '👘', name: 'Telar', price: 8, levels: [1, 1.5, 2.2], text: 'Hace túnicas con guindilla, calabaza o seta', say: (v) => (v === 1 ? 'se puede usar' : `${more(v)} de rapidez`) },
  mold: { tab: 'workshop', needs: 'door', icon: '🕯️', name: 'Molde de velas', price: 4, levels: [1.5, 2, 3], text: 'Las velas se hacen antes', say: times },

  haggle: { tab: 'town', icon: '🤝', name: 'Regateo', price: 6, levels: [1.15, 1.3, 1.5], text: 'El puesto os paga más por todo', say: more },
  clients: { tab: 'town', icon: '🧾', name: 'Clientes fijos', price: 5, levels: [1, 2, 3], text: 'Os compran más de cada cosa al día', say: (v) => `+${v} de cada` },
  posters: { tab: 'town', icon: '📢', name: 'Carteles', price: 6, levels: [1.1, 1.2, 1.35], text: 'Llega gente más a menudo', say: more },

  armor: { tab: 'wild', icon: '❤️', name: 'Túnica acolchada', price: 5, levels: [1, 2, 3, 4], text: 'Más corazones fuera', say: (v) => `+${v} ❤️` },
  staff: { tab: 'wild', icon: '🪄', name: 'Báculo', price: 8, levels: [1, 2, 3], text: 'Pegas más fuerte', say: (v) => `+${v} de daño` },
  dodge: { tab: 'wild', icon: '💨', name: 'Sandalias ligeras', price: 4, levels: [0.6, 0.5, 0.35], text: 'Puedes esquivar más seguido', say: (v) => `cada ${String(v).replace('.', ',')} s` },
  sack: { tab: 'wild', icon: '👝', name: 'Saco con candado', price: 4, levels: [0.35, 0.7, 1], text: 'Si te tumban, conservas parte del saco', say: (v) => `${Math.round(v * 100)}%` },

  bag: { tab: 'all', icon: '🎒', name: 'Mochilas', price: 6, levels: [1, 2, 3], text: 'Cada uno guarda cosas: C o la rueda', say: (v) => (v === 1 ? '1 hueco' : `${v} huecos`) },
  tray: { tab: 'all', icon: '🍽️', name: 'Bandeja', price: 5, levels: [2, 3, 4], text: 'Más platos en cada viaje', say: (v) => `${v} platos` },
  shoes: { tab: 'all', icon: '👟', name: 'Zapatillas', price: 5, levels: [1.04, 1.08, 1.12], text: 'Todos vais más deprisa', say: more },
  breath: { tab: 'all', icon: '🫁', name: 'Aguante', price: 4, levels: [1.3, 1.7, 2.2], text: 'Recuperáis energía antes', say: more },
};
export const STEPS = [1, 1.6, 2.4, 3.4, 4.6]; // cuánto cuesta cada nivel, respecto al primero

const placeOpen = (s, id) => !!s.mod?.zones?.open[id];
export const topOf = (id) => UPGRADES[id].levels?.length ?? 1;
/** Nivel que tiene ya el grupo; 0 = sin comprar. Vale para la partida y para la pantalla */
export const lvl = (s, id) => (UPGRADES[id].place ? (placeOpen(s, UPGRADES[id].place) ? 1 : 0) : Math.min(topOf(id), (s.mod?.upgrades?.has ?? []).filter((k) => k === id).length));
export const owns = (s, id) => lvl(s, id) > 0;
/** Lo que vale ahora esa mejora; `base` si aún no la tienen */
export const valueOf = (s, id, base) => UPGRADES[id].levels[lvl(s, id) - 1] ?? base;
/** Lo que hay que comprar antes que esto; '' = nada */
export const needs = (s, id) => { const { needs: k } = UPGRADES[id]; return k && !owns(s, k) ? k : ''; };
/** Lo que cuesta el nivel siguiente; null = está al máximo */
export const toolPrice = (s, id) => {
  const { price, place } = UPGRADES[id], n = lvl(s, id);
  return n >= topOf(id) ? null : place ? zonePrice(s, place) : bigCost(s, price * STEPS[n]);
};
/** Lo que se abre al comprar esa puerta */
export const opensOf = (place) => [place, ...(DOORS[place]?.also ?? [])];
