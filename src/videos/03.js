import { seg, io, out, lerp, clamp } from '../draw.js';
export default [
  [0, g => { // landing, art fades into boxes
    const bx = io(seg(g.t, g.k('the game doesn’t see'), g.k('mushroom kingdom'))), t = g.t % 2.2, y = 640 - Math.max(0, Math.sin(clamp(t / 1.4) * Math.PI)) * 380;
    g.with({ al: 1 - bx }, () => { g.sky('#7CC7F2', '#CDEBFA'); g.hills(820, 200, .004, 300, '#8FD19E'); g.rect(230, 640, 540, 90, { fill: '#C9763B', r: 12 }); g.rect(230, 640, 540, 28, { fill: '#4FB06A', r: 12 }); g.rect(320, 730, 360, 270, '#A65F2E'); g.hero(500, y, { s: 2.2, air: y < 638, squash: y > 636 && t < 1.65 ? 1 : 0 }); });
    if (bx > 0) g.with({ al: bx }, () => { const hit = y > 625; g.rect(230, 640, 540, 90, { stroke: g.b, lw: 10, fill: g.b + '33' }); g.rect(412, y - 215, 176, 215 + (hit ? 14 : 0), { stroke: hit ? g.red : g.a, lw: 10, fill: (hit ? g.red : g.a) + '33' }); });
    g.tag('two rectangles', 500, 860, { size: 60, p: g.on('two rectangles') });
  }],
  ['Collision is two jobs', g => {
    const rs = g.k('Second, response'), cyc = 3.2, tt = g.t < rs ? Math.min(g.t % cyc, 2) : 2 + Math.min((g.t - rs) % cyc, 2), resp = g.t >= rs;
    let x = lerp(60, 400, io(tt / 1.6)); if (resp) x = lerp(400, 300, out((tt - 2) / .5)); const hit = !resp ? x + 300 > 621 : tt < 2.35;
    ['1. Detect', '2. Respond'].forEach((s, i) => { const on = resp === !!i; g.rect(50 + i * 460, 60, 440, 130, { fill: on ? g.a : g.bg, r: 24 }); g.text(s, 270 + i * 460, 128, { size: 66, fill: on ? g.dark : g.ink }); });
    if (g.t < g.k('Most games use')|| g.t > rs) { g.rect(x, 370, 300, 300, { fill: hit ? g.red : g.a, r: 12 }); g.rect(620, 370, 300, 300, { fill: hit ? g.red : g.b, r: 12 }); if (hit) g.rect(620, 370, Math.max(0, x + 300 - 620), 300, '#fff'); if (resp) g.arrow(x + 220, 740, x + 60, 740, { lw: 14, head: 44, p: seg(tt, 2.05, 2.4) }); }
    else { const w = Math.sin(g.t * 3) * 12; g.hero(290, 650 + w, { s: 2.6 }); g.rect(180, 325 + w, 250, 335, { stroke: g.red, lw: 10, r: 4 }); g.with({ x: 720, y: 500 - w, rot: g.t }, () => { for (let i = 0; i < 8; i++) g.with({ rot: i * .785 }, () => g.poly([[90, -28], [150, 0], [90, 28]], g.b)); g.circ(0, 0, 105, g.b); g.circ(0, 0, 45, g.panel); }); g.circ(720, 500 - w, 152, { stroke: g.red, lw: 10 }); g.text('box', 290, 740, { size: 50 }); g.text('circle', 720, 740, { size: 50 }); }
    g.tag('Touching? ' + (hit ? 'YES' : 'no'), 500, 880, { size: 60, fill: hit ? g.red : g.ink, color: hit ? '#fff' : g.dark, p: resp || (g.t > g.k('Most games use') && g.t < rs) ? 0 : 1 });
    if (resp) ['Push back', 'Bounce', 'Take damage'].forEach((s, i) => g.tag(s, 185 + i * 300, 880, { size: 46, p: g.on(['Push Mario', 'Bounce the', 'Take damage'][i]) }));
  }],
  ['Fighting games split', g => {
    g.sky(g.panel, g.bg); g.rect(0, 780, 1000, 220, g.dark); const c = g.t % 2, r = c < .5 ? 0 : c < .7 ? io((c - .5) / .2) : c < 1.1 ? 1 : 1 - io((c - 1.1) / .4), hit = c > .66 && c < 1.4, view = g.on('Turn on the hitbox', .8);
    g.with({ al: 1 - view * .85 }, () => { g.hero(300, 780, { s: 3 }); g.rect(340, 540, 70 + 250 * r, 60, { fill: g.dark, r: 30 }); g.circ(410 + 250 * r, 570, 46, g.ink); g.hero(760 + hit * 30, 780, { s: 3, dir: -1, color: g.b, sad: hit, rot: hit * .1 }); });
    const h = g.on('hurtboxes'), x = g.on('hitboxes'); if (h > 0) g.with({ al: h }, () => { for (const [a, b, w, q] of [[170, 410, 265, 270], [205, 680, 190, 100], [625 + hit * 30, 410, 265, 270], [660 + hit * 30, 680, 190, 100]]) g.rect(a, b, w, q, { stroke: g.green, fill: g.green + '40', lw: 8 }); });
    if (x > 0 && r > .2) g.with({ al: x }, () => g.rect(420, 515, 40 + 250 * r, 110, { stroke: g.red, fill: g.red + '66', lw: 8 }));
    g.tag('hurtbox', 200, 330, { fill: g.green, size: 50, p: h }); g.tag('hitbox', 560, 440, { fill: g.red, color: '#fff', size: 50, p: r > .2 ? x : 0 }); g.tag('Hit!', 520, 220, { size: 90, fill: g.a, p: hit && g.t > g.k('the hit lands') - .2 ? seg(c, .66, .8) : 0 });
  }],
  ['a fight between colored', g => { g.big('Games are\nrectangles\nin disguise', 380, { p: seg(g.t, 0, .4), size: 150 }); for (let i = 0; i < 5; i++) g.rect(80 + i * 175, 730 + Math.sin(g.t * 4 + i) * 40, 140, 140, { stroke: [g.a, g.b, g.red, g.green, g.ink][i], lw: 12, r: 6 }); }],
];
