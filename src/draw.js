// Drawing toolkit. Scenes draw on a 1000x1000 stage and receive one `g` object.
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, scripts, norm } from './common.js';

for (const [pkg, fam, ws] of [['bricolage-grotesque', 'Bricolage', [500, 800]], ['jetbrains-mono', 'Mono', [500, 800]]])
  for (const w of ws) GlobalFonts.register(fs.readFileSync(path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`)), `${fam}${w}`);

export const WORLDS = {
  1: { bg: '#17304F', panel: '#0E2038', a: '#FFC83D', b: '#5BC0EB' },
  2: { bg: '#0E4A4A', panel: '#083232', a: '#FF9F5A', b: '#7FE0C3' },
  3: { bg: '#4A2352', panel: '#321539', a: '#FFD166', b: '#F28FB8' },
  4: { bg: '#5C2430', panel: '#3E141E', a: '#FFB84D', b: '#8FD3E8' },
  A: { bg: '#23492F', panel: '#15311E', a: '#F9D65C', b: '#A7DE8B' },
  B: { bg: '#34415C', panel: '#212B40', a: '#FF9466', b: '#9CC4F2' },
  C: { bg: '#5A3A16', panel: '#3B250B', a: '#FFCB57', b: '#F3A6A0' },
  D: { bg: '#2A2A55', panel: '#1A1A3A', a: '#F7B267', b: '#A9B4FF' },
};
const INK = '#FFF5E1', RED = '#FF5D5D', GREEN = '#6FDc8C', DARK = '#111';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const io = p => (p = clamp(p), p * p * (3 - 2 * p));
export const out = p => 1 - (1 - clamp(p)) ** 3;
export const back = p => (p = clamp(p), 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2);
export const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const TAU = Math.PI * 2;
// Value noise in 1D/2D
export const noise = (x, y = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), u = io(x - xi), v = io(y - yi), h = (a, b) => rnd(a * 13.7 + b * 71.3);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
};

export function toolkit(c, pal) {
  const g = { c, ...pal, ink: INK, red: RED, green: GREEN, dark: DARK };
  const col = o => { if (o.fill) { c.fillStyle = o.fill; c.fill(); } if (o.stroke) { c.strokeStyle = o.stroke; c.lineWidth = o.lw ?? 6; c.setLineDash(o.dash ?? []); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.setLineDash([]); } };
  g.with = (o, fn) => { c.save(); if (o.x || o.y) c.translate(o.x ?? 0, o.y ?? 0); if (o.rot) c.rotate(o.rot); if (o.s != null) { const s = Math.max(o.s, 1e-4); c.scale(s, s); } if (o.sx != null) c.scale(o.sx || 1e-4, o.sy ?? 1); if (o.al != null) c.globalAlpha *= clamp(o.al); fn(); c.restore(); };
  g.clip = (x, y, w, h, fn, r = 0) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); fn(); c.restore(); };
  g.rect = (x, y, w, h, o = {}) => { if (w <= 0 || h <= 0) return; c.beginPath(); c.roundRect(x, y, w, h, Math.min(o.r ?? 0, w / 2, h / 2)); col(typeof o === 'string' ? { fill: o } : o); };
  g.circ = (x, y, r, o = {}) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); col(typeof o === 'string' ? { fill: o } : o); };
  g.arc = (x, y, r, a0, a1, o) => { c.beginPath(); c.arc(x, y, r, a0, a1); col(o); };
  g.poly = (pts, o = {}, close = true) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); if (close) c.closePath(); col(typeof o === 'string' ? { fill: o } : o); };
  // Polyline drawn up to fraction p
  g.path = (pts, p = 1, o = {}) => {
    const L = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), tot = L.reduce((a, b) => a + b, 0);
    let left = tot * clamp(p), end = pts[0]; c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 0; i < L.length && left > 0; i++) { const f = Math.min(1, left / (L[i] || 1)); end = [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; c.lineTo(...end); left -= L[i]; }
    if (p > 0) col({ stroke: INK, ...o }); return end;
  };
  g.arrow = (x1, y1, x2, y2, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const x = lerp(x1, x2, p), y = lerp(y1, y2, p), a = Math.atan2(y2 - y1, x2 - x1), h = o.head ?? 26, s = o.stroke ?? INK;
    g.path([[x1, y1], [x - Math.cos(a) * h * .6, y - Math.sin(a) * h * .6]], 1, { lw: 8, ...o, stroke: s });
    g.poly([[x, y], [x - h * Math.cos(a - .5), y - h * Math.sin(a - .5)], [x - h * Math.cos(a + .5), y - h * Math.sin(a + .5)]], s);
  };
  g.font = (size, w = 800, mono) => { c.font = `${size}px ${mono ? 'Mono' : 'Bricolage'}${w}`; };
  g.text = (s, x, y, o = {}) => {
    let size = o.size ?? 44; g.font(size, o.w ?? 800, o.mono); const lines = String(s).split('\n');
    const mw = Math.max(...lines.map(l => c.measureText(l).width)); if (o.max && mw > o.max) { size *= o.max / mw; g.font(size, o.w ?? 800, o.mono); }
    c.textAlign = o.align ?? 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fill ?? INK;
    const lh = size * (o.lh ?? 1.12); lines.forEach((l, i) => c.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh)); return mw;
  };
  // Label pill; o.p animates it in
  g.tag = (s, x, y, o = {}) => {
    const p = o.p ?? 1; if (p <= 0) return; const size = o.size ?? 38; g.font(size, 800, o.mono);
    const w = Math.max(...s.split('\n').map(l => c.measureText(l).width)) + size * 1.1, h = size * (0.7 + 1.12 * s.split('\n').length);
    // keep the whole pill on stage
    const m = o.free ? -1e4 : 18; x = clamp(x, w / 2 + m, 1000 - w / 2 - m);
    g.with({ x, y, s: back(p) }, () => { g.rect(-w / 2, -h / 2, w, h, { fill: o.fill ?? INK, r: 14 }); g.text(s, 0, size * .04, { size, mono: o.mono, fill: o.color ?? DARK }); });
  };
  g.big = (s, y, o = {}) => { const p = o.p ?? 1; if (p <= 0) return; g.with({ x: 500, y, s: .8 + .2 * back(p), al: p * 2 }, () => g.text(s, 0, 0, { size: 92, max: 900, fill: g.a, ...o })); };
  g.pop = (p, x, y, fn) => { if (p > 0) g.with({ x, y, s: back(p) }, fn); };
  g.sky = (top, bot) => { const q = c.createLinearGradient(0, 0, 0, 1000); q.addColorStop(0, top); q.addColorStop(1, bot); c.fillStyle = q; c.fillRect(0, 0, 1000, 1000); };
  g.glow = (x, y, r, color, al = 1) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, color); q.addColorStop(1, color.slice(0, 7) + '00'); g.with({ al }, () => { c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); }); };
  g.bubble = (x, y, r, s, on, o = {}) => { g.circ(x, y, r * (on ? 1.06 : 1), { fill: on ? (o.fill ?? g.a) : g.bg, stroke: on ? INK : INK + '88', lw: 6 }); g.text(s, x, y, { size: o.size ?? 36, fill: on ? DARK : INK, max: r * 1.75 }); };
  // The series mascot. (x, y) is the point between its feet; it is about 130 tall at s = 1.
  g.hero = (x, y, o = {}) => {
    const run = o.run, ph = (run ?? 0) * TAU, air = o.air, f = o.flat, bodyC = f ?? o.color ?? g.a, dk = f ?? DARK;
    g.with({ x, y, rot: o.rot, al: o.al }, () => g.with({ sx: (o.s ?? 1) * (o.dir ?? 1), sy: (o.s ?? 1) }, () => {
      const bob = run != null ? Math.abs(Math.sin(ph)) * 7 : 0, sq = o.squash ?? 0;
      const leg = (hx, a) => { c.save(); c.translate(hx, -38); c.rotate(a); g.rect(-9, 0, 18, 32, { fill: dk, r: 7 }); g.rect(-9, 24, 28, 14, { fill: f ?? INK, r: 6 }); c.restore(); };
      const la = air ? .6 : run != null ? Math.sin(ph) * .8 : 0; leg(-17, air ? .5 : la); leg(17, air ? -.7 : -la);
      c.translate(0, -34 - bob); c.scale(1 + sq * .25, 1 - sq * .25);
      g.rect(-40, -88, 80, 90, { fill: bodyC, r: 22 });
      g.rect(-6, -70, 50, 30, { fill: dk, r: 12 });
      if (!f) { if (o.sad) { g.path([[6, -60], [16, -50]], 1, { lw: 5 }); g.path([[16, -60], [6, -50]], 1, { lw: 5 }); g.path([[26, -60], [36, -50]], 1, { lw: 5 }); g.path([[36, -60], [26, -50]], 1, { lw: 5 }); } else { g.circ(11, -55, 6, INK); g.circ(31, -55, 6, INK); } }
      c.save(); c.translate(-10, -26); c.rotate(o.arm ?? (air ? -2.2 : run != null ? -Math.sin(ph) * .9 : .15)); g.rect(-8, -4, 16, 34, { fill: dk, r: 8 }); c.restore();
      o.extra?.();
    }));
  };
  g.ghost = (x, y, o = {}) => g.with({ x, y, s: o.s ?? 1 }, () => {
    const w = 50; c.beginPath(); c.arc(0, -10, w, Math.PI, 0); c.lineTo(w, 45);
    for (let i = 0; i < 4; i++) { const x0 = w - i * 25; c.quadraticCurveTo(x0 - 6, 30 + 6 * Math.sin((o.t ?? 0) * 12), x0 - 12.5, 32); c.quadraticCurveTo(x0 - 19, 34, x0 - 25, 45); }
    c.closePath(); c.fillStyle = o.scared ? '#3D5BFF' : o.color ?? RED; c.fill();
    const [lx, ly] = o.look ?? [1, 0];
    for (const ex of [-19, 19]) if (o.scared) g.circ(ex, -14, 8, INK); else { g.circ(ex, -14, 14, '#fff'); g.circ(ex + lx * 6, -14 + ly * 6, 7, DARK); }
    if (o.scared) g.path([[-26, 14], [-13, 6], [0, 14], [13, 6], [26, 14]], 1, { lw: 5 });
  });
  g.muncher = (x, y, r, t, a = 0, color) => { const m = .15 + .35 * Math.abs(Math.sin(t * 10)); c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a + m, a + TAU - m); c.closePath(); c.fillStyle = color ?? '#FFD83D'; c.fill(); };
  g.screen = (x, y, w, h, fn, o = {}) => { g.rect(x - 14, y - 14, w + 28, h + 28, { fill: o.frame ?? DARK, r: 26 }); if (!o.nostand) { g.rect(x + w / 2 - 20, y + h + 14, 40, 34, DARK); g.rect(x + w / 2 - 80, y + h + 44, 160, 14, { fill: DARK, r: 7 }); } g.clip(x, y, w, h, () => { g.rect(x, y, w, h, o.bg ?? g.bg); c.translate(x, y); fn(w, h); }, 14); };
  g.stars = (n, al = .6) => { for (let i = 0; i < n; i++) g.circ(rnd(i + 3) * 1000, rnd(i + 900) * 1000, 1.5 + rnd(i + 70) * 3, `rgba(255,255,255,${al * (.4 + .6 * rnd(i + 5))})`); };
  g.tree = (x, y, s = 1, color = '#3E8E5A') => g.with({ x, y, s }, () => { g.rect(-9, -50, 18, 50, '#6B4226'); g.circ(0, -90, 48, color); g.circ(-32, -64, 32, color); g.circ(32, -64, 32, color); });
  g.hills = (y, amp, freq, off, color) => { const pts = [[-10, 1010]]; for (let x = -10; x <= 1010; x += 10) pts.push([x, y - amp * noise((x + off) * freq, y)]); pts.push([1010, 1010]); g.poly(pts, color); };
  return g;
}

// ---- one video: resolves cue phrases to seconds, then draws any frame ----
export function makeFilm(s, def, voice) {
  const W = voice.words.map(w => ({ ...w, n: norm(w.w) }));
  const find = (phrase, from = 0) => {
    const q = phrase.split(/\s+/).map(norm).filter(Boolean);
    for (let i = 0; i < W.length; i++) if (W[i].s >= from - .01 && q.every((n, j) => W[i + j]?.n === n)) return W[i].s;
    throw new Error(`${s.id}: cue "${phrase}" not in narration after ${from.toFixed(1)}s`);
  };
  const last = scripts.findIndex(x => x.id === s.id), next = scripts[last + 1];
  let from = 0;
  const scenes = def.map(([at, draw], i) => ({ start: i ? (from = find(at, from) - .15) : 0, draw }));
  if (next) { const nx = [...W.keys()].reverse().find(i => W[i].n === 'next' && W[i].s > from); scenes.push({ start: W[nx].s - .1, draw: g => nextCard(g, next) }); }
  const total = voice.duration + (next ? .9 : 1.4);
  scenes.forEach((x, i) => { x.end = scenes[i + 1]?.start ?? total; });

  // caption chunks: up to 4 words / 22 letters, broken at punctuation
  const chunks = []; let cur = null;
  for (const w of W) {
    const len = cur ? cur.words.reduce((a, b) => a + b.w.length + 1, 0) + w.w.length : 0;
    if (!cur || cur.words.length >= 4 || len > 22 || /[.!?:;,]["”’]?$/.test(cur.words.at(-1).w)) chunks.push(cur = { s: w.s, words: [] });
    cur.words.push(w);
  }
  chunks.forEach((k, i) => { k.e = Math.min(k.words.at(-1).e + .5, chunks[i + 1]?.s ?? 1e9); });

  const drawStage = (c, pal, i, T) => {
    const sc = scenes[i], g = toolkit(c, pal);
    Object.assign(g, { T, t: T - sc.start, d: sc.end - sc.start, p: (T - sc.start) / (sc.end - sc.start) });
    g.k = ph => find(ph, sc.start) - sc.start;                     // when a phrase is spoken, in scene time
    g.on = (ph, dur = .4) => seg(g.t, g.k(ph) - .1, g.k(ph) - .1 + dur); // 0→1 as it is spoken
    c.save(); g.rect(0, 0, 1000, 1000, pal.panel); sc.draw(g); c.restore();
  };

  const pal = WORLDS[s.world], ladder = scripts.filter(x => x.ladder === s.ladder), idx = ladder.findIndex(x => x.id === s.id);
  function frame(c, T, wide) {
    const [VW, VH] = wide ? [1920, 1080] : [1080, 1920], g = toolkit(c, pal);
    const S = wide ? { x: 890, y: 50, k: .98 } : { x: 40, y: 390, k: 1 };
    g.rect(0, 0, VW, VH, pal.bg);
    // header
    const hx = wide ? 70 : 60, hy = wide ? 90 : 170, hw = wide ? 760 : 960;
    g.text(`${s.ladder === 'Code' ? 'Code' : 'Craft'} ladder, level ${s.id}`, hx, hy, { size: 36, w: 500, align: 'left', fill: pal.b });
    g.font(wide ? 84 : 78); const lines = []; for (const w of s.title.split(' ')) { const l = lines.at(-1); if (l != null && c.measureText(l + ' ' + w).width < hw && (wide ? 1 : c.measureText(s.title).width < hw)) lines[lines.length - 1] += ' ' + w; else if (l != null && !wide) lines[lines.length - 1] += ' ' + w; else lines.push(w); }
    const ty = hy + (wide ? 84 : 78); lines.forEach((l, i) => g.text(l, hx, ty + i * 88, { size: wide ? 84 : 78, align: 'left', max: hw }));
    const py = ty + (lines.length - 1) * 88 + (wide ? 80 : 74), pw = Math.min(hw, 960), gap = 8, bw = (pw - gap * (ladder.length - 1)) / ladder.length;
    ladder.forEach((_, i) => g.rect(hx + i * (bw + gap), py, bw, 12, { fill: i < idx ? pal.a + '88' : i === idx ? pal.a : INK + '2A', r: 6 }));
    // stage, with a short wipe between scenes
    let i = scenes.length - 1; while (i && scenes[i].start > T) i--;
    c.save(); c.translate(S.x, S.y); c.scale(S.k, S.k); c.beginPath(); c.roundRect(0, 0, 1000, 1000, 40); c.clip();
    const wp = i ? io((T - scenes[i].start) / .35) : 1;
    if (wp < 1) { drawStage(c, pal, i - 1, scenes[i].start - .001); c.beginPath(); c.rect(0, 0, 1000 * wp, 1000); c.clip(); }
    drawStage(c, pal, i, T); c.restore();
    // captions
    const k = chunks.find(k => T >= k.s - .05 && T < k.e);
    if (k) {
      const size = wide ? 72 : 80; g.font(size); const sp = size * .26, rows = [[]]; const max = wide ? 760 : 900;
      let w = 0; for (const x of k.words) { const m = c.measureText(x.w).width; if (w + m > max && rows.at(-1).length) { rows.push([]); w = 0; } rows.at(-1).push([x, m]); w += m + sp; }
      const cy = wide ? 760 : 1500;
      rows.forEach((r, ri) => { const rw = r.reduce((a, b) => a + b[1] + sp, -sp); let x = wide ? hx : 540 - rw / 2; for (const [wd, m] of r) { g.text(wd.w, x, cy + (ri - (rows.length - 1) / 2) * size * 1.12, { size, align: 'left', fill: T >= wd.s - .04 && T < wd.e + .06 ? pal.a : INK }); x += m + sp; } });
    }
  }
  return { frame, total, scenes, drawStage: (c, T) => { let i = scenes.length - 1; while (i && scenes[i].start > T) i--; drawStage(c, pal, i, T); } };
}

function nextCard(g, next) {
  const n = WORLDS[next.world], p = back(seg(g.t, .1, .6)); g.rect(0, 0, 1000, 1000, n.bg);
  g.with({ x: 500, y: 385, s: p }, () => { g.rect(-190, -190, 380, 380, { fill: n.a, r: 60 }); g.text(next.id, 0, 8, { size: 230, fill: DARK, max: 320 }); });
  g.text('Next level', 500, 130, { size: 48, w: 500, fill: n.b });
  const words = next.title.split(' '), half = next.title.length > 16 ? Math.ceil(words.length / 2) : words.length;
  g.with({ x: 500, y: 760, al: seg(g.t, .3, .6) }, () => g.text(words.slice(0, half).join(' ') + (half < words.length ? '\n' + words.slice(half).join(' ') : ''), 0, 0, { size: 104, max: 880 }));
}
export { createCanvas };
