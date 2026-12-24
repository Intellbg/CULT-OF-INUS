// Prepara la siguiente tarea de una persona y enseña todo lo que hace falta para hacerla. Archivo de A.
//   node scripts/tarea.mjs          tu siguiente tarea        node scripts/tarea.mjs B     dice que eres B (solo la primera vez)
//   node scripts/tarea.mjs B14      esa tarea                 node scripts/tarea.mjs estado   qué le queda a cada uno
//   node scripts/tarea.mjs vigila   se queda abierto y avisa con un pitido cuando alguien sube algo o tienes tarea nueva
//   node scripts/tarea.mjs espera   se queda esperando y termina cuando tienes una tarea nueva
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const ask = (...a) => { try { return git(...a); } catch { return null; } };
const stop = (text) => { console.log(`PARA: ${text}`); process.exit(1); };

process.chdir(ask('rev-parse', '--show-toplevel') ?? stop('esta carpeta no es la del juego.'));
if (ask('fetch', '--quiet', 'origin') === null) stop('no puedo conectar con GitHub. Mira internet o si has iniciado sesión.');

const arg = (process.argv[2] ?? '').trim().toUpperCase(), branch = git('branch', '--show-current');
const main = (file) => ask('show', `origin/main:${file}`) ?? '';
const list = () => [...main('TAREAS.md').matchAll(/^- \[([ x])\] \*\*([ABC])(\d+)\.(.*)$/gm)].map(([line, x, who, n]) => ({ line, done: x === 'x', who, id: who + n }));
const tasks = list();

if (arg === 'ESTADO') {
  for (const who of 'ABC') { const left = tasks.filter((t) => t.who === who && !t.done); console.log(`${who}: ${left.length ? left.map((t) => t.id).join(', ') : 'ha terminado'}`); }
  console.log(`\nÚltimas subidas a main:\n${git('log', '-6', '--no-merges', '--format=%cr · %an · %s', 'origin/main')}`);
  process.exit(0);
}
if (arg === 'VIGILA') {
  const me = ask('config', 'culto.persona'), every = Number(process.env.CULTO_CADA) || 30, time = () => new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });
  const pending = () => list().filter((t) => t.who === me && !t.done).map((t) => t.id);
  let at = git('rev-parse', 'origin/main'), had = pending(), down = false;
  console.log(`Vigilando GitHub. Deja esta ventana abierta; ciérrala para parar.\n${me ? `Eres ${me}. Te queda: ${had.join(', ') || 'nada'}` : 'Aún no sé quién eres: usa /siguiente una vez.'}\n`);
  for (;;) {
    await new Promise((ok) => setTimeout(ok, every * 1000));
    if (ask('fetch', '--quiet', 'origin') === null) { if (!down) console.log(`${time()}  Sin conexión con GitHub. Sigo intentándolo.`); down = true; continue; }
    if (down) console.log(`${time()}  Conexión recuperada.`);
    down = false;
    const now = git('rev-parse', 'origin/main');
    if (now === at) continue;
    const news = git('log', '--reverse', '--no-merges', '--format=%an ha subido: %s', `${at}..${now}`), left = pending(), fresh = left.filter((id) => !had.includes(id));
    at = now; had = left;
    if (news) console.log(`\x07${time()}  ${news.split('\n').join(`\n${time()}  `)}`);
    if (fresh.length) console.log(`\x07${time()}  >>> TIENES TAREA NUEVA: ${fresh.join(', ')}. Abre un chat de Claude y escribe /siguiente`);
  }
}
if (arg === 'ESPERA') {
  const me = ask('config', 'culto.persona') ?? stop('no sé quién eres. Ejecuta antes: node scripts/tarea.mjs B');
  for (;;) {
    const left = list().filter((t) => t.who === me && !t.done);
    if (left.length) { console.log(`TIENES TAREA: ${left.map((t) => t.id).join(', ')}`); process.exit(0); }
    await new Promise((ok) => setTimeout(ok, (Number(process.env.CULTO_CADA) || 60) * 1000));
    ask('fetch', '--quiet', 'origin');
  }
}
if (branch === 'QA') stop('esta carpeta está en QA, la partida pública, y no se toca. Usa la carpeta donde programas.');
if (arg && !/^[ABC]\d*$/.test(arg)) stop(`no entiendo «${arg}». Vale A, B, C, un código como B14, estado, vigila o espera.`);

