// El gobierno: pantalla. Menús del inspector y del trato, y avisos en el ayuntamiento y a la izquierda. Tarea B14.
import { isMeal } from '../../shared/tasks.js';
import { place, room } from '../../shared/rooms/index.js';
import { DEAL, VISIT, close, dealer, hasDeal, inspector } from '../../shared/features/government.js';

const HALL = place('town', -6.7, 0.9);
const where = (id) => `${room(id).icon} ${room(id).name}`;

export default {
  npc(n) {
    const q = n.mod?.government;
    if (!q) return '';
    if (q.st === 'leave') return `<div class="bub">${q.icon}</div>`;
    const icon = `<div class="bub">${q.st === 'deal' ? '🤝' : '🕵️'}</div>`;
    return q.st === 'come' ? icon : `${icon}<div class="bar"><b style="width:${Math.max(0, Math.round(q.t / (q.st === 'deal' ? DEAL.wait : VISIT.wait) * 100))}%"></b></div>`;
  },

  menu(s, me) {
    if (close(inspector(s), me)) {
      return {
        title: '🕵️ «Inspección. ¿Esto es una iglesia o qué es?»',
        options: [
          { id: 'pay', icon: '🧾', name: 'Pagar la multa', price: VISIT.fine, off: s.money < VISIT.fine ? 'No hay dinero' : '' },
          { id: 'show', icon: '🧽', name: 'Enseñarle la iglesia', text: `Con ${VISIT.stains} manchas o menos, os perdona; si no, ${VISIT.dirty} $` },
          { id: 'soup', icon: '🍲', name: 'Darle una sopa', text: 'Se irá encantado', off: isMeal(me.held) ? '' : 'No llevas ninguna' },
        ],
      };
    }
    if (close(dealer(s), me)) {
      return {
        title: '🤝 «Tenemos una propuesta. Discreta.»', text: 'Si no os interesa, basta con marcharse',
        options: [{ id: 'deal', icon: '💼', name: `Aceptar ${DEAL.money} $`, text: 'Pero hoy la fe que dan los fieles solos será la mitad' }],
      };
    }
    return null;
  },

  hud(s) {
    if (s.phase !== 'play' || s.part !== 'work') return '';
    const n = inspector(s), d = dealer(s);
    return [
      n && `🕵️ ¡Inspector en ${where('temple')}!<br><small>Que alguien le atienda · ${Math.ceil(n.mod.government.t)} s</small>`,
      d && `🤝 El gobierno ofrece un trato<br><small>Ayuntamiento, en ${where('town')} · ${Math.ceil(d.mod.government.t)} s</small>`,
      hasDeal(s) && '🤝 Trato hecho<br><small>Hoy los fieles dan la mitad de fe</small>',
    ].filter(Boolean).join('<br>');
  },

  draw({ s, sign }) {
    if (s.phase !== 'play' || s.part !== 'work') return;
    const text = dealer(s) ? '🤝 ¡Trato en la puerta!' : inspector(s) ? '🕵️ Hay un inspector en el templo' : hasDeal(s) ? '🤫 Aquí no ha pasado nada'
      : s.followers.length >= VISIT.followers ? '👀 Os tenemos vigilados' : '';
    if (text) sign('government', `<div class="bub"><small>${text}</small></div>`, HALL.x, 3.9, HALL.z);
  },
};
