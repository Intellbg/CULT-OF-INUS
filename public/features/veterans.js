// Veteranía de los fieles: pantalla. Icono en los fervorosos y los racionales, y recuento por la noche. Tarea B5.
import { stageOf } from '../../shared/features/veterans.js';

export default {
  follower: (f, s, close) => (close && f.mod?.veterans ? `<i>${{ fervent: '🔥 Recién llegado', faithful: '🙏 Fiel', rational: '🤓 Veterano' }[stageOf(f, s)]}</i>` : ''),

  night(s) {
    const n = { fervent: 0, faithful: 0, rational: 0 };
    for (const f of s.followers) n[stageOf(f, s)]++;
    return `🔥 ${n.fervent} fervorosos · 🙏 ${n.faithful} fieles · 🤓 ${n.rational} racionales<br><small>Con los días dan menos fe, pero les dura más y ayudan mejor</small>`;
  },
};
