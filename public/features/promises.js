// Mentiras que recordar: pantalla. Menú para prometer, anuncio de unos segundos y pregunta de otro día. Tarea B12.
// Lo prometido no se vuelve a enseñar en ningún sitio: el juego es acordarse.
import { room } from '../../shared/rooms/index.js';
import { PROMISES, PROMISE, asker, canAnswer, pending } from '../../shared/features/promises.js';

const SHOW = 6000; // milisegundos que se ve el anuncio
let news = []; // { text, until }
const options = (what, list) => list.map((i) => ({ id: `${what}-${i}`, icon: PROMISES[i].icon, name: PROMISES[i].text }));

export default {
  menu(s, me) {
    const q = pending(me, s);
    if (q) return { title: `📜 ¿Qué le prometes a ${q.name}?`, text: 'Otro día preguntará qué fue: ¡acordaos todos!', options: options('say', q.opts) };
    if (!canAnswer(me, s)) return null;
    return { title: `❓ ${asker(s).name}: «¿Qué me prometisteis?»`, text: 'Solo hay un intento', options: options('ans', s.mod.promises.ask.opts) };
  },

  event(e) { if (e.k === 'promise') news.push({ text: `📜 A ${e.n} le habéis prometido:<br>«${PROMISES[e.i].text}»`, until: performance.now() + SHOW }); },

  // el anuncio sale encima de cada jugador, esté en la zona que esté
  draw({ me, sign }) {
    news = news.filter((n) => n.until > performance.now());
    if (news.length) sign('promise', `<div class="bub"><small>${news.map((n) => n.text).join('<br>')}</small></div>`, me.x, 4, me.z);
  },

  follower(f, s) {
    if (asker(s)?.id !== f.id) return '';
    return `<div class="bub">❓</div><div class="bar"><b style="width:${Math.max(0, Math.round(s.mod.promises.ask.t / PROMISE.wait * 100))}%"></b></div>`;
  },
  hud(s) { const f = asker(s); return f ? `❓ ${f.name} pregunta qué le prometisteis<br><small>Id a ${room('temple').icon} ${room('temple').name} · ${Math.ceil(s.mod.promises.ask.t)} s</small>` : ''; },
};
