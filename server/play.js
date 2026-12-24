// Arranca el juego y un túnel temporal de Cloudflare para jugar con amigos.
import { spawn } from 'node:child_process';
import { createServer } from './index.js';

const PORT = Number(process.env.PORT) || 3456;
const srv = createServer();
try { await srv.listen(PORT); } catch (e) {
  console.error(e.code === 'EADDRINUSE' ? `El puerto ${PORT} ya está en uso. ¿Tienes otra ventana del juego abierta?` : e.message);
  process.exit(1);
}
console.log(`\n  CULT INC. - Fake it until God exists\n\n  TU:       http://localhost:${PORT}\n  AMIGO:    creando enlace...`);

if (process.argv.includes('--open')) spawn('cmd', ['/c', 'start', '', `http://localhost:${PORT}`], { stdio: 'ignore' }).on('error', () => {});

const cf = spawn('cloudflared', ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${PORT}`], { stdio: ['ignore', 'ignore', 'pipe'] });
let log = '', found = '';
// Espera a que el nombre exista antes de mostrarlo: abrirlo antes deja el fallo en la caché DNS del amigo.
async function ready(url) {
  const ask = `https://cloudflare-dns.com/dns-query?type=A&name=${new URL(url).hostname}`;
  for (let i = 0; i < 40; i++) {
    try { if ((await (await fetch(ask, { headers: { accept: 'application/dns-json' }, signal: AbortSignal.timeout(3000) })).json()).Answer) return; } catch { /* reintentar */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
}
cf.stderr.on('data', async (d) => {
  log = (log + d).slice(-6000);
  const url = log.match(/https:\/\/(?!api\.)[a-z0-9-]+\.trycloudflare\.com/)?.[0];
  if (url && !found) {
    found = url;
    await ready(url);
    srv.info.url = url;
    console.log(`\n  AMIGO:    ${url}\n\n  No cierres esta ventana mientras jugais.\n`);
  }
});
cf.on('error', () => console.log('\n  No encuentro cloudflared: solo funciona en este PC.\n'));
cf.on('exit', (c) => console.log(`\n  El tunel se ha cerrado (codigo ${c}).\n${found ? '' : log}`));
process.on('exit', () => cf.kill());
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(0));
