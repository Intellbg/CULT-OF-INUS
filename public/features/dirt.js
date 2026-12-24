// Suciedad que frena: pantalla. Aviso de por qué vas lento y pompas verdes en los pies al pisar una mancha. Tarea C5.
import { isFilthy, onStain } from '../../shared/features/dirt.js';

let bubbles = null;

export default {
  hud(s, me) {
    const out = [];
    if (onStain(me, s)) out.push('🦶 <span class="r">¡Puaj! La mancha te frena</span>');
    if (isFilthy(s)) out.push('🧽 <span class="r">Iglesia muy sucia:</span> todos vais más lentos');
    return out.join('<br>');
  },

  draw({ s, scene, M, t, me }) {
    if (!bubbles) {
      bubbles = [0, 1, 2, 3].map(() => { const b = M.ball(0.1, '#6f8f35', 0, 0, 0, 0.3); b.castShadow = false; b.visible = false; scene.add(b); return b; });
    }
    const on = onStain(me, s);
    bubbles.forEach((b, i) => {
      const k = (t * 1.6 + i / 4) % 1, a = i * 1.57 + 0.6; // cada pompa sube, se encoge y vuelve a salir
      b.visible = on;
      b.position.set(me.x + Math.cos(a) * 0.45, 0.08 + k * 0.5, me.z + Math.sin(a) * 0.45); b.scale.setScalar(1 - k * 0.8);
    });
  },
};
