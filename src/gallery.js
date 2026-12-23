// Builds index.html, a local page to browse and play every rendered video.
// node src/gallery.js [--posters]   (--posters redraws existing covers)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, scripts, slug, nameOf, loadVoice } from './common.js';
import { WORLDS } from './draw.js';

const out = p => path.join(ROOT, 'out', p);
fs.mkdirSync(out('posters'), { recursive: true });

const videos = [];
for (const s of scripts) {
  const file = nameOf(s) + '.mp4', src = out('vertical/' + file);
  if (!fs.existsSync(src)) { console.warn(`skipped ${s.id}: not rendered`); continue; }
  const v = loadVoice(s), poster = out(`posters/${slug(s)}.jpg`);
  // cover = the stage, just before the hook ends
  const hook = s.narration.split('[pause]')[0].trim().split(/\s+/).length;
  const at = Math.max(1, (v.words[hook - 1] ?? v.words.at(-1)).e - .3);
  if (process.argv.includes('--posters') || !fs.existsSync(poster))
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', String(at), '-i', src, '-frames:v', '1', '-vf', 'crop=1000:1000:40:390,scale=640:640', '-q:v', '3', poster]);
  videos.push({
    id: s.id, slug: slug(s), title: s.title, ladder: s.ladder, world: s.world, file, dur: Math.round(v.duration + .9),
    games: s.games.replace('most modern 3D games', '').split(/,\s*/).filter(Boolean).map(g => g === 'Breath of the Wild' ? 'The Legend of Zelda: Breath of the Wild' : g),
    wide: fs.existsSync(out('horizontal/' + file)), text: v.words.map(w => w.w).join(' '), // for the search
  });
}
const worlds = Object.entries(WORLDS).map(([id, c]) => ({ id, ...c, name: scripts.find(s => s.world === id).worldName, ladder: scripts.find(s => s.world === id).ladder }));
const data = JSON.stringify({ worlds, videos }).replace(/</g, '\\u003c');
fs.writeFileSync(path.join(ROOT, 'index.html'), fs.readFileSync(path.join(ROOT, 'src/gallery.html'), 'utf8').replace('/*DATA*/null', () => data));
console.log(`index.html: ${videos.length} videos`);
