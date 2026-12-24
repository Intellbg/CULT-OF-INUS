// Periódico final: pantalla. La portada, al ganar o perder. Archivo de A.
import { COLORS } from '../../shared/balance.js';
import { front } from '../../shared/features/news.js';
import { symbolOf } from '../../shared/religion.js';
import { esc } from '../text.js';

export default {
  end(s) {
    const f = front(s);
    return `<div class="paper"><div class="mast">EL ECO DE LA PLAZA <small>· edición especial · ${s.mod.events?.now ? 'día ' + s.day : ''} · 1 nabo</small></div>
      <h2>${symbolOf(s).icon} ${esc(f.title)}</h2><p><i>${esc(f.lead)}</i></p>
      <div class="cols">${f.news.map((t) => `<div>${esc(t)}</div>`).join('')}</div>
      <div class="prizes">${f.prizes.map(({ p, icon, name, text }) => `<div><em>${icon}</em><b style="color:${COLORS[p.slot]}">${esc(p.name)}</b><br>${name}<br><small>${text}</small></div>`).join('')}</div></div>`;
  },
};
