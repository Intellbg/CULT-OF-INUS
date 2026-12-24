// Duda: pantalla. Barra durante el día y explicación por la noche. Tarea A3.
const bar = (v) => `<div class="bar" style="width:110px"><b style="width:${v}%;background:${v >= 60 ? '#EF5350' : '#FFC857'}"></b></div>`;

export default {
  hud(s) { const d = s.mod.doubt; return d?.now ? `🤨 Duda ${d.now}%${bar(d.now)}` : ''; },

  night(s) {
    const d = s.mod.doubt;
    if (!d || (!d.now && !d.last)) return '';
    const change = d.last > 0 ? `<span class="r">sube ${d.last} por no llegar a la meta</span>` : d.last < 0 ? `<span class="g">baja ${-d.last} por cumplir la meta</span>` : '';
    return `🤨 Duda ${d.now}% ${change}${bar(d.now)}<small>Al 100% se acaba el culto</small>`;
  },
};
