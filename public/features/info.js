// Panel de información: pantalla. Quién tienes al lado, qué quiere y qué hacer; con la I se abre y explica cómo funciona la zona. Tarea C21.
// Lo enseña main.js, en #info, encima de la frase de ayuda. Los números salen de las reglas: si cambian, el texto también.
import { BAL, LAW } from '../../shared/config.js';
import { room, roomOf } from '../../shared/rooms/index.js';
import { ITEMS, PLANTS, isMeal } from '../../shared/tasks.js';
import { ageOf } from '../../shared/features/ages.js';
import { DEAL, VISIT } from '../../shared/features/government.js';
import { canOf, isDry } from '../../shared/features/garden.js';
import { isHelper } from '../../shared/features/helpers.js';
import { PRAYER } from '../../shared/features/pray.js';
import { PROMISE, asker } from '../../shared/features/promises.js';
import { isBroken } from '../../shared/features/repair.js';
import { HOST, isFull, orderPrice, placeInfo } from '../../shared/features/temple.js';
import { owns, valueOf } from '../../shared/features/upgrades.js';
import { stageOf } from '../../shared/features/veterans.js';
import { BENCHES } from '../../shared/features/workshop.js';
import { DOORS, isLocked, isShut } from '../../shared/features/zones.js';
import { costOf } from '../../shared/religion.js';
import { esc } from '../text.js';

const NEAR = 3, KEEP = 0.5; // metros para fijarse en alguien, y ventaja de quien ya salía: así no parpadea entre dos
const AGE = { young: 'Joven: se cansa antes de esperar', adult: '', old: 'Mayor: aguanta más esperando' };
const STAGE = { fervent: '🔥 Recién llegado: da más fe, pero la pierde antes', faithful: '🙏 Fiel', rational: '🤓 Veterano: da menos fe, pero le dura más' };
const where = (id) => `${placeInfo(id).icon} ${placeInfo(id).name}`;
const working = (s) => s?.phase === 'play' && s.part === 'work';
/** Lo que corre la paciencia, según los dogmas: igual que en las reglas de temple.js */
const hurry = (s) => (s.laws.includes('open') ? 1.6 : 1) * (s.laws.includes('nowork') ? 0.5 : 1);

// ---------- quién está al lado ----------
let last = null;
function nearest(s, me) {
  const r = roomOf(me), far = (o) => Math.hypot(o.x - me.x, o.z - me.z) - (o.id === last ? KEEP : 0);
  const list = [...s.followers.map((o) => ({ o, fiel: true })), ...s.npcs.map((o) => ({ o, fiel: false }))].filter(({ o }) => roomOf(o) === r && far(o) < NEAR);
  const one = list.sort((a, b) => far(a.o) - far(b.o))[0] ?? null;
  last = one?.o.id ?? null;
  return one;
}

