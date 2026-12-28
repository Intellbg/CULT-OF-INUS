// El ensayo: pantalla. Cartel con el paso de ahora y flecha hasta el sitio, aunque esté en otra zona. Los pasos, en shared/features/tutorial.js. Archivo de A.
import { STEPS } from '../../shared/features/tutorial.js';
import { isShut } from '../../shared/features/zones.js';
import { room, roomOf } from '../../shared/rooms/index.js';
import { say } from '../../shared/religion.js';

/** La primera puerta del camino más corto entre dos zonas, sin pasar por las cerradas */
function doorTo(from, to, s) {
  const first = { [from.id]: null }, queue = [from.id];
  for (const id of queue) for (const d of room(id).doors) if (first[d.to] === undefined && !isShut(d.to, s)) { first[d.to] = first[id] ?? d; queue.push(d.to); }
  return first[to.id];
}

export default {
  /** El cartel de arriba; '' = no hay ensayo */
  panel(s) {
    const m = s.phase === 'play' && s.mod.tutorial;
    if (!m) return '';
    const q = STEPS[m.step], pips = `<div class="pips">${STEPS.map((_, i) => `<i class="${i < m.step ? 'on' : i === m.step ? 'new' : ''}"></i>`).join('')}</div>`;
    if (!q) return `<em>🎉</em><div><b>¡Ya sabéis lo básico!</b><p>${say('{Dios} ya os mira con otros ojos.', s)} Ahora empieza el día 1, con reloj.</p>${pips}</div>`;
    return `<em>${q.icon}</em><div><small>ENSAYO ${m.step + 1}/${STEPS.length} · sin prisa, no corre el reloj</small><b>${q.title}</b><p>${q.how(s)}</p>${pips}</div>`;
  },

  draw({ s, me, t, sign }) {
    const m = s.phase === 'play' && s.mod.tutorial, o = m && STEPS[m.step]?.at(s);
    if (!o) return;
    const here = roomOf(me), there = roomOf(o), up = Math.sin(t * 5) * 0.18;
    if (here === there) { sign('guide', '<div class="arrow">▼</div>', o.x, 2.5 + up, o.z); return; }
    const d = doorTo(here, there, s);
    if (d) sign('guide', `<div class="arrow">▼<small>${there.icon} Por aquí</small></div>`, here.x + d.x - d.dx * 0.5, 1.7 + up, d.z - d.dz * 0.5);
  },
};
