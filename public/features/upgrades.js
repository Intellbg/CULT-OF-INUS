// Tienda de herramientas: pantalla. El puesto, su menú y lo que ya tenéis. Tarea C14.
import { costOf } from '../../shared/religion.js';
import { TOOLS, UPGRADES, atTools, owns } from '../../shared/features/upgrades.js';

let stand = null;
function make(M) {
  const { x, z, w, d } = TOOLS, g = M.box(w - 0.1, 0.7, d - 0.1, '#5f7fa8', x, 0.35, z);
  g.add(M.box(w, 0.16, d, '#FFF1D0', 0, 0.35, 0), M.box(w, 0.14, 0.7, '#5f7fa8', 0, 1.4, -0.2));
  for (const s of [-1, 1]) g.add(M.cyl(0.05, 0.05, 1, '#a8693f', s * (w / 2 - 0.15), 0.9, -0.4));
  // martillo y olla de muestra
  const handle = M.cyl(0.04, 0.04, 0.5, '#a8693f', -0.35, 0.48, 0.2); handle.rotation.z = Math.PI / 2;
  g.add(handle, M.box(0.16, 0.16, 0.34, '#7c8796', -0.6, 0.5, 0.2), M.cyl(0.24, 0.19, 0.26, '#3a3350', 0.4, 0.56, 0.15));
  return g;
}

export default {
  menu(s, me) {
    if (!atTools(me, s)) return null;
    const left = Object.entries(UPGRADES).filter(([id]) => !owns(s, id));
    if (!left.length) return null;
    return {
      title: '🔧 Herramientas', text: 'Para todo el grupo y toda la partida',
      options: left.map(([id, u]) => ({ id, icon: u.icon, name: u.name, text: u.text, price: costOf(s, u.price), off: s.money < costOf(s, u.price) ? 'No hay dinero' : '' })),
    };
  },

  hud(s) {
    const list = Object.keys(UPGRADES).filter((id) => s && owns(s, id));
    return list.length ? `🔧 ${list.map((id) => UPGRADES[id].icon).join(' ')}` : '';
  },

  draw({ s, scene, M, sign }) {
    if (!stand) scene.add(stand = make(M));
    sign('tools', `<i>🔧 Herramientas${Object.keys(UPGRADES).every((id) => owns(s, id)) ? '<br>Ya lo tenéis todo' : ''}</i>`, TOOLS.x, 2.5, TOOLS.z);
  },
};
