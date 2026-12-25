// El ritual: pantalla. Cartel sobre la estatua con lo que pide y menú de gestos. Archivo de A.
import { GESTURES, RITUAL, ROUNDS } from '../../shared/features/ritual.js';
import { STATIONS } from '../../shared/tasks.js';
import { say } from '../../shared/religion.js';

const altar = STATIONS.find((s) => s.type === 'altar');
const ask = (m) => {
  const g = GESTURES[m.ask];
  return { do: [g.icon, `¡${g.name}!`], not: [`🚫${g.icon}`, `¡Cualquiera MENOS ${g.name.toLowerCase()}!`], same: ['🤝', '¡Todos EL MISMO! Poneos de acuerdo'] }[ROUNDS[m.n]];
};
export default {
  menu(s, me) {
    const m = s.part === 'ritual' && s.mod.ritual;
    if (!m || m.show || !m.who?.includes(me.id)) return null;
    return { title: `${m.n + 1}/${ROUNDS.length} · ${ask(m).join(' ')}`, options: m.order.map((id) => ({ id, ...GESTURES[id], on: m.by[me.id] === id })) };
  },
  draw({ s, sign }) {
    if (s.phase !== 'play' || s.part !== 'ritual' || !s.stations.some((q) => q.type === 'altar' && q.n)) return;
    const m = s.mod.ritual;
    const h = !m ? '🌇 <small>¡Todos junto a la estatua!</small>'
      : m.show ? `${m.show[0] === m.show[1] ? '🎉' : m.show[0] ? '😅' : '🙈'} <small>${m.show[0]} de ${m.show[1]}</small>`
        : `<span style="font-size:36px">${ask(m)[0]}</span><br><small>${ask(m)[1]}</small>`;
    sign('ritual', `<div class="bub">${h}</div>${m && !m.show ? `<div class="bar"><b style="width:${m.t / RITUAL.round * 100}%;background:#FFC857"></b></div>` : ''}`, altar.x - 3.1, 1.6, altar.z); // a un lado de la estatua: encima lo tapa el reloj
  },
  hud: (s) => (s.part === 'ritual' && s.mod.ritual ? say('🙇 {Dios} os está mirando', s) : ''),
};
