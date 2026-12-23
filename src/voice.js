// npm run voice -- [ids|all] [--engine kokoro|eleven] [--voice X] [--force]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, pick, slug, norm, ENGINES } from './common.js';

const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1]; };
const force = args.includes('--force') && args.splice(args.indexOf('--force'), 1);
const engine = opt('engine', 'kokoro');
const voice = opt('voice', engine === 'eleven' ? 'x5jKBpAQmZ4pPWHh3xl6' : 'am_michael'); // Christian - Friendly American Instructor
const speed = +opt('speed', 1.08);
if (!ENGINES[engine]) throw new Error('engine must be kokoro or eleven');

const base = s => path.join(ROOT, 'audio', `${slug(s)}.${engine}`);
const todo = pick(args).filter(s => force || !fs.existsSync(base(s) + '.json'));
const parts = s => s.narration.split(/\s*\[pause\]\s*/).filter(Boolean);

// Map timed characters back onto the script's own words, so captions always match the script.
function align(s, chars) {
  let i = 0;
  return parts(s).join(' ').split(/\s+/).map(w => {
    const n = [...norm(w)];
    if (!n.length) return { w, s: chars[i]?.s ?? 0, e: chars[i]?.s ?? 0 };
    const seg = chars.slice(i, i + n.length);
    if (seg.map(c => c.c).join('') !== n.join('')) throw new Error(`Timing mismatch in ${s.id} at "${w}" vs "${seg.map(c => c.c).join('')}"`);
    i += n.length;
    return { w, s: +seg[0].s.toFixed(3), e: +seg.at(-1).e.toFixed(3) };
  });
}
const save = (s, meta, chars) => fs.writeFileSync(base(s) + '.json', JSON.stringify({ ...meta, words: align(s, chars) }));

if (engine === 'kokoro' && todo.length) {
  const jobs = todo.map(s => ({ parts: parts(s), voice, speed, pause: 0.35, wav: base(s) + '.wav', json: base(s) + '.raw' }));
  const f = path.join(ROOT, 'audio', '.jobs.json');
  fs.writeFileSync(f, JSON.stringify(jobs));
  execFileSync(path.join(ROOT, '.venv/bin/python'), [path.join(ROOT, 'src/kokoro_tts.py'), f], { stdio: ['ignore', 'inherit', 'ignore'] });
  for (const s of todo) {
    const r = JSON.parse(fs.readFileSync(base(s) + '.raw', 'utf8'));
    const chars = r.words.flatMap(w => { const n = [...norm(w.w)]; return n.map((c, i) => ({ c, s: w.s + (w.e - w.s) * i / n.length, e: w.s + (w.e - w.s) * (i + 1) / n.length })); });
    save(s, { engine, voice, duration: r.duration }, chars);
    fs.unlinkSync(base(s) + '.raw');
  }
  fs.unlinkSync(f);
}

if (engine === 'eleven' && todo.length) {
  const key = fs.readFileSync(path.join(ROOT, '.env'), 'utf8').match(/^ELEVEN_LABS_KEY=["']?([^"'\s]+)/m)?.[1];
  if (!key) throw new Error('ELEVEN_LABS_KEY missing in .env');
  const api = async (p, init) => {
    const r = await fetch('https://api.elevenlabs.io/v1' + p, { ...init, headers: { 'xi-api-key': key, 'content-type': 'application/json' } });
    if (!r.ok) throw new Error(`ElevenLabs ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return r.json();
  };
  const TAG = ' <break time="0.5s" /> ';
  for (const s of todo) {
    const text = parts(s).join(TAG);
    const sub = await api('/user/subscription');
    const left = sub.character_limit - sub.character_count;
    if (left < text.length) {
      console.log(`Stopped before ${s.id}: needs ${text.length} credits, ${left} left. Resets ${new Date(sub.next_character_count_reset_unix * 1000).toLocaleString()}.`);
      process.exitCode = 2; break;
    }
    const r = await api(`/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_128`, {
      method: 'POST', body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { stability: 0.5, similarity_boost: 0.75, speed: 1.0 } }) });
    fs.writeFileSync(base(s) + '.mp3', Buffer.from(r.audio_base64, 'base64'));
    fs.writeFileSync(base(s) + '.align', JSON.stringify(r.alignment)); // paid for: keep it even if alignment below fails
    const a = r.alignment, joined = a.characters.join('');
    const inTag = new Set([...joined.matchAll(/<break[^>]*>/g)].flatMap(m => Array.from({ length: m[0].length }, (_, i) => m.index + i)));
    const chars = a.characters.flatMap((ch, i) => inTag.has(i) || !norm(ch) ? [] : [{ c: norm(ch), s: a.character_start_times_seconds[i], e: a.character_end_times_seconds[i] }]);
    save(s, { engine, voice, duration: a.character_end_times_seconds.at(-1) + 0.3 }, chars);
    fs.unlinkSync(base(s) + '.align');
    console.log(`${s.id} done (${text.length} characters)`);
  }
}
if (!todo.length) console.log('Nothing to do (use --force to redo).');
