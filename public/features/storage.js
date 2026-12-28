// Nevera y caja: pantalla. Los muebles, lo que hay en la caja a la vista y el menú para sacar. Tarea C16.
import { ITEMS, PLANTS } from '../../shared/tasks.js';
import { STORES, inside, isThere, openStore, spaceOf, toPick } from '../../shared/features/storage.js';
import { LOOKS } from '../looks/index.js';

let made = null; // { crate, fridge, slots }
function make(scene, M) {
  const at = (o, ...parts) => { const g = M.box(o.w, 0.02, o.d, '#4a3427', o.x, 0.02, o.z); g.add(...parts); scene.add(g); return g; };
  const { fridge: f, chest: c } = STORES;
  // hasta comprar la nevera, en su sitio hay una caja de nabos de adorno
  const crate = at(f, M.box(1.3, 0.8, 1.1, '#a8693f', 0, 0.4, 0), M.box(1.05, 0.1, 0.85, '#5a3a2b', 0, 0.8, 0), ...[[-0.3, -0.15], [0.25, 0.15], [0.05, -0.2]].map(([x, z]) => M.ball(0.2, '#e27bd0', x, 0.92, z)));
  const fridge = at(f, M.box(1.2, 1.3, 1, '#dff1fb', 0, 0.66, 0), M.box(1.22, 0.05, 1.02, '#8fb8d0', 0, 0.9, 0), M.box(0.07, 0.3, 0.07, '#7c8796', 0.42, 1.08, 0.52), M.box(0.07, 0.45, 0.07, '#7c8796', 0.42, 0.55, 0.52));
  // caja del huerto, abierta por delante: cajón, postes y tejado al fondo
  const roof = M.box(c.w + 0.4, 0.14, 0.9, '#c23f3d', 0, 1.85, 0.2 - c.d / 2); roof.rotation.x = 0.35;
  if (LOOKS.garden) at(c, LOOKS.garden.chest(c));
  else at(c, M.box(c.w, 0.55, c.d, '#8a5a35', 0, 0.27, 0), M.box(c.w - 0.25, 0.1, c.d - 0.25, '#4a3427', 0, 0.54, 0), M.box(c.w, 1.5, 0.15, '#a8693f', 0, 0.95, 0.05 - c.d / 2), roof,
    ...[-1, 1].map((s) => M.box(0.16, 1.7, 0.16, '#6b432c', s * (c.w / 2 - 0.08), 0.85, 0.2 - c.d / 2)));
  return { crate, fridge, slots: Array.from({ length: c.max }, () => ({ k: null, g: null })) };
}

export default {
  menu(s, me) {
    const at = openStore(me, s);
    if (!at) return null;
    const list = inside(at, s), { icon, name } = STORES[at];
    return {
      title: `${icon} ${name}: ¿qué sacas?`,
      options: [...new Set(list)].map((k) => {
        const it = ITEMS[k], n = list.filter((q) => q === k).length;
        return { id: toPick(k), icon: it.icon, name: `${it.name[0].toUpperCase()}${it.name.slice(1)} ×${n}`, text: Object.keys(it.powers ?? {}).map((id) => `${PLANTS[id].power.icon} ${PLANTS[id].power.text}`).join(' · ') };
      }),
    };
  },

  draw({ s, scene, M, sign }) {
    made ??= make(scene, M);
    const cold = isThere('fridge', s), c = STORES.chest, list = inside('chest', s);
    made.fridge.visible = cold; made.crate.visible = !cold;
    made.slots.forEach((q, i) => {
      const k = list[i] ?? null;
      if (q.k === k) return;
      if (q.g) scene.remove(q.g);
      q.k = k; q.g = k && M.item(k);
      if (q.g) { q.g.scale.setScalar(0.75); q.g.position.set(c.x + ((i % 6) - 2.5) * 0.39, 0.58, c.z + (i < 6 ? -0.2 : 0.35)); scene.add(q.g); }
    });
    for (const [id, o] of Object.entries(STORES)) {
      if (!isThere(id, s)) continue;
      const n = inside(id, s).length, max = spaceOf(id, s);
      sign('store-' + id, `<i>${o.icon} ${o.name} ${n}/${max}${n >= max ? ' <span class="r">llena</span>' : ''}</i>`, o.x, id === 'chest' ? 0 : 1.8, id === 'chest' ? o.z + 1.1 : o.z);
    }
  },
};
