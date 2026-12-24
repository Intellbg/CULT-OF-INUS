// Energía: pantalla. Barra a los pies de tu personaje mientras no esté llena, y aviso al agotarse. Tarea C4.
import { STAMINA } from '../../shared/features/stamina.js';

const WIDTH = 1.1;
let bar = null; // { back, ok, tired }
function make({ scene, M }) {
  const piece = (color, y, glow) => { const m = M.box(WIDTH, 0.05, 0.16, color, 0, y, 0, glow); m.castShadow = false; scene.add(m); return m; };
  return { back: piece('#20142f', 0.1, 0), ok: piece('#FFC857', 0.14, 0.7), tired: piece('#EF5350', 0.14, 0.7) };
}

export default {
  hud: (s, me) => (me.mod.stamina?.tired && !s.laws.includes('norun') ? '🥵 <span class="r">¡Sin aliento!</span><br>Anda un poco para volver a correr' : ''),

  draw(api) {
    const { s, me, dt } = api, e = me.mod?.stamina;
    bar ??= make(api);
    const show = !!e && e.now < STAMINA.max && !s.laws.includes('norun'), k = e ? e.now / STAMINA.max : 1;
    const x = me.x, z = me.z + 0.6, jump = !bar.back.visible || Math.abs(x - bar.back.position.x) > 3, q = jump ? 1 : Math.min(1, dt * 25); // sigue al personaje igual de suave; al cruzar una puerta, de golpe
    bar.back.position.x += (x - bar.back.position.x) * q; bar.back.position.z += (z - bar.back.position.z) * q;
    bar.back.visible = show; bar.ok.visible = show && !e.tired; bar.tired.visible = show && e.tired;
    for (const m of [bar.ok, bar.tired]) {
      m.scale.x = Math.max(0.01, k); // se vacía hacia la izquierda
      m.position.x = bar.back.position.x - WIDTH * (1 - k) / 2; m.position.z = bar.back.position.z;
    }
  },
};
