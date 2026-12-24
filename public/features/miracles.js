// Milagros falsos: pantalla. La caja de trucos, los puestos y los carteles de cada ronda. Tarea B15.
import { room, roomOf } from '../../shared/rooms/index.js';
import { STATIONS } from '../../shared/tasks.js';
import { BOX, SHOW, TRICKS, available, crowd, running } from '../../shared/features/miracles.js';

const ALTAR = STATIONS.find((s) => s.type === 'altar');
const MARK = { ok: '✅', early: '🙈', miss: '❌' };
const END = {
  great: ['🌟', '¡MILAGRO!', 'El público llora de emoción'],
  fine: ['😅', 'Ha colado... más o menos', 'Alguien aplaude por educación'],
  bad: ['🤡', '¡Se ha visto el truco!', 'Piden que les devuelvan la fe'],
};
let box = null, discs = [];
function make({ scene, M }) {
  box = [M.box(BOX.w, 0.55, BOX.d, '#8a5a3c', BOX.x, 0.28, BOX.z), M.box(BOX.w + 0.1, 0.1, BOX.d + 0.1, '#FFC857', BOX.x, 0.6, BOX.z)];
  discs = TRICKS.map((q) => { const m = M.cyl(0.6, 0.6, 0.05, '#FFC857', q.x, 0.05, q.z, 0.5); m.castShadow = false; m.visible = false; return m; });
  scene.add(...box, ...discs);
}
const title = (r) => {
  if (r.st === 'gather') return `<div class="bub">🎩 <small>Poneos en los puestos · ${Math.ceil(r.t)} s<br>Pulsad Espacio justo cuando salga ¡AHORA!</small></div>`;
  if (r.st === 'wait') return `<div class="bub">🤫 <small>${r.n}/${SHOW.rounds} · Esperad...</small></div>`;
  if (r.st === 'now') return '<div class="bub bad top" style="font-size:44px"><b>¡AHORA!</b></div>';
  if (r.st === 'show') { const ok = r.posts.filter((q) => q.mark === 'ok').length; return `<div class="bub">${ok === r.posts.length ? '😮' : ok ? '🤨' : '🙄'} <small>${ok} de ${r.posts.length}</small></div>`; }
  const [icon, name, text] = END[r.how];
  return `<div class="bub top"><span style="font-size:38px">${icon}</span><br>${name}<br><small>${text}</small></div>`;
};

export default {
  draw(api) {
    const { s, me, sign } = api, r = running(s);
    if (!box) make(api);
    discs.forEach((m, i) => { m.visible = !!r && r.st !== 'end' && i < r.posts.length; });
    if (roomOf(me).id !== 'temple') return;
    if (!r) {
      if (available(s)) sign('miracle-box', `<i>📦 Caja de trucos${crowd(s) ? '' : `<br><small>Falta público: ${SHOW.prayers} en la entrada o ${SHOW.followers} fieles</small>`}</i>`, BOX.x, 1.2, BOX.z);
      return;
    }
    sign('miracle', title(r), ALTAR.x, 4.2, ALTAR.z);
    if (r.st !== 'end') r.posts.forEach((q, i) => sign('miracle-' + i, `<div class="bub">${MARK[q.mark] ?? TRICKS[i].icon}${r.st === 'gather' ? ` <small>${q.by === null ? TRICKS[i].name : '👍'}</small>` : ''}</div>`, TRICKS[i].x, 0, TRICKS[i].z + 0.7));
  },

  // para quien esté en otra zona
  hud(s) { const r = running(s); return r?.st === 'gather' ? `🎩 ¡Milagro en ${room('temple').icon} ${room('temple').name}!<br><small>Hacen falta ${r.posts.length} · empieza en ${Math.ceil(r.t)} s</small>` : ''; },
};