// ---------- qué quiere y qué hacer ----------
// cada ficha: { want: qué quiere, todo: qué hacer, bar: [texto, de 0 a 1] }
const pots = (s) => s.stations.filter((q) => q.type === 'pot' && !isLocked(q, s));
function soup(s, me) {
  if (isMeal(me.held)) return 'Deja la sopa en la mesa grande';
  if (pots(s).some((q) => isMeal(q.item))) return 'Hay sopa hecha: coge un plato de la olla y déjalo en la mesa grande';
  if (pots(s).every(isBroken) || s.stations.some((q) => q.type === 'board' && isBroken(q))) return 'Arregla antes la tabla y la olla: mantén Espacio al lado';
  if (pots(s).some((q) => q.item && q.item !== 'burnt')) return 'La sopa se está haciendo: espera junto a la olla';
  return 'Haz sopa: nabo del huerto → tabla → olla → mesa grande';
}
function order(k, me) {
  if (me.held === k) return 'Mantén Espacio a su lado para dárselo';
  if (k === 'candle') return 'Haz una vela: coge cera, llévala a la fábrica de velas y tráesela en la mano';
  return `Lleva ${BENCHES[k].from} al banco, mantén Espacio y dale su ${ITEMS[k].name}`;
}
function guestCard(n, s, me) {
  const t = n.mod.temple, bar = ['Paciencia', t.t / t.max, `${Math.max(0, Math.ceil(t.t / hurry(s)))} s`];
  switch (t.st) {
    case 'come': return { want: t.tried.length ? 'Vuelve a la entrada: no era su sitio' : 'Está llegando', todo: 'Espera a que se pare y habla con esta persona' };
    case 'wait': return {
      want: `«${esc(t.line)}»${t.tried.length ? `<br><small>No era: ${t.tried.map(where).join(', ')}</small>` : ''}`, bar,
      todo: Math.hypot(n.x - me.x, n.z - me.z) < HOST.reach ? 'Adivina qué quiere y elige su sitio en el menú de la derecha' : 'Acércate más para elegir adónde mandarla',
    };
    case 'go': return { want: `Va hacia ${where(t.dest)}`, todo: 'Que alguien vaya allí: si has acertado, habrá que atenderla' };
    case 'oops': return { want: 'Este no era su sitio', todo: 'Nada: vuelve sola a la entrada. Allí, prueba con otra zona' };
    case 'join': return isFull(s) ? { want: 'Está contenta, pero el culto está lleno', todo: 'Nada: dejará unas monedas. Para que quepan más, comprad sitios en la plaza' } : { want: 'Está contenta', todo: 'Nada: va a unirse al culto' };
    case 'leave': return { want: 'Se marcha', todo: 'Ya no se puede hacer nada' };
  }
  const job = {
    kitchen: () => [t.crave ? `Se le antoja sopa de ${PLANTS[t.crave].name} ${PLANTS[t.crave].icon}: da más fe y ${HOST.crave.money} $. Otra también le vale` : 'Quiere una sopa 🍲', soup(s, me)],
    garden: () => ['Quiere sentirse útil', 'Mantén Espacio a su lado: os regará las parcelas secas'],
    workshop: () => [`Quiere: ${ITEMS[t.order].icon} ${ITEMS[t.order].name} · paga ${orderPrice(t.order)} $`, order(t.order, me)],
    school: () => ['Quiere que le aclaren sus dudas', 'Mantén Espacio a su lado: la clase vale para todos los que estén sentados'],
  }[t.want]();
  return { want: job[0], todo: job[1], bar };
}
function officialCard(n) {
  const q = n.mod.government;
  if (q.st === 'come' || q.st === 'leave') return { title: '🕵️ Inspector', want: q.st === 'come' ? 'Viene a mirar cómo tenéis el templo' : 'Se marcha', todo: q.st === 'come' ? 'Limpia manchas mientras llega' : 'Nada más' };
  const bar = ['Paciencia', q.t / (q.st === 'deal' ? DEAL.wait : VISIT.wait), `${Math.max(0, Math.ceil(q.t))} s`];
  if (q.st === 'deal') return { title: '🤝 Alguien del gobierno', want: `Os da ${DEAL.money} $, pero hoy los fieles darán la mitad de fe`, todo: 'Acércate y acepta en el menú, o ignora la oferta', bar };
  return { title: '🕵️ Inspector', want: `Quiere una multa de ${VISIT.fine} $, ver el templo limpio o una sopa`, todo: `Acércate y elige en el menú. Si nadie va, perdéis ${VISIT.ignored} $ y fe`, bar };
}
function followerCard(f, s) {
  const bar = ['Su fe', f.zeal / 100, `${f.zeal}%`];
  if (asker(s)?.id === f.id) return { want: '¿Qué le prometisteis?', todo: 'Acércate y elige la respuesta. Solo hay un intento', bar: ['Espera', s.mod.promises.ask.t / PROMISE.wait, `${Math.ceil(s.mod.promises.ask.t)} s`] };
  if (isHelper(f)) return { want: 'Hoy trabaja para vosotros: limpia manchas', todo: f.mod.helper.st === 'sleep' ? 'Se ha dormido: pasa corriendo a su lado' : 'Nada: déjale trabajar', bar };
  if (f.zeal < BAL.zealLow) return { want: '😕 Está perdiendo la fe', todo: `¡Reza ya junto a la estatua, con Espacio! Si llega a 0%, se marcha`, bar };
  if (f.zeal < PRAYER.enough) return { want: 'Necesita que alguien rece un rato', todo: 'Mantén Espacio junto a la estatua: sube la fe de todos a la vez', bar };
  return { want: 'Nada: está a gusto', todo: 'Nada: os da un poco de fe y, a veces, una moneda', bar };
}

