// Cosas rotas: pantalla. Un cartel con lo que falta para arreglarlas; main.js las dibuja torcidas.
import { isBroken } from '../../shared/features/repair.js';

export default {
  draw({ s, sign }) {
    s.stations.forEach((st, i) => {
      if (isBroken(st)) sign('broken-' + i, `<i>🔧 Roto</i>${st.mod.broken ? `<div class="bar"><b style="width:${Math.round(st.mod.broken * 100)}%"></b></div>` : ''}`, st.x, 1.5, st.z);
    });
  },
};
