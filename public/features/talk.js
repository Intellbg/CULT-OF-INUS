// Convertir con comida y charla: pantalla. El carácter se deja ver a ratos y las frases salen en un menú al acercarse. Tarea B10.
import { hasPower } from '../../shared/features/soups.js';
import { roleOf } from '../../shared/features/roles.js';
import { pending } from '../../shared/features/promises.js';
import { TYPES, isFull, lineOf, near } from '../../shared/features/talk.js';

const BLINK = { every: 4, show: 1.2 }; // segundos: cada cuánto se le nota el carácter y cuánto dura
let clear = false; // con el poder de la seta (C13) o el rol de Marketing (B13) se ve siempre

export default {
  npc(n) {
    const t = n.mod?.talk;
    if (!t?.on) return '';
    const { icon, name } = TYPES[t.kind];
    if (clear) return `<div class="bub">${icon} <small>${name}</small></div>`;
    return (performance.now() / 1000 + n.id * 1.3) % BLINK.every < BLINK.show ? `<span style="font-size:20px">${icon}</span>` : '';
  },

  menu(s, me) {
    const n = near(me, s);
    if (!n || pending(me, s)) return null; // primero, lo que tenga que prometer
    return {
      title: `💬 ¿Qué le dices a ${n.name}?`,
      text: isFull(s) ? 'No queda sitio en el culto: si aciertas, dejará unas monedas' : 'Fíjate en qué se le nota: solo una frase le convence',
      options: n.mod.talk.lines.map((l, i) => ({ id: `${n.id}-${i}`, icon: '💬', name: lineOf(l, s), off: l.bad ? 'Esa no le ha gustado' : '' })),
    };
  },

  draw({ s, me, sign }) {
    clear = hasPower(me, 'mushroom') || roleOf(me) === 'marketing';
    const n = near(me, s, true);
    if (n) sign('talk-hungry', '<div class="bub"><small>Con hambre no escucha: dale un plato</small></div>', n.x, 3.3, n.z);
  },
};
