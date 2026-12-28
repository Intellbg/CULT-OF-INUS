// El huerto: reglas del agua (B18). Nada crece sin regar: se llena la regadera en el pozo y se riega con Espacio.
// Plantar y cosechar están en shared/tasks.js y server/systems/tasks.js (C12); la caja, en storage.js (C16).
// Regada = st.mod.wet; dura hasta que la planta está lista. El pozo corta el paso: sus medidas están también en `solids`, en shared/rooms/garden.js.
import { STATIONS, plantOf } from '../tasks.js';
import { place } from '../rooms/index.js';
import { isLocked } from './zones.js';
import { isBroken } from './repair.js';
import { valueOf } from './upgrades.js';

export const WATER = { loads: 3, fill: 1, pour: 0.7, loose: 3 }; // parcelas por regadera, segundos en llenarla y en regar, y regaderas tiradas por el suelo como mucho
/** Parcelas que da para regar una regadera llena */
export const canOf = (s) => valueOf(s, 'bucket', WATER.loads);
export const WELL = { ...place('garden', 4.6, 2.2), w: 1.3, d: 1.3 };

const ripe = (st) => !!plantOf(st) && st.grow <= 0;
/** ¿Le hace falta agua? Vale para la partida y para la pantalla */
export const isDry = (st) => st.type === 'garden' && !isBroken(st) && !st.mod?.wet && !ripe(st);
/** Parcelas que le quedan por regar con lo que lleva en la mano */
export const loadsOf = (p) => (p.held === 'can' ? p.mod?.garden?.water ?? 0 : 0);

export default {
  // mod.garden del jugador: { water: riegos que le quedan, at: lo que está haciendo, prog: de 0 a 1 }
  // el agua es de quien llenó la regadera: si la coge otro del suelo, tiene que llenarla
  player(p) { p.mod.garden = { water: 0, at: '', prog: 0 }; },

  grow: (st) => (st.mod.wet ? 1 : 0),
  // cada riego dura una cosecha
  tick(g) { for (const st of g.stations) if (st.type === 'garden' && st.mod.wet && ripe(st)) st.mod.wet = false; },

  targets(p, s) {
    const n = loadsOf(p), out = [];
    if (!p.held || (p.held === 'can' && n < canOf(s))) out.push({ ...WELL, feature: 'garden', id: 'well', verb: 'llenar la regadera' });
    if (n > 0) s.stations.forEach((st, id) => { if (isDry(st) && !isLocked(STATIONS[id], s)) out.push({ x: st.x, z: st.z, w: st.w, d: st.d, feature: 'garden', id, verb: 'regar' }); });
    return out;
  },

  work(p, o, rate, g) {
    if (o.feature !== 'garden') return;
    const m = p.mod.garden, well = o.id === 'well';
    if (m.at !== o.id) { m.at = o.id; m.prog = 0; }
    if ((m.prog += rate / (well ? WATER.fill : WATER.pour)) < 1) return;
    m.prog = 0; m.at = '';
    if (well) {
      const loose = g.items.filter((i) => i.k === 'can');
      if (!p.held && loose.length >= WATER.loose) g.items = g.items.filter((i) => i !== loose[0]); // que no se llene el suelo
      p.held = 'can'; m.water = canOf(g); g.emit('done', WELL);
      return;
    }
    const st = g.stations[o.id];
    if (!isDry(st)) return; // la acaba de regar otro
    st.mod.wet = true; g.emit('put', st);
    if (--m.water <= 0) p.held = null; // vacía, vuelve sola al pozo: quedan las manos libres
  },
};