// ---------- cómo funciona cada zona ----------
/** Fe que sube a cada fiel un segundo de rezo: más con el altar de lujo */
const zealUp = (s) => PRAYER.zeal * valueOf(s, 'altar', 1);
/** Cuánto falta por rezar ahora, en segundos de una sola persona */
const toPray = (s) => Math.ceil(Math.max(0, ...s.followers.map((f) => PRAYER.enough - f.zeal)) / zealUp(s));
const ROOMS = {
  temple: (s) => {
    const n = toPray(s);
    return {
      now: !s.followers.length ? 'Aún no tenéis fieles: recibid a quien llegue con 💬' : n ? `Falta rezar unos ${n} s entre los que recéis` : 'Los fieles están bien: ahora no hace falta rezar',
      more: [
        ['¿Cuánto hay que rezar?', `Hasta que todos los fieles pasen del ${PRAYER.enough}%. Cada segundo sube un ${zealUp(s)}% a todos. ${n ? `Ahora: unos ${n} s.` : 'Ahora no hace falta.'}`],
        ['¿Ayuda que sean varios?', 'Sí: dos personas rezando van el doble de rápido, y tres, el triple. El rol de Líder reza por dos.'],
        ['¿Por qué se enfada la gente?', `Por esperar. Aguantan más o menos ${Math.round(HOST.wait / hurry(s))} s en la entrada y ${Math.round(HOST.serve / hurry(s))} s en su zona. Si se cansan, se van sin unirse. Rezar les devuelve paciencia${owns(s, 'glass') ? ', y las vidrieras también, poco a poco' : ''}.`],
        ['¿Por qué se marcha un fiel?', `Su fe baja sola, muy despacio. Al llegar a 0% se va y perdéis ${Math.abs(BAL.leaveFaith * (s.laws.includes('open') ? LAW.openLeave : 1))} de fe.`],
      ],
    };
  },
  kitchen: (s, me) => ({
    now: soup(s, me),
    more: [
      ['¿Cómo se hace una sopa?', `Nabo en la tabla, mantén Espacio y a la olla. De cada ingrediente salen ${BAL.potServings + valueOf(s, 'bigpot', 0)} platos; con dos en la misma olla, el doble.`],
      ['¿A quién se le da?', 'A quien esté sentado con 🍲. Basta con dejarla en la mesa grande: cada uno coge la suya.'],
      ['¿Se quema?', `Sí: una vez hecha, si nadie la saca en unos ${BAL.burnTime} s. Lo quemado va a la basura.`],
    ],
  }),
  garden: (s, me) => {
    const plots = s.stations.filter((q) => q.type === 'garden' && !isLocked(q, s)), dry = plots.filter(isDry).length;
    return {
      now: plots.every(isBroken) ? 'Prepara una parcela: mantén Espacio al lado' : dry ? `${dry === 1 ? 'Hay 1 parcela seca' : `Hay ${dry} parcelas secas`}: ${me.held === 'can' ? 'mantén Espacio al lado para regar' : 'llena la regadera en el pozo'}` : 'Todo regado: recoge lo que esté listo ✨',
      more: [
        ['¿Por qué no crece?', `Sin agua no crece nada. Con las manos vacías, llena la regadera en el pozo y riega con Espacio. Da para ${canOf(s)} parcelas.`],
        ['¿Hay que volver a regar?', 'Sí: cada riego dura una cosecha. La planta se queda: no hay que comprarla otra vez.'],
        ['¿Para qué sirve la cosecha?', 'Para la sopa, para fabricar amuletos y túnicas en el taller, y para vender en la plaza.'],
        ['¿Se puede ampliar?', 'Sí: ponte encima del hueco marcado con el precio y mantén Espacio, o cómpralo con las mejoras (T).'],
        ['¿Y las otras semillas?', 'Se compran una vez en la plaza. La gente tendrá antojo de lo que plantéis, y hacen falta para las túnicas.'],
      ],
    };
  },
  workshop: () => ({
    now: 'Fabrica lo que pida la gente, o velas para el ritual',
    more: [
      ['¿Cómo se hace una vela?', 'Coge cera, llévala a la fábrica y mantén Espacio.'],
      ['¿Y un amuleto o una túnica?', `Compra el banco en la plaza y trae la cosecha en la mano. Amuleto: ${BENCHES.amulet.from}. Túnica: ${BENCHES.robe.from}.`],
      ['¿Para qué sirve?', 'Se la das a quien la pida, la vendes en la plaza o la dejas en la estatua: el ritual dará más fe.'],
      ['¿Dónde se gana más?', `Aquí: quien pide algo paga un ${Math.round((HOST.order - 1) * 100)}% más que la plaza, y además da fe y se une.`],
    ],
  }),
  ...Object.fromEntries(['forest', 'cave'].map((id) => [id, () => ({
    now: id === 'forest' ? 'Golpea troncos y resina. Cuidado con los bichos' : 'Aquí hay cristal, pero los bichos pegan más',
    more: [
      ['¿Cómo se pelea?', 'Clic: golpe. Mantener y soltar: golpe cargado, que da alrededor y corta ataques. Clic derecho: esquivar.'],
      ['¿Cuándo esquivo?', 'Cuando salga ❗ o el suelo se ponga rojo. Mientras esquivas no te hacen daño.'],
      ['¿Qué hago con lo que recojo?', 'Vuelve a la plaza y pasa solo al almacén. En el taller se convierte en reliquias. Si te tumban, pierdes lo que llevas.'],
    ],
  })])),
  town: (s) => ({
    now: 'Aquí se compra y se vende. Los vecinos solo pasean',
    more: [
      ['¿Qué se vende?', 'Velas, amuletos, túnicas y verdura. Llévalo en la mano al puesto «Compramos» y mantén Espacio.'],
      ['¿Por qué baja el precio?', 'Cuanto más vendéis de lo mismo, menos pagan, hasta que no quieren más. Mañana vuelve a subir: vended cosas distintas.'],
      ['¿Qué se compra?', 'Mejoras en un puesto y semillas en otro. Acércate y sale el menú; el de mejoras se mira desde cualquier sitio con la T.'],
      ...(isShut('workshop', s) ? [['¿Y el taller?', `Está cerrado. Con ${costOf(s, DOORS.workshop.price)} $, mantén Espacio en su puerta.`]] : []),
    ],
  }),
};

