// Cosas rotas: reglas. La partida empieza con la cocina y el huerto estropeados; se arreglan con Espacio y ya no se vuelven a romper.
// Roto = st.mod.broken, de 0 (sin tocar) a 1 (arreglado; entonces se borra). Mientras tanto, esa estación no hace nada.
export const REPAIR = {
  garden: { time: 3, verb: 'preparar la parcela' }, board: { time: 3, verb: 'arreglar la tabla' }, pot: { time: 4, verb: 'arreglar la olla' },
};
export const isBroken = (st) => st.mod?.broken !== undefined;

export default {
  // en la sala de práctica todo funciona; lo de las zonas cerradas se compra ya arreglado
  start(g) { if (g.live) for (const st of g.stations) if (REPAIR[st.type] && !st.zone) st.mod.broken = 0; },

  targets: (p, s) => s.stations.flatMap((st, id) => (isBroken(st) ? [{ x: st.x, z: st.z, w: st.w, d: st.d, feature: 'repair', id, verb: REPAIR[st.type].verb }] : [])),
  work(p, o, rate, g) {
    if (o.feature !== 'repair') return;
    const st = g.stations[o.id];
    if ((st.mod.broken += rate / REPAIR[st.type].time) < 1) return;
    delete st.mod.broken; g.emit('done', st);
    if (st.type === 'garden') g.plant(st, 'turnip'); // recién plantada: hay que esperar a que crezca
  },
};
