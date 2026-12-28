// Fundar la religión en la sala: nombre, votaciones y credo, un paso por pantalla. Las reglas, en server/systems/religion.js. Archivo de A.
import { CREED, FOUNDING, KINDS, NAME_MAX, SYMBOLS, ballot, creedLines, founded, say, stepOf } from '/shared/religion.js';
import { BAL, COLORS } from '/shared/config.js';
import { pathHtml } from './progress.js';

const el = (tag, cls = '', text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
const button = (cls, text, go) => { const b = el('button', cls, text); b.onclick = () => { go(b); b.blur(); }; return b; };
const ICONS = { name: '✍️', kind: '⚖️', origin: CREED.origin.icon, teach: CREED.teach.icon, after: CREED.after.icon, done: '📜' };
const ASK = { name: '¿Cómo se llama vuestra religión?', kind: '¿En qué creéis?', done: 'Vuestro credo' };

/** Desde la sala, directos al día 1 */
export function skipTutorial(send, start) { send({ tutorial: false }); start(); }

/** `send(cambio)` lo manda al servidor. Devuelve { box, update(s, me, link) } */
export function foundingCard(send, start) {
  const box = el('div', 'founding');
  // el campo del nombre se conserva siempre: así no se pierde lo que se está escribiendo
  const name = el('input'), row = el('div', 'row'), symbols = el('div', 'syms');
  name.maxLength = NAME_MAX; name.title = 'Nombre de vuestra religión';
  let timer = null, key = '', clock = null; // clock: los segundos que quedan; se cambian sin rehacer la pantalla, para no perder clics
  const flush = () => { clearTimeout(timer); timer = null; if (name.value.trim()) send({ name: name.value }); };
  name.oninput = () => { clearTimeout(timer); timer = setTimeout(flush, 300); };
  name.onchange = flush;
  name.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') { flush(); name.blur(); send({ ready: true }); } };
  row.append(name, button('dice', '🎲 Otro', () => { clearTimeout(timer); timer = null; send({ dice: true }); }));
  const marks = Object.entries(SYMBOLS).map(([id, d]) => { const b = button('', '', () => send({ symbol: id })); b.append(el('em', '', d.icon), el('small', '', d.name)); symbols.append(b); return [id, b]; });

  const people = (list) => { const w = el('div', 'who'); for (const p of list) { const n = el('span', '', `● ${p.name}`); n.style.color = COLORS[p.slot]; w.append(n); } return w; };

  function draw(s, me, link) {
    const r = s.religion, step = stepOf(r), by = r.by[step] ?? {}, opts = ballot(step), out = [];
    const bar = el('div', 'steps'); FOUNDING.forEach((id, i) => bar.append(el('i', i < r.step ? 'done' : i === r.step ? 'now' : '', i < r.step ? '✓' : ICONS[id])));
    out.push(bar, el('h1', '', ASK[step] ?? CREED[step].ask));
    if (step === 'name') out.push(el('p', '', 'Elegid entre todos el nombre y a quién vais a adorar'), row, symbols, button(by[me] ? 'go wait' : 'go', by[me] ? 'Listo ✓' : '¡Nos gusta! (Enter)', () => { flush(); send({ ready: true }); }));
    if (opts) {
      const cards = el('div', 'cards');
      Object.entries(opts).forEach(([id, o], i) => {
        const b = button(by[me] === id ? 'me' : '', '', () => send({ vote: id }));
        b.append(el('kbd', '', i + 1), el('em', '', o.icon), el('b', '', o.name), el('small', '', o.text), people(s.players.filter((p) => by[p.id] === id))); cards.append(b);
      });
      out.push(el('p', '', s.players.length > 1 ? 'Votad con 1, 2 o 3. Gana lo más votado; si hay empate, a suertes' : 'Elige con 1, 2 o 3'), cards);
    }
    if (step === 'done') {
      const k = KINDS[r.kind], creed = el('div', 'creed');
      for (const o of [{ icon: k.icon, line: `${k.name}.`, text: k.text }, ...creedLines(s)]) { const q = el('div'); q.append(el('em', '', o.icon), el('b', '', o.line), el('small', '', o.text)); creed.append(q); }
      const path = el('div'); path.innerHTML = pathHtml(s);
      out.push(el('p', 'cult', `${SYMBOLS[r.symbol].icon} ${r.name}`), creed, el('p', 'aim', `🎯 Juntad ${BAL.dayGoals.at(-1)} de fe en ${BAL.dayGoals.length} días y ${say('{dios}', s)} existirá`), el('p', '', `Jugadores: ${s.players.length}/4`), people(s.players),
        ...(r.tutorial ? [button('go', '🎓 Empezar con tutorial (Enter)', start), button('go soft', '⏭ Saltar tutorial (X)', () => skipTutorial(send, start))]
          : [button('go', 'Empezar (Enter)', start), button('link', '🎓 Con tutorial', () => send({ tutorial: true }))]));
      if (link) out.push(button('go soft', 'Copiar enlace', (b) => navigator.clipboard.writeText(link).then(() => { b.textContent = '¡Copiado!'; }, () => { b.textContent = link; })));
      out.push(button('link', 'Fundar otra', () => send({ again: true })), path);
    } else {
      const left = s.players.filter((p) => by[p.id] === undefined), foot = el('div', 'foot');
      clock = el('b');
      foot.append(el('span', '', !left.length ? '¡Decidido!' : left.length < s.players.length ? `Falta: ${left.map((p) => p.name).join(', ')}` : `Jugadores: ${s.players.length}/4`), ...(left.length && left.length < s.players.length ? [clock] : []));
      if (link) foot.append(button('link', '🔗 Copiar enlace', (b) => navigator.clipboard.writeText(link).then(() => { b.textContent = '¡Copiado!'; }, () => { b.textContent = link; })));
      foot.append(button('link', '🎲 Todo al azar', () => send({ random: true }))); out.push(foot);
    }
    box.replaceChildren(...out);
  }
  return {
    box,
    update(s, me, link) {
      const r = s.religion;
      if (document.activeElement !== name && !timer && name.value !== r.name) name.value = r.name; // no pisar a quien escribe
      for (const [id, b] of marks) b.className = r.symbol === id ? 'me' : '';
      const { t, name: written, ...rest } = r, k = JSON.stringify([rest, founded(r) && written, s.players.map((p) => [p.id, p.name]), link]);
      if (clock && r.t !== null) clock.textContent = `${Math.ceil(r.t)} s`;
      if (k === key) return;
      const typing = document.activeElement === name, at = name.selectionStart;
      key = k; draw(s, me, link);
      if (typing && name.isConnected) { name.focus(); name.setSelectionRange(at, at); }
    },
  };
}
