// Serves the course page and the tutor, on this machine only. npm start [-- --open]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { ROOT } from './common.js';
import { ask, BadRequest, LIMITS, loggedIn, MODEL, promptOf } from './tutor.js';

const PORT = +(process.env.PORT ?? 5190), URL_ = `http://127.0.0.1:${PORT}`;
const HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);
const TYPES = { '.html': 'text/html; charset=utf-8', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
// Only what the page uses: nothing else in the folder, .env included, is reachable.
const ALLOWED = /^\/(index\.html|out\/(vertical|horizontal|posters)\/[\w-]+\.(mp4|jpg)|node_modules\/@fontsource\/bricolage-grotesque\/files\/[\w-]+\.woff2)$/;

const json = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };

function file(req, res, url) {
  const p = url === '/' ? '/index.html' : url;
  const full = path.join(ROOT, p), stat = ALLOWED.test(p) && fs.statSync(full, { throwIfNoEntry: false });
  if (!stat) return json(res, 404, { error: 'não encontrado' });
  const head = { 'Content-Type': TYPES[path.extname(p)], 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' };
  let start = 0, end = stat.size - 1, status = 200;
  const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  if (r && (r[1] || r[2])) { // seeking in a video needs ranges
    if (r[1]) { start = +r[1]; if (r[2]) end = Math.min(end, +r[2]); } else start = Math.max(0, stat.size - +r[2]);
    if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); return res.end(); }
    status = 206; head['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
  }
  res.writeHead(status, { ...head, 'Content-Length': end - start + 1 });
  if (req.method === 'HEAD') return res.end();
  const s = fs.createReadStream(full, { start, end });
  s.on('error', () => res.destroy()); res.on('close', () => s.destroy()); s.pipe(res);
}

let busy = false; // one answer at a time
async function chat(req, res) {
  const ctrl = new AbortController();
  res.on('close', () => ctrl.abort());
  if ((req.headers['content-type'] ?? '').split(';')[0] !== 'application/json') throw new BadRequest(415, 'formato inválido');
  let raw = Buffer.alloc(0);
  for await (const c of req) { raw = Buffer.concat([raw, c]); if (raw.length > LIMITS.body) throw new BadRequest(413, 'conversa longa demais'); }
  let body; try { body = JSON.parse(raw); } catch { throw new BadRequest(400, 'pedido inválido'); }
  const prompt = promptOf(body);
  if (busy) throw new BadRequest(409, 'Ainda estou respondendo outra pergunta.');
  busy = true;
  try {
    if (!await loggedIn()) throw new BadRequest(409, 'O Claude não está conectado.');
    res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' });
    res.flushHeaders();
    for await (const part of ask(prompt, ctrl.signal)) { if (ctrl.signal.aborted) break; res.write(JSON.stringify(part) + '\n'); }
    res.end(JSON.stringify({ done: true }) + '\n');
  } finally { busy = false; }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = req.url.split('?')[0], mine = req.headers.origin === `http://${req.headers.host}`;
    if (!HOSTS.has(req.headers.host)) throw new BadRequest(403, 'host não permitido');
    if (url === '/tutor/chat') {
      // another site open in the browser must not spend the subscription
      if (req.method !== 'POST' || !mine) throw new BadRequest(403, 'origem não permitida');
      await chat(req, res);
    } else if (req.method !== 'GET' && req.method !== 'HEAD') throw new BadRequest(405, 'método não permitido');
    else if (url === '/tutor/status') {
      if (req.headers['sec-fetch-site'] !== 'same-origin') throw new BadRequest(403, 'origem não permitida');
      json(res, 200, { course: 'gamedev', ready: await loggedIn(), model: MODEL });
    } else file(req, res, url);
  } catch (e) {
    if (!(e instanceof BadRequest)) console.error('erro interno:', e.message);
    if (res.headersSent) res.end(); else json(res, e.status ?? 500, { error: e instanceof BadRequest ? e.message : 'erro interno' });
  }
});
const open = () => process.argv.includes('--open') && execFile('open', [URL_], () => {});
server.on('error', async e => {
  if (e.code !== 'EADDRINUSE') throw e;
  const r = await fetch(`${URL_}/tutor/status`, { headers: { 'Sec-Fetch-Site': 'same-origin' } }).then(r => r.json()).catch(() => null);
  if (r?.course === 'gamedev') { console.log(`O curso já está aberto em ${URL_}`); open(); }
  else { console.error(`A porta ${PORT} está em uso por outro programa. Tente: PORT=5191 npm start -- --open`); process.exitCode = 1; }
});
server.listen(PORT, '127.0.0.1', () => { console.log(`Curso em ${URL_}  (Ctrl+C para parar)`); open(); });
