// Fichas de los personajes: qué modelo .glb usa cada uno. Solo datos, sin Three.js. Archivo de C.
//
// Para cambiar un diseño: mete el .glb en public/assets/characters/ y apunta su nombre en `file`. Nada más.
// Con `file` vacío, o si el archivo falla, se ve el dibujo de siempre (person, en models.js).
//
//   file     nombre del archivo, por ejemplo 'jugador-rojo.glb'
//   height   altura en metros: el modelo se ajusta solo, mida lo que mida, y se apoya en el suelo
//   turn     giro en grados, si sale mirando a otro lado (opcional)
//   y        subirlo o bajarlo (opcional)
//   clips    nombres de sus animaciones, si no se llaman idle, walk, carry y work: { walk: 'Armature|Andar' } (opcional)
//   prop     accesorio en la mano: { file, height, bone, pos: [x, y, z], rot: [x, y, z] } (opcional). Se esconde al trabajar o llevar algo.
//            bone: final del nombre del hueso ('RightHand'). pos en metros y rot en grados
import { stageOf } from '../shared/features/veterans.js';

export const CHARACTERS = {
  // jugadores, por su puesto (el mismo orden que COLORS)
  'player-0': { file: '', height: 1.8 }, // rana roja, bastón
  'player-1': { file: '', height: 1.8 }, // salamandra azul, caldero
  'player-2': { file: '', height: 1.8 }, // rana verde, cetro
  'player-3': { file: '', height: 1.8 }, // rana amarilla, farol
  // gente que llega
  'folk-young': { file: '', height: 1.15 },
  'folk-adult': { file: '', height: 1.45 },
  'folk-old': { file: '', height: 1.3 },
  // los mismos, ya en el culto
  'cult-young': { file: '', height: 1.15 },
  'cult-adult': { file: '', height: 1.45 },
  'cult-old': { file: '', height: 1.3 },
  veteran: { file: '', height: 1.5 },    // fiel encapuchado: desde su segundo día tras unirse
  government: { file: '', height: 1.6 }, // inspector y trato
};

const age = (o) => o.mod?.ages?.kind ?? 'adult';
/** Qué ficha le toca a cada uno. `s` es lo que recibe la pantalla */
export const playerLook = (p) => `player-${p.slot}`;
export const followerLook = (f, s) => (stageOf(f, s) === 'rational' ? 'veteran' : `cult-${age(f)}`);
export const npcLook = (n) => (n.mod?.government ? 'government' : `folk-${age(n)}`);
