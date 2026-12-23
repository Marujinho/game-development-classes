import { seg, io, out, back, lerp, TAU, clamp } from '../draw.js';

const level = g => { g.sky('#7CC7F2', '#CDEBFA'); g.hills(760, 160, .004, 40, '#8FD19E'); g.rect(0, 800, 1000, 200, '#7A4B2A'); g.rect(0, 800, 1000, 34, '#4FB06A'); g.rect(620, 560, 240, 50, { fill: '#C9763B', r: 8 }); };

export default [
  [0, g => { // hero frozen mid-jump, frames counting
    level(g); const f = Math.floor(g.t * 60), step = Math.floor(g.t * 8) / 8, p = (step % 3) / 3;
    for (let i = 1; i < 5; i++) { const q = clamp(p - i * .06); g.hero(lerp(120, 740, q), lerp(800, 560, q) - Math.sin(q * Math.PI) * 300, { s: 1.3, air: 1, al: .12 * (5 - i) }); }
    g.hero(lerp(120, 740, p), lerp(800, 560, p) - Math.sin(p * Math.PI) * 300, { s: 1.3, air: p > 0 && p < 1 });
    g.rect(40, 40, 430, 110, { fill: g.dark, r: 20 }); g.text(`frame ${String(f).padStart(3, '0')}`, 255, 98, { size: 60, mono: 1, fill: g.a });
    g.tag('60 every second', 740, 95, { p: g.on('sixty times'), size: 46 });
  }],
  ['First, it reads', g => {
    const L = ['Input', 'Update', 'Draw'], cues = [0, g.k('Second, it updates'), g.k('Third, it draws')], again = g.k('Then it does');
    const spin = g.t > again ? (g.t - again) ** 2 * .9 : 0, act = g.t > again ? Math.floor(spin * 3) % 3 : cues.filter(q => g.t >= q).length - 1;
    const C = [500, 500], R = 300;
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * TAU / 3, on = seg(g.t, cues[i], cues[i] + .6); g.arc(...C, R, a + .46, a + .46 + (TAU / 3 - 1) * on, { stroke: g.ink, lw: 14 }); if (on >= 1) { const e = a + TAU / 3 - .54; g.with({ x: C[0] + R * Math.cos(e), y: C[1] + R * Math.sin(e), rot: e + Math.PI / 2 }, () => g.poly([[30, 0], [-14, -28], [-14, 28]], g.ink)); } }
    if (spin) { const a = -Math.PI / 2 + spin * TAU; for (let i = 0; i < 14; i++) g.circ(C[0] + R * Math.cos(a - i * .05 * Math.min(4, 1 + spin)), C[1] + R * Math.sin(a - i * .05 * Math.min(4, 1 + spin)), 22 - i, { fill: g.b }); }
    L.forEach((l, i) => { const a = -Math.PI / 2 + i * TAU / 3; g.pop(seg(g.t, cues[i], cues[i] + .4), C[0] + R * Math.cos(a), C[1] + R * Math.sin(a), () => g.bubble(0, 0, 125, l, act === i, { size: 52 })); });
    // what each step does, in the middle
    g.with({ x: -300, y: -300, s: 1.6 }, () => {
    if (act === 0) { const d = Math.floor(g.t * 2) % 2; g.rect(430, 450 + d * 16, 140, 120, { fill: g.a, r: 26 }); g.poly([[500, 475 + d * 16], [545, 540 + d * 16], [455, 540 + d * 16]], g.dark); }
    if (act === 1) { g.hero(500 + Math.sin(g.t * 5) * 50, 570, { run: g.t * 2.5, dir: Math.cos(g.t * 5) > 0 ? 1 : -1 }); }
    if (act === 2) g.screen(420, 440, 160, 110, () => { g.rect(0, 0, 160, 110 * seg(g.t % .7, 0, .5), '#7CC7F2'); g.rect(0, 80, 160, 30 * (g.t % .7 > .4), '#4FB06A'); });
    });
  }],
  ['Fighting games make it', g => { // a punch stepped frame by frame
    const N = 14, f = Math.floor(g.t * 3) % N, reach = f < 4 ? 0 : f < 7 ? 1 : lerp(1, 0, (f - 6) / 8), col = f < 4 ? g.b : f < 7 ? g.red : g.a;
    g.sky(g.panel, g.bg); g.rect(0, 690, 1000, 310, g.panel);
    const hit = f >= 5 && f < 11;
    g.hero(330, 690, { s: 2, rot: reach * .08 }); g.rect(360, 520, 60 + 230 * reach, 50, { fill: g.dark, r: 25 }); g.circ(420 + 230 * reach, 545, 36, g.red);
    g.hero(740 + (hit ? 40 : 0), 690, { s: 2, dir: -1, color: g.b, rot: hit ? .22 : 0, sad: hit });
    if (f === 5) for (let i = 0; i < 8; i++) g.path([[660 + 50 * Math.cos(i * .785), 540 + 50 * Math.sin(i * .785)], [660 + 100 * Math.cos(i * .785), 540 + 100 * Math.sin(i * .785)]], 1, { stroke: g.a, lw: 12 });
    for (let i = 0; i < N; i++) g.rect(52 + i * 64.5, 780, 56, 74, { fill: i <= f ? (i < 4 ? g.b : i < 7 ? g.red : g.a) : g.bg, r: 8 });
    [['start-up', 0, 4, g.b], ['hits', 4, 3, g.red], ['recovery', 7, 7, g.a]].forEach(([s, a, n, c]) => g.text(s, 52 + (a + n / 2) * 64.5, 895, { size: 40, fill: c }));
    g.rect(50, 50, 330, 100, { fill: g.dark, r: 20 }); g.text(`frame ${f + 1}`, 215, 103, { size: 56, mono: 1, fill: col });
    g.tag('2 frames too slow', 730, 100, { p: g.on('two frames'), size: 48, fill: g.red, color: '#fff' });
  }],
  ['Input, update, draw', g => { ['Input.', 'Update.', 'Draw.', 'Repeat.'].forEach((s, i) => g.big(s, 200 + i * 200, { p: g.on(['Input', 'update', 'draw', 'Repeat'][i], .3), size: 170, fill: i === 3 ? g.a : g.ink })); }],
];
