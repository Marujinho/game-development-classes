import { seg, io, lerp, clamp, rnd } from '../draw.js';
const cliff = g => { g.sky('#F7B27A', '#FBE3C0'); g.hills(900, 260, .005, 90, '#D98F70'); g.rect(0, 620, 520, 380, '#4B3A5E'); g.rect(0, 620, 520, 30, '#8B6FB0'); };
export default [
  [0, g => {
    cliff(g); const q = g.k('ledge'), run = Math.min(g.t / q, 1), x = lerp(60, 620, run), hang = g.t >= q;
    g.hero(x, 620, { s: 2, run: hang ? 0 : g.t * 2.4, air: hang }); if (hang) { g.path([[520, 640], [700, 640]], 1, { stroke: g.dark, lw: 8, dash: [18, 20] }); g.text('?', 760, 420, { size: 200, fill: g.dark }); }
    g.tag('Should this jump work?', 500, 130, { size: 62, p: seg(g.t, .8, 1.2) }); g.tag('Yes. On purpose.', 500, 850, { size: 62, fill: g.green, p: g.on('It’s on purpose') });
  }],
  ['It’s called coyote time', g => {
    const b = g.k('Press jump a moment'), buf = g.t > b, t = (buf ? g.t - b : g.t) % 3.2 / 3.2; g.rect(0, 0, 1000, 1000, g.panel);
    g.clip(0, 0, 1000, 640, () => { g.with({ y: -50 }, () => cliff(g)); if (!buf) { const e = .45, j = .56; const x = lerp(80, 880, t), y = t < e ? 570 : t < j ? 570 + (t - e) * 60 : 577 - Math.sin((t - j) / (1 - j) * Math.PI) * 260; g.hero(x, y, { s: 1.7, run: t < e ? g.t * 2.4 : undefined, air: t >= e }); if (t > j && t < j + .2) g.tag('jump!', x, y - 260, { fill: g.green, size: 46 }); }
      else { const l = .5, y = t < l ? lerp(130, 570, (t / l) ** 2) : 570 - Math.sin((t - l) / (1 - l) * Math.PI) * 300; g.hero(260, y, { s: 1.7, air: 1 }); if (t > .36 && t < .58) g.tag(t < l ? 'pressed early' : 'jump!', 620, y - 100, { fill: t < l ? g.b : g.green, size: 50 }); } });
    const X = p => 60 + p * 880, mark = buf ? .5 : .45, w0 = buf ? .34 : .45, w1 = buf ? .5 : .63; g.rect(60, 790, 880, 36, { fill: g.bg, r: 18 }); g.rect(X(w0), 770, X(w1) - X(w0), 76, { fill: g.green, r: 10 }); g.rect(X(mark) - 5, 740, 10, 136, g.ink); g.circ(X(t), 808, 26, g.a);
    g.text(buf ? 'landing' : 'ledge', X(mark), 710, { size: 44 }); g.tag(buf ? 'input buffer' : 'coyote time', X((w0 + w1) / 2), 925, { size: 54, fill: g.green });
  }],
  ['The other half of game feel', g => {
    const cyc = 1.5, t = g.t % cyc, H = .4;
    [0, 1].forEach(j => { const x0 = j * 505, fz = j ? .16 : 0, tt = t < H ? t : j ? Math.max(H, t - fz) : t, hit = t >= H, sh = j && hit ? Math.max(0, 1 - (t - H) / .45) : 0;
      g.clip(x0, 0, 495, 1000, () => { g.rect(x0, 0, 495, 1000, j ? g.bg : '#2A3038'); c: { g.with({ x: x0 + sh * 26 * Math.sin(t * 90), y: sh * 20 * Math.cos(t * 77) }, () => { g.rect(-40, 720, 600, 300, g.dark); const lunge = tt < H ? io(tt / H) : 1 - io((tt - H) / .5); g.hero(100 + lunge * 90, 720, { s: 1.8, rot: lunge * .15 }); const k = tt > H ? io((tt - H) / .35) : 0; g.hero(370 + k * (j ? 25 : 0), 720, { s: 1.8, dir: -1, color: hit && j && t < H + fz ? '#fff' : g.b, rot: j * k * .3, sad: hit && j });
        if (j && hit) for (let i = 0; i < 22; i++) { const a = rnd(i) * 6.28, r = (60 + rnd(i + 50) * 260) * io((t - H) / .5); g.circ(290 + Math.cos(a) * r, 610 + Math.sin(a) * r, 16 * (1 - (t - H) / 1.1), i % 2 ? g.a : g.red); } }); } });
      g.text(j ? 'With juice' : 'Plain', x0 + 247, 90, { size: 64, fill: j ? g.a : '#B9C0C8' }); });
    ['shake', 'freeze', 'particles', 'sound'].forEach((s, i) => g.tag(s, 630 + (i % 2) * 230, 850 + Math.floor(i / 2) * 85, { size: 40, p: g.on(['Screen shake', 'tiny freeze', 'particles', 'sound'][i]) }));
  }],
  ['Game feel is invisible', g => { g.big('Fair controls\nare designed', 330, { size: 150, p: seg(g.t, 0, .4) }); g.hero(500 + Math.sin(g.t * 2) * 200, 830 - Math.abs(Math.sin(g.t * 4)) * 130, { s: 1.8, air: 1, dir: Math.cos(g.t * 2) > 0 ? 1 : -1 }); }],
];
