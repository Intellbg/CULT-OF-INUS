// Servidor HTTP + WebSocket. Una sola sala.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Game } from './game.js';
import { STEP } from '../shared/config.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOUNTS = [['/shared/', 'shared'], ['/vendor/', 'node_modules/three'], ['/', 'public']];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.glb': 'model/gltf-binary', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const ACTIONS = new Set(['use', 'eat', 'swap', 'throw', 'emote', 'v0', 'v1', 'v2', 'start', 'lobby', 'dev-next', 'dev-faith', 'dev-money']);
const PICK = /^[a-z]{1,16}:[a-zA-Z0-9-]{1,24}$/; // elección en el menú de una novedad: 'gods:rain'
const num = (v) => (Number.isFinite(v) ? Math.max(-1, Math.min(1, v)) : 0);

export function parseInput(m) {
  return { s: Number.isSafeInteger(m.s) ? m.s : 0, x: num(m.x), z: num(m.z), r: !!m.r, w: !!m.w, a: ACTIONS.has(m.a) || (typeof m.a === 'string' && PICK.test(m.a)) ? m.a : null };
}

export function createServer({ dev = false } = {}) {
  const game = new Game();
  game.dev = dev; game.guided = true; // guided: se funda la religión paso a paso y hay ensayo; las pruebas empiezan directas
  const info = { url: '' };

  const server = http.createServer(async (req, res) => {
    try {
      let url = decodeURIComponent(req.url.split('?')[0]);
      if (url === '/') url = '/index.html';
      const [prefix, dir] = MOUNTS.find(([p]) => url.startsWith(p));
      const base = path.join(root, dir), file = path.join(base, url.slice(prefix.length));
      if (!file.startsWith(base + path.sep) || !MIME[path.extname(file)]) throw new Error('no permitido');
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)], 'Cache-Control': prefix === '/vendor/' ? 'max-age=86400' : 'no-cache' });
      res.end(body);
    } catch { res.writeHead(404).end('404'); }
  });

  const wss = new WebSocketServer({ server, maxPayload: 1024 });
  wss.on('connection', (ws) => {
    let player = null;
    ws.alive = true;
    ws.on('pong', () => { ws.alive = true; });
    ws.on('error', () => {});
    ws.on('message', (raw) => {
      let m;
      try { m = JSON.parse(raw); } catch { return; }
      if (!m || typeof m !== 'object') return;
      if (m.t === 'join' && !player) {
        const name = String(m.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 12) || 'Profeta';
        player = game.join(name);
        if (!player) { ws.send(JSON.stringify({ t: 'full' })); return; }
        ws.joined = true;
        ws.send(JSON.stringify({ t: 'hi', id: player.id, url: info.url }));
      } else if (m.t === 'i' && player) game.input(player, parseInput(m));
      else if (m.t === 'r' && player) game.found(player, m);
    });
    ws.on('close', () => { if (player) game.leave(player.id); });
  });

  // paso fijo con acumulador: los temporizadores de Windows no son precisos a 33 ms
  let last = performance.now(), acc = 0, ticks = 0;
  const loop = setInterval(() => {
    const now = performance.now();
    acc = Math.min(acc + (now - last) / 1000, 0.25); last = now;
    let send = false;
    while (acc >= STEP) { acc -= STEP; game.tick(); if (++ticks % 2 === 0) send = true; }
    if (!send) return;
    const msg = JSON.stringify({ ...game.snapshot(), url: info.url });
    for (const ws of wss.clients) if (ws.joined && ws.readyState === 1 && ws.bufferedAmount < 60000) ws.send(msg);
  }, 8);
  const beat = setInterval(() => {
    for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
  }, 8000);

  return {
    game, info, server,
    listen: (port) => new Promise((ok, bad) => { server.once('error', bad); server.listen(port, '127.0.0.1', () => ok(server.address().port)); }),
    close: () => { clearInterval(loop); clearInterval(beat); for (const ws of wss.clients) ws.terminate(); wss.close(); server.close(); },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dev = process.argv.includes('--dev');
  const port = await createServer({ dev }).listen(Number(process.env.PORT) || 3456);
  console.log(`CULT INC. en http://localhost:${port}${dev ? '  (modo de pruebas: 7 pasar de parte, 8 +50 de fe, 9 +20 $)' : ''}`);
}
