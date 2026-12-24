// Edad de los fieles: pantalla. Un icono junto a cada persona y, mientras espera en la entrada, también sus años. Tarea B4.
const ICON = { young: '🧒', adult: '🧑', old: '🧓' };

export default {
  follower(f, s, close) { const a = close && f.mod?.ages; return a ? `<i>${a.years} años</i> ` : ''; },
  visitor(v) { const a = v.mod?.ages; return a ? `<div class="bub">${ICON[a.kind]} <small>${a.years}</small></div> ` : ''; },
};
