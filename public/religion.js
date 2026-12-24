// Elegir la religión en la sala: nombre, símbolo y tipo de fe. Archivo de A.
import { SYMBOLS, KINDS, NAME_MAX } from '/shared/religion.js';

const el = (tag, cls, text = '') => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };

/** `send(cambio)` lo manda al servidor. Devuelve { box, update(s, me) } */
export function religionCard(send) {
  const box = el('div', 'faith'), name = el('input', ''), dice = el('button', 'dice', '🎲'), row = el('div', 'row');
  name.maxLength = NAME_MAX; name.title = 'Nombre de vuestra religión'; dice.title = 'Otro nombre';
  let timer;
  const flush = () => { clearTimeout(timer); timer = null; if (name.value.trim()) send({ name: name.value }); };
  name.oninput = () => { clearTimeout(timer); timer = setTimeout(flush, 300); };
  name.onchange = flush;
  name.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') name.blur(); };
  dice.onclick = () => { clearTimeout(timer); timer = null; send({ dice: true }); dice.blur(); };
  row.append(name, dice);
  const symbols = el('div', 'syms'), kinds = el('div', 'kinds');
  const buttons = (into, data, field, make) => Object.entries(data).map(([id, d]) => {
    const b = make(d); b.onclick = () => { send({ [field]: id }); b.blur(); }; into.append(b); return [id, b];
  });
  const sy = buttons(symbols, SYMBOLS, 'symbol', (d) => { const b = el('button', '', d.icon); b.title = d.name; return b; });
  const ki = buttons(kinds, KINDS, 'kind', (d) => { const b = el('button', ''); b.append(el('b', '', `${d.icon} ${d.name}`), el('i', ''), el('small', '', d.text)); return b; });
  box.append(el('p', '', 'Vuestra religión'), row, symbols, kinds);
  return {
    box,
    update(s, me) {
      const r = s.religion;
      if (document.activeElement !== name && !timer && name.value !== r.name) name.value = r.name; // no pisar a quien escribe
      for (const [id, b] of sy) b.className = r.symbol === id ? 'on' : '';
      for (const [id, b] of ki) {
        b.className = (r.kind === id ? 'on ' : '') + (r.by[me] === id ? 'me' : '');
        b.children[1].textContent = ' ' + '🙋'.repeat(s.players.filter((p) => r.by[p.id] === id).length);
      }
    },
  };
}
