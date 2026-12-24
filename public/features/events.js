// Imprevistos: pantalla. Anuncio al amanecer y recordatorio durante la jornada. Archivo de A.
import { EVENTS } from '../../shared/features/events.js';
import { STATIONS } from '../../shared/tasks.js';
import { roomOf } from '../../shared/rooms/index.js';

const altar = STATIONS.find((s) => s.type === 'altar');
let trip = 0; // segundos que queda el aviso de los turistas
export default {
  hud(s) { const e = s.part === 'work' && EVENTS[s.mod.events?.now]; return e ? `${e.icon} ${e.name}<br><small>${trip > 0 ? '¡Ya están entrando al templo!' : e.text}</small>` : ''; },
  event(e) { if (e.k === 'trip') trip = 12; },
  draw({ s, sign, me, dt }) {
    trip -= dt;
    const e = s.part === 'dawn' && EVENTS[s.mod.events?.now];
    if (e && roomOf(me).id === 'temple') sign('event', `<div class="bub"><span style="font-size:38px">${e.icon}</span><br>${e.name}<br><small>${e.text}</small></div>`, altar.x, 4.2, altar.z);
  },
};
