// Roles y habilidades: pantalla. Menús del amanecer y de la noche, y lo que llevas elegido. Tarea B13.
import { ROLES, SKILLS, choosing, levelOf, roleOf } from '../../shared/features/roles.js';
import { esc } from '../text.js';

const learnt = (me) => Object.entries(SKILLS).filter(([id]) => levelOf(me, id)).map(([id, k]) => `${k.icon} ${k.name}${levelOf(me, id) > 1 ? ' II' : ''}`).join(' · ');

export default {
  menu(s, me) {
    const what = choosing(me, s);
    if (what === 'role') {
      const who = (id) => s.players.filter((p) => p.id !== me.id && roleOf(p) === id).map(({ name, slot }) => ({ name, slot }));
      return { cards: true, title: 'Tu papel de hoy', text: 'Repartíos: vale solo para este día', options: Object.entries(ROLES).map(([id, r]) => ({ id: `role-${id}`, icon: r.icon, name: r.name, text: r.text, who: who(id) })) };
    }
    if (what === 'skill') {
      return { cards: true, title: 'Aprende una habilidad', text: 'Es solo tuya y dura toda la partida', options: Object.entries(SKILLS).map(([id, k]) => {
        const n = levelOf(me, id), o = { id: `skill-${id}`, icon: k.icon, name: k.name, pips: [n, k.levels.length] };
        return n < k.levels.length ? { ...o, text: k.levels[n], next: k.levels[n + 1] && `Después: ${k.levels[n + 1]}` } : { ...o, off: 'Ya la dominas' };
      }) };
    }
    return null;
  },

  hud(s, me) {
    const r = ROLES[roleOf(me)], list = learnt(me);
    if (!r && !list) return '';
    return [r && `${r.icon} ${esc(me.name)}, ${r.name}<br><small>${r.text}</small>`, list && `<small>${list}</small>`].filter(Boolean).join('<br>');
  },
  night: (s, me) => (learnt(me) ? `🎓 Sabes: ${learnt(me)}` : ''),
};
