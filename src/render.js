// npm run render -- [ids|all] [--wide|--both] [--jobs N] [--engine kokoro|eleven]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { ROOT, pick, nameOf, slug, loadVoice } from './common.js';

const args = process.argv.slice(2), flag = n => { const i = args.indexOf('--' + n); return i >= 0 && !!args.splice(i, 1); };
const opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1]; };
const engine = opt('engine'), jobs = +opt('jobs', Math.max(1, os.cpus().length - 2)), one = flag('one'), both = flag('both'), wide = flag('wide');
const FPS = 30;

if (one) {
  const { makeFilm, createCanvas } = await import('./draw.js');
  const s = pick(args)[0], voice = loadVoice(s, engine), def = (await import(`./videos/${slug(s)}.js`)).default;
  const film = makeFilm(s, def, voice), [w, h] = wide ? [1920, 1080] : [1080, 1920], cv = createCanvas(w, h), c = cv.getContext('2d');
  const dir = path.join(ROOT, 'out', wide ? 'horizontal' : 'vertical'); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, nameOf(s) + '.mp4'), tmp = file.replace('.mp4', '.part.mp4');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-r', FPS, '-i', '-', '-i', voice.file,
    '-af', 'acompressor=threshold=-22dB:ratio=3:attack=5:release=120:makeup=2,loudnorm=I=-14:TP=-1.5:LRA=11,apad', '-t', film.total.toFixed(3), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const closed = once(ff, 'close');
  for (let f = 0; f < film.total * FPS; f++) { film.frame(c, f / FPS, wide); if (!ff.stdin.write(Buffer.from(cv.data()))) await once(ff.stdin, 'drain'); }
  ff.stdin.end(); const [code] = await closed; if (code) process.exit(code);
  fs.renameSync(tmp, file); console.log(`${path.relative(ROOT, file)}  ${film.total.toFixed(1)}s  ${voice.engine}`);
} else {
  const queue = pick(args).flatMap(s => (both ? [0, 1] : [wide ? 1 : 0]).map(w => [s.id, w])); let failed = 0;
  await Promise.all(Array.from({ length: jobs }, async () => {
    for (let q; (q = queue.shift());) { const p = spawn(process.execPath, [path.join(ROOT, 'src/render.js'), q[0], '--one', ...(q[1] ? ['--wide'] : []), ...(engine ? ['--engine', engine] : [])], { stdio: 'inherit' }); const [code] = await once(p, 'close'); if (code) { failed++; console.error(`FAILED ${q[0]}`); } }
  }));
  if (failed) process.exit(1);
  spawn(process.execPath, [path.join(ROOT, 'src/gallery.js'), '--posters'], { stdio: 'inherit' }); // refresh index.html
}
