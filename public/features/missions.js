// Encargos del día: pantalla. Lista siempre a la vista, a la izquierda, y aviso al cumplir uno. Las reglas, en shared/features/missions.js. Archivo de A.
import { MISSIONS, allMoney, dayTitle, prizeOf } from '../../shared/features/missions.js';

export default {
  hud(s) {
    const m = !s.mod.tutorial && ['dawn', 'work'].includes(s.part) && s.mod.missions;
    if (!m) return '';
    const next = m.list.find((q) => q.n < q.need);
    return `<div class="quests"><b>🎯 ${dayTitle(s)}</b>${m.list.map((q) => {
      const { icon, text, how } = MISSIONS[q.id], ok = q.n >= q.need;
      return `<div class="${ok ? 'ok' : ''}"><i>${ok ? '✅' : icon}</i><span>${text(q.need)}${ok || q.need === 1 ? '' : ` <u>${q.n}/${q.need}</u>`}${q === next ? `<small>${how}</small>` : ''}</span></div>`;
    }).join('')}<small class="prize">${next ? `Cada uno: +${prizeOf(s)} fe<br>Los tres: +${allMoney(s)} $` : '¡Todo cumplido por hoy!'}</small></div>`;
  },
  night(s) {
    const m = s.mod.missions;
    return m ? `🎯 Encargos ${m.list.filter((q) => q.n >= q.need).length}/${m.list.length}<br><small>${m.list.map((q) => (q.n >= q.need ? '✅' : '❌') + MISSIONS[q.id].icon).join(' ')}</small>` : '';
  },
};
