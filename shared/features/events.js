// Imprevistos: uno distinto cada día, anunciado al amanecer. Archivo de A.
import { PARTS } from '../balance.js';

export const EVENTS = {
  plague: { icon: '🐛', name: 'Plaga de orugas', text: 'El huerto crece a la mitad de velocidad', paper: 'Las orugas, principales sospechosas de la crisis del nabo' },
  market: { icon: '🎪', name: 'Día de mercado', text: 'En la plaza os pagan el doble', paper: 'Furor en el mercado: se agotan las túnicas y la dignidad' },
  trip: { icon: '🚌', name: 'Excursión', text: 'A media jornada llegan turistas a rezar', paper: 'Un autobús de turistas confunde el templo con un bufé' },
  heat: { icon: '🔥', name: 'Ola de calor', text: 'La comida se quema el doble de rápido', paper: 'Ola de calor: una olla confiesa haberse quemado sola' },
  leak: { icon: '🌧️', name: 'Goteras', text: 'Salen manchas el doble de rápido', paper: 'Las goteras del templo, declaradas agua bendita' },
};
export const TRIP = { people: 4, at: 0.5 }; // turistas y cuándo llegan (parte de la jornada que queda)

const is = (g, k) => g.mod.events?.now === k;
export default {
  // mod.events: { now: el de hoy, seen: los que ya han salido, came: si ya han llegado los turistas }
  start(g) { g.mod.events = { now: null, seen: [], came: false }; },
  dawn(g) {
    const m = g.mod.events, left = Object.keys(EVENTS).filter((k) => !m.seen.includes(k));
    m.now = left[Math.floor(g.rng() * left.length)] ?? null; m.came = false;
    if (m.now) m.seen.push(m.now);
    g.mod.market = m.now === 'market' ? 2 : 1;
  },
  tick(g) {
    const m = g.mod.events;
    if (m.now !== 'trip' || m.came || g.time > PARTS.work.time * TRIP.at) return;
    // temple.js los deja pasar según haya sitio para rezar
    m.came = true; g.mod.temple.extra = TRIP.people; g.mod.temple.next = 0; g.emit('trip');
  },
  grow: (st, g) => (is(g, 'plague') ? 0.5 : 1),
  burn: (st, g) => (is(g, 'heat') ? 2 : 1),
  stain: (g) => (is(g, 'leak') ? 2 : 1),
};
