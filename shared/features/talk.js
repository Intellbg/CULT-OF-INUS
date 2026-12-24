// Convertir con comida y charla: reglas. Quien tiene hambre come primero; después se le dice una frase, y solo una le convence. Tarea B10.
// Quien crea a la persona (temple.js, town.js) llama a meet(), pone `on` a true cuando ya se le puede hablar y mira `end` para saber que ha terminado.
import { say } from '../religion.js';
import { offer, shuffle } from './promises.js';
import { extraFaith, levelOf } from './roles.js';

export const TALK = {
  reach: 1.7,        // a qué distancia se le puede hablar
  offend: -1,        // fe que se pierde al fallar
  trial: 0,        // con La Gran Prueba, con qué frecuencia no le vale ni la frase buena
  money: [2, 5],     // lo que deja si el culto está lleno
};
// carácter: en qué se nota y qué frases le convencen. Para añadir frases, una línea más y ya sale
export const TYPES = {
  scared: { icon: '👀💦', name: 'Miedoso', lines: [
    '{Dios} vigila tu puerta toda la noche. Y tu nevera.', 'Con nosotros, los truenos piden perdón.',
    'Tenemos una manta oficial. Los monstruos la respetan.', 'Aquí nadie te llamará por teléfono sin avisar.'] },
  greedy: { icon: '🪙', name: 'Interesado', lines: [
    'Apúntate hoy y te llevas un llavero gratis.', 'La salvación está de oferta: dos por uno.',
    'Hay merienda gratis. Todos los días.', 'El primer mes de eternidad no se paga.'] },
  smart: { icon: '🤓', name: 'Listillo', lines: [
    'El 97% de los estudios que hemos hecho nosotros nos dan la razón.', 'Está demostrado: creer quema 40 calorías por hora.',
    '{Dios} sale en una gráfica con dos ejes y todo.', 'Nueve de cada diez expertos asienten si los miras fijamente.'] },
  lazy: { icon: '💤', name: 'Vago', lines: [
    'Se puede rezar tumbado. De hecho, se recomienda.', 'Nuestro único madrugón es a las doce.',
    'Tú siéntate, que ya se cansa {dios} por ti.', 'El paraíso tiene ascensor y mando a distancia.'] },
};

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const any = (g, n) => Math.floor(g.rng() * n);
export const isFull = (s) => s.followers.length >= s.seats;
export const lineOf = (l, s) => say(TYPES[l.kind].lines[l.n], s);

/** Le da carácter a alguien y prepara sus tres frases: la buena y dos de otros caracteres */
export function meet(g, n) {
  const kinds = Object.keys(TYPES), kind = kinds[any(g, kinds.length)];
  const lines = shuffle(g, [kind, ...shuffle(g, kinds.filter((k) => k !== kind)).slice(0, 2)]).map((k) => ({ kind: k, n: any(g, TYPES[k].lines.length) }));
  // on: se le puede hablar · end: '' o el icono con que se va
  n.mod.talk = { kind, lines, on: false, end: '' };
}
/** La persona más cercana con la que se puede hablar. `hungry`: buscar a las que antes tienen que comer. Vale para la partida y para la pantalla */
export function near(p, s, hungry = false) {
  if (s.phase !== 'play' || s.part !== 'work') return null;
  return s.npcs.filter((n) => n.mod?.talk?.on && !!n.hungry === hungry && dist(n, p) < TALK.reach).sort((a, b) => dist(a, p) - dist(b, p))[0] ?? null;
}

export default {
  // id: '<persona>-<número de frase>'
  pick(p, id, g) {
    const [who, i] = id.split('-').map(Number), n = g.npcs.find((q) => q.id === who), t = n?.mod.talk, line = t?.lines[i];
    if (!line || line.bad || !t.on || n.hungry || !g.live || g.part !== 'work' || dist(n, p) > TALK.reach + 0.6) return; // un poco más de margen, por el retraso de la red
    const react = (e) => g.emit('emote', n, { id: n.id, e });
    // con Labia, nivel 2, la primera frase mala no cuenta
    if (line.kind !== t.kind && levelOf(p, 'talk') >= 2 && !t.again) { t.again = true; line.bad = true; react('🤨 ¿Cómo dices?'); return; }
    t.on = false;
    if (line.kind !== t.kind || (g.has('trial') && g.rng() < TALK.trial)) {
      const almost = line.kind === t.kind; // acertó: se va, pero sin castigo
      react(almost ? '🤷 Casi me convences' : '😤 ¡Qué tontería!');
      if (!almost) g.addFaith(TALK.offend, n);
      t.end = almost ? '🤷' : '😤';
    } else if (isFull(g)) {
      const [from, to] = TALK.money, v = from + any(g, to - from + 1);
      g.money += v; g.emit('coin', n, { v }); t.end = '💰';
    } else {
      g.npcs = g.npcs.filter((q) => q !== n); n.mod = { ages: n.mod.ages }; // lo que era por la calle ya no cuenta
      g.convert(n, p);
      const f = g.followers.find((q) => q.id === n.id);
      if (!f) return;
      if (extraFaith(p)) g.addFaith(extraFaith(p), f, p);
      offer(g, p, f); // ahora toca prometerle algo
    }
  },
};
