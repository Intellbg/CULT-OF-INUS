// Marcador: pantalla. Quién ha dado más fe, por la noche y al acabar la partida. Archivo de A.
import { COLORS } from '../../shared/balance.js';
import { ranking } from '../../shared/features/score.js';
import { esc } from '../text.js';

const table = (s, when, title) => {
  const list = ranking(s, when);
  if (!list.some((q) => q.v > 0)) return '';
  return `${title}<br>${list.map(({ p, v }, i) => `<span style="color:${COLORS[p.slot]}">${['🥇', '🥈', '🥉', '🧦'][i]} ${esc(p.name)} ${v}</span>`).join(' · ')}`;
};
export default {
  night: (s) => table(s, 'day', '🏆 Fe que ha dado cada uno hoy'),
  end: (s) => table(s, 'total', '🏆 Fe que ha dado cada uno'),
};
