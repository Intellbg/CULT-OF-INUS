// Panel del equipo: quién está en cada zona. Tarea C6.
import { COLORS } from '../../shared/balance.js';
import { roomOf } from '../../shared/rooms/index.js';
import { esc } from '../text.js';

export default {
  hud(s, me) {
    if (!s) return '';
    return s.players.map((p) => {
      const r = roomOf(p);
      return `<div style="display:flex;gap:8px;justify-content:space-between;white-space:nowrap"><span style="color:${COLORS[p.slot]};overflow:hidden;text-overflow:ellipsis">${p.id === me.id ? '▸' : '●'} ${esc(p.name)}</span><small>${r.icon} ${r.name}</small></div>`;
    }).join('');
  },
};
