// npm run sheet -- <ids> [--full]   Contact sheet of each video, for reviewing without rendering.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, pick, slug, loadVoice } from './common.js';
import { makeFilm, createCanvas } from './draw.js';
const args = process.argv.slice(2), full = args.includes('--full') && args.splice(args.indexOf('--full'), 1);
fs.mkdirSync(path.join(ROOT, 'out/sheets'), { recursive: true });
for (const s of pick(args)) {
  const film = makeFilm(s, (await import(`./videos/${slug(s)}.js`)).default, loadVoice(s));
  const [w, h, cols, n] = full ? [360, 640, 5, 10] : [330, 330, 6, 24], cv = createCanvas(cols * (w + 8), Math.ceil(n / cols) * (h + 8)), c = cv.getContext('2d');
  c.fillStyle = '#888'; c.fillRect(0, 0, cv.width, cv.height);
  const times = Array.from({ length: n }, (_, i) => (i + .5) * film.total / n);
  times.forEach((T, i) => { c.save(); c.translate((i % cols) * (w + 8), Math.floor(i / cols) * (h + 8)); c.beginPath(); c.rect(0, 0, w, h); c.clip(); if (full) { c.scale(1 / 3, 1 / 3); film.frame(c, T); } else { c.scale(.33, .33); film.drawStage(c, T); } c.restore(); });
  const f = path.join(ROOT, 'out/sheets', slug(s) + '.png'); fs.writeFileSync(f, cv.toBuffer('image/png')); console.log(f, film.scenes.map(x => x.start.toFixed(1)).join(' '), film.total.toFixed(1));
}