const saved = ask('config', 'culto.persona'), who = arg[0] ?? saved;
if (!who) stop('no sé quién eres. Pregunta a la persona si es A, B o C y repite con esa letra: node scripts/tarea.mjs B');
if (/^[ABC]$/.test(arg) || !saved) git('config', 'culto.persona', who);

const dirty = git('status', '--porcelain') !== '', mine = /^tarea-([ABC]\d+)$/.exec(branch)?.[1];
const task = arg.length > 1 ? tasks.find((t) => t.id === arg) : tasks.find((t) => t.who === who && !t.done);
if (!task && arg.length > 1) stop(`la tarea ${arg} no está en TAREAS.md.`);
if (task?.done) stop(`${task.id} ya está hecha.`);
if (dirty && (!task || mine !== task.id)) stop(`hay cambios sin entregar en la rama ${branch || '(ninguna)'}. No los borres: pregunta a la persona qué son.`);
if (mine && mine !== task?.id && Number(git('rev-list', '--count', '--no-merges', 'origin/main..HEAD')) > 0) stop(`la rama ${branch} tiene trabajo sin subir a main. Súbelo antes, como dice GUIA.md.`);
if (!task) { console.log(`${who} ha terminado su lista. No empieces nada más: díselo a la persona.`); process.exit(0); }

if (mine === task.id && dirty) console.log('AVISO: esta tarea ya estaba empezada y tiene cambios sin guardar. Sigue desde ahí.\n');
else {
  const name = `tarea-${task.id}`;
  try {
    if (ask('rev-parse', '--verify', '--quiet', `refs/heads/${name}`) === null) git('switch', '--quiet', '--no-track', '-c', name, 'origin/main');
    else { if (branch !== name) git('switch', '--quiet', name); git('merge', '--quiet', '--no-edit', 'origin/main'); }
  } catch (e) { stop(`no he podido preparar la rama ${name}. Git dice: ${String(e.stderr || e.message).trim()}`); }
}

// lo que hay que leer para esta tarea, ya recortado
const read = (f) => { try { return readFileSync(f, 'utf8').replace(/\r/g, ''); } catch { return ''; } };
const row = read('TAREAS.md').split('\n').find((l) => l.startsWith(`| ${task.id} |`));
const design = read('DISENO.md'), at = design.search(new RegExp(`^\\*\\*[^\\n]*\\(${task.id}\\b`, 'm'));
const rest = at < 0 ? '' : design.slice(at), end = rest.slice(2).search(/\n(\*\*[^\n]*\([ABC]\d+\b|## )/);
const last = (f) => read(f).split(/^## /m)[1]?.trim() ?? '';
console.log([
  `ERES ${who}. TAREA ${task.id}, en la rama tarea-${task.id}, con lo último de main.`, `\n${task.line}`,
  row ? `\nARCHIVOS (tarea | persona | nombre | también puede tocar):\n${row}` : '',
  rest ? `\nDISEÑO:\n${(end < 0 ? rest : rest.slice(0, end + 2)).trim()}` : '\nDISEÑO: búscalo en DISENO.md, no lleva el código de la tarea.',
  ...[...'ABC'].filter((q) => q !== who).map((q) => `\nLO ÚLTIMO QUE HA ESCRITO ${q} (mensajes/${q}.md):\n${last(`mensajes/${q}.md`)}`),
].filter(Boolean).join('\n'));
