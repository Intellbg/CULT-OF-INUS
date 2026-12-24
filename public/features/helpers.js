// Fieles que ayudan: pantalla. Icono sobre el ayudante y cuadro para contratarlo de noche. Tarea B3.
import { HELPERS, lastDay, noHire } from '../../shared/features/helpers.js';

const bar = (v) => `<div class="bar" style="width:110px"><b style="width:${Math.round(v * 100)}%;background:#FFC857"></b></div>`;
const ICON = { work: '🧹', sleep: '💤', chase: '🐔' };
const key = '<kbd>Espacio</kbd>';

export default {
  follower(f) { const h = f.mod?.helper; return h ? `<div class="bub">${ICON[h.st]}</div> ` : ''; },

  night(s, me) {
    const m = me.mod.helpers, why = noHire(s), title = `🧹 Contratar ayudante: ${HELPERS.price}$`;
    if (!m || lastDay(s)) return '';
    if (m.want) return `<span class="g">🧹 Ayudante pedido: empieza mañana</span><br><small>Mantén ${key} para cancelar</small>${bar(m.hold / HELPERS.hold)}`;
    if (s.players.some((p) => p.mod.helpers?.want)) return '<span class="g">🧹 Un compañero ya ha pedido un ayudante</span>';
    if (why === 'max') return `🧹 Ya tenéis ${HELPERS.max} ayudantes`;
    if (why === 'nobody') return '🧹 No queda nadie libre para ayudar';
    if (why === 'money') return `${title}<br><small class="r">Os faltan ${HELPERS.price - s.money}$</small>`;
    return `${title}<br><small>Limpia las manchas, a su manera. Mantén ${key}</small>${bar(m.hold / HELPERS.hold)}`;
  },
};
