// Fichas de los personajes: qué modelo .glb usa cada uno. Solo datos, sin Three.js. Archivo de C.
//
// Para cambiar un diseño: mete el .glb en public/assets/characters/ y apunta su nombre en `file`. Nada más.
// Con `file` vacío, o si el archivo falla, se ve el dibujo de siempre (person, en models.js).
//
//   file     nombre del archivo, por ejemplo 'jugador-rojo.glb'
//   height   altura en metros: el modelo se ajusta solo, mida lo que mida, y se apoya en el suelo
//   turn     giro en grados, si sale mirando a otro lado (opcional)
//   y        subirlo o bajarlo (opcional)
//   clips    nombres de sus animaciones, si no se llaman idle, walk, carry, carrywalk (llevar algo andando) y work: { walk: 'Armature|Andar' } (opcional)
//   prop     accesorio en la mano: { file, height, bone, pos: [x, y, z], rot: [x, y, z] } (opcional). Se esconde al trabajar o llevar algo.
//            bone: final del nombre del hueso o pieza ('RightHand'). rot en grados. Con height, pos va en metros;
//            sin height, el accesorio usa la misma escala que el personaje (así vienen los nuestros)
import { stageOf } from '../shared/features/veterans.js';

export const CHARACTERS = {
  // jugadores, por su puesto (el mismo orden que COLORS)
  'player-0': { file: 'jugador-rojo.glb', height: 1.8, prop: { file: 'baston.glb', bone: 'HandL', pos: [-0.31, -0.27, 0.19], rot: [7, 180, -17] } }, // rana roja, bastón
  'player-1': { file: 'jugador-azul.glb', height: 1.8, prop: { file: 'caldero.glb', bone: 'HandL', pos: [-0.32, -0.16, 0.2] } }, // salamandra azul, caldero
  'player-2': { file: 'jugador-verde.glb', height: 1.8, prop: { file: 'cetro.glb', bone: 'HandR', pos: [0.36, -0.2, 0.23], rot: [7, 0, -17] } }, // rana verde, cetro
  'player-3': { file: 'jugador-amarillo.glb', height: 1.8, prop: { file: 'farol.glb', bone: 'HandL', pos: [-0.32, -0.16, 0.22] } }, // rana amarilla, farol
  // gente que llega
  'folk-young': { file: 'gente-joven.glb', height: 1.15 },
  'folk-adult': { file: 'gente-adulta.glb', height: 1.45 },
  'folk-old': { file: 'gente-mayor.glb', height: 1.3, prop: { file: 'baston-mayor.glb', bone: 'HandL', pos: [0.26, -0.2, 0.46] } },
  // los mismos, ya en el culto
  'cult-young': { file: 'culto-joven.glb', height: 1.15 },
  'cult-adult': { file: 'culto-adulto.glb', height: 1.45 },
  'cult-old': { file: 'culto-mayor.glb', height: 1.3, prop: { file: 'baston-mayor.glb', bone: 'HandL', pos: [0.26, -0.2, 0.46] } },
  veteran: { file: 'fiel.glb', height: 1.5 },    // fiel encapuchado: desde su segundo día tras unirse
  government: { file: 'gobierno.glb', height: 1.6, prop: { file: 'pergamino.glb', bone: 'HandR', pos: [0.26, -0.08, 0.24], rot: [6, 0, -20] } }, // inspector y trato
};

/** Cuánto avanza en un fotograma quien está a `d` metros de su sitio. Frena al acercarse: así no va a tirones entre dos avisos del servidor */
export const stride = (d, dt) => (d > 20 ? d : Math.min(d, dt * Math.min(4, d * 8)));

const age = (o) => o.mod?.ages?.kind ?? 'adult';
/** Qué ficha le toca a cada uno. `s` es lo que recibe la pantalla */
export const playerLook = (p) => `player-${p.slot}`;
export const followerLook = (f, s) => (stageOf(f, s) === 'rational' ? 'veteran' : `cult-${age(f)}`);
export const npcLook = (n) => (n.mod?.government ? 'government' : `folk-${age(n)}`);
