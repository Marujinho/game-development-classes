import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const scripts = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/scripts.json'), 'utf8'));
export const slug = s => (/^C/.test(s.id) ? 'C' + s.id.slice(1).padStart(2, '0') : s.id.padStart(2, '0'));
export const nameOf = s => `${slug(s)}-${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`;
export const norm = s => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export const ENGINES = { eleven: 'mp3', kokoro: 'wav' };

export function pick(ids) {
  if (!ids.length || ids.includes('all')) return scripts;
  return ids.map(i => {
    const s = scripts.find(s => s.id.toLowerCase() === i.toLowerCase() || slug(s).toLowerCase() === i.toLowerCase());
    if (!s) throw new Error(`No video "${i}"`);
    return s;
  });
}

// ElevenLabs takes win over the local voice when both exist.
export function loadVoice(s, engine) {
  for (const e of engine ? [engine] : Object.keys(ENGINES)) {
    const base = path.join(ROOT, 'audio', `${slug(s)}.${e}`);
    if (fs.existsSync(base + '.json') && fs.existsSync(`${base}.${ENGINES[e]}`))
      return { ...JSON.parse(fs.readFileSync(base + '.json', 'utf8')), file: `${base}.${ENGINES[e]}` };
  }
  throw new Error(`No narration for ${s.id}. Run: npm run voice -- ${s.id}`);
}
