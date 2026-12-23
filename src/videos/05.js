import { seg, io, lerp, TAU } from '../draw.js';
const COL = ['#FF5D5D', '#FFB8DE', '#5BE0E6', '#FFB251'];
export default [
  [0, g => {
    g.rect(0, 0, 1000, 1000, '#080B1C'); for (const [x, y, w, h] of [[60, 60, 880, 60], [60, 880, 880, 60], [60, 60, 60, 340], [880, 60, 60, 340], [60, 600, 60, 340], [880, 600, 60, 340], [260, 240, 480, 60], [260, 700, 480, 60]]) g.rect(x, y, w, h, { stroke: '#3B62E0', lw: 10, r: 26 });
    const sc = g.t > g.k('They’re not'), t = g.t, X = u => ((u % 1400) + 1400) % 1400 - 200, dir = sc ? -1 : 1, tn = g.k('They’re not'), base = sc ? tn * 260 - (t - tn) * 300 : t * 260;
    g.muncher(X(base + 420), 500, 62, t, sc ? Math.PI : 0); for (let i = 1; i < 8; i++) { const x = 1000 - ((t * 60 + i * 130) % 1000); if (!sc && x > X(base + 420) + 60) g.circ(x, 500, 10, g.ink); }
    COL.forEach((c, i) => g.ghost(X(base + 230 - i * 130), 500, { s: 1.15, color: c, t, scared: sc, look: [dir, 0] }));
    g.tag('thinking?', 300, 640, { size: 54, p: sc ? 0 : g.on('thinking') }); g.tag('just switching states', 500, 640, { size: 58, fill: g.a, p: g.on('switching') });
  }],
  ['Chase, where', g => {
    const c = [0, g.k('Scatter, where'), g.k('frightened, when')], r = g.k('A few rules'), act = g.t > r ? [0, 1, 0, 2][Math.floor((g.t - r) / .9) % 4] : c.filter(q => g.t >= q).length - 1;
    const P = [[230, 280], [770, 280], [500, 730]];
    g.arrow(390, 245, 610, 245, { lw: 10, p: seg(g.t, c[1] - .3, c[1]) }); g.arrow(610, 315, 390, 315, { lw: 10, p: seg(g.t, c[1], c[1] + .3) }); g.arrow(300, 425, 400, 590, { lw: 10, p: seg(g.t, c[2] - .3, c[2]) }); g.arrow(700, 425, 600, 590, { lw: 10, p: seg(g.t, c[2] - .3, c[2]) });
    ['Chase', 'Scatter', 'Frightened'].forEach((s, i) => g.pop(seg(g.t, c[i], c[i] + .4), ...P[i], () => { g.circ(0, 0, 155, { fill: act === i ? g.a : g.bg, stroke: g.ink, lw: 8 }); g.ghost(0, -30, { s: 1.05, color: COL[0], scared: i === 2, t: g.t, look: i === 1 ? [-1, -1] : [1, 0] }); g.text(s, 0, 72, { size: 46, fill: act === i ? g.dark : g.ink, max: 250 }); }));
    g.tag('timer', 500, 160, { size: 46, fill: g.b, p: seg(g.t, c[1] + .2, c[1] + .6) }); g.tag('power pellet', 500, 500, { size: 46, fill: g.b, p: seg(g.t, c[2] + .2, c[2] + .6) });
    g.tag('finite state machine', 500, 940, { size: 54, p: g.on('That’s a finite') });
  }],
  ['As games grow', g => {
    const e = g.k('entity component'), t = g.t;
    if (t < e) { const s = g.on('Scenes split'), v = g.on('Events let'); ['Menu', 'Level 1', 'Boss'].forEach((l, i) => g.pop(seg(t, g.k('Scenes split') + i * .2, g.k('Scenes split') + i * .2 + .4), 180 + i * 320, 270, () => { g.rect(-135, -100, 270, 200, { fill: [g.a, g.b, g.red][i], r: 20 }); g.text(l, 0, 0, { size: 54, fill: g.dark }); }));
      if (s > 0) g.text('scenes', 500, 430, { size: 50 }); if (v > 0) { g.circ(200, 700, 90, { fill: g.bg, stroke: g.ink }); g.text('Enemy', 200, 700, { size: 42 }); g.circ(800, 700, 90, { fill: g.bg, stroke: g.ink }); g.text('Score', 800, 700, { size: 42 }); g.path([[300, 700], [700, 700]], 1, { stroke: g.ink + '66', dash: [6, 22] }); const q = (t * .9) % 1; g.circ(lerp(300, 700, q), 700, 24, g.a); g.text('events', 500, 870, { size: 50 }); } }
    else { const tt = t - e, scan = (tt * .35) % 1; for (let i = 0; i < 12; i++) { const x = 60 + (i % 4) * 225, y = 120 + Math.floor(i / 4) * 270; g.pop(seg(tt, i * .06, i * .06 + .35), x + 102, y + 110, () => { g.rect(-102, -110, 204, 220, { fill: g.bg, r: 18, stroke: g.ink + '55', lw: 4 }); ['Position', 'Health', 'Sprite'].forEach((s, j) => { if (j === 1 && i % 5 === 3) return; g.rect(-88, -94 + j * 66, 176, 56, { fill: [g.b, g.red, g.a][j], r: 10 }); g.text(s, 0, -65 + j * 66, { size: 36, fill: g.dark }); }); }); }
      const row = Math.floor(scan * 3), y = 120 + row * 270, x = 60 + (scan * 3 % 1) * 880; g.rect(x - 8, y - 10, 16, 240, { fill: g.ink, r: 8 }); g.tag(['Movement system', 'Damage system', 'Render system'][Math.floor(tt * .35) % 3], 500, 60, { size: 46, p: seg(tt, .8, 1.2) }); g.text('bags of data, processed in bulk', 500, 950, { size: 50, w: 500 }); }
  }],
  ['If you’ve built backends', g => { g.big('Backend design\nwith a clock\nticking', 330, { size: 130, p: seg(g.t, 0, .4) }); g.circ(500, 750, 140, { stroke: g.ink, lw: 16 }); const a = Math.floor(g.t * 4) / 4 * TAU / 4; g.path([[500, 750], [500 + Math.sin(a) * 105, 750 - Math.cos(a) * 105]], 1, { stroke: g.a, lw: 16 }); g.circ(500, 750, 16, g.a); }],
];