const meter = ([name, v, text]) => `<div class="meter"><small>${name}</small><div class="bar"><b style="width:${Math.round(Math.max(0, Math.min(1, v)) * 100)}%;background:${v < 0.25 ? '#EF5350' : v < 0.5 ? '#FFC857' : '#56D6A0'}"></b></div><small>${text}</small></div>`;

/** HTML del panel; '' = no hay nada que contar. `me`: tu jugador, donde se le ve ahora; `open`: abierto con la I */
function panel(s, me, open) {
  if (!working(s) || !me) { last = null; return ''; }
  const one = nearest(s, me), r = room(roomOf(me).id), zone = ROOMS[r.id]?.(s, me), a = one?.o.mod?.ages;
  let out = '';
  if (one && !one.o.mod?.town) {
    const { o } = one, c = one.fiel ? followerCard(o, s) : o.mod?.temple ? guestCard(o, s, me) : o.mod?.government ? officialCard(o) : null;
    if (c) out = `<b class="who">${c.title ?? `${one.fiel ? '🙏' : '💬'} ${esc(o.name)}${a ? ` · ${a.years} años` : ''}`}</b><div>${c.want}</div>${c.bar ? meter(c.bar) : ''}<div class="do">👉 ${c.todo}</div>`
      + (open ? [a && ageOf(o) && AGE[a.kind], one.fiel && STAGE[stageOf(o, s)]].filter(Boolean).map((t) => `<small class="more">${t}</small>`).join('') : '');
  }
  if (!out && zone) out = `<b class="who">${r.icon} ${r.name}</b><div class="do">👉 ${zone.now}</div>`;
  if (open && zone) out += `<div class="faq">${zone.more.map(([q, t]) => `<p><b>${q}</b><br>${t}</p>`).join('')}</div>`;
  return out && `${out}<small class="key"><kbd>I</kbd> ${open ? 'cerrar' : `cómo funciona ${r.name}`}</small>`;
}

export default { panel };
