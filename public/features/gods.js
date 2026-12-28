// Muchos dioses: pantalla. Menú al amanecer y el dios de hoy. Archivo de A.
import { GODS, godOf } from '../../shared/features/gods.js';

export default {
  menu(s, me) {
    if (s.phase !== 'play' || s.part !== 'dawn' || s.religion.kind !== 'many') return null;
    const { by, last } = s.mod.gods; if (by[me.id]) return null; // ya ha votado: deja sitio al menú de los roles
    const votes = (id) => Object.values(by).filter((v) => v === id).length;
    return {
      cards: true, title: '¿Qué dios os ayuda hoy?',
      options: Object.entries(GODS).filter(([id]) => id !== last)
        .map(([id, d]) => ({ id, icon: d.icon, name: d.name, text: d.text + (votes(id) ? ` · ${'🙋'.repeat(votes(id))}` : ''), on: by[me.id] === id })),
    };
  },
  hud(s) { const d = GODS[godOf(s)]; return d && s.part !== 'dawn' ? `${d.icon} ${d.name}<br><small>${d.text}</small>` : ''; },
};
