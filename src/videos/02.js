import { seg, io, lerp, TAU } from '../draw.js';
const alien = (g, x, y, s, f, col) => g.with({ x, y, s }, () => { const rows = ['..#..#..', '.######.', '##.##.##', '########', f ? '.#.##.#.' : '#.#..#.#']; rows.forEach((r, j) => [...r].forEach((ch, i) => ch === '#' && g.rect(i * 10 - 40, j * 10 - 25, 10.5, 10.5, col))); });
export default [
  [0, g => { // fewer aliens, faster march
    g.rect(0, 0, 1000, 1000, '#070B14'); const N = 24, dead = Math.floor(io(g.t / (g.d * .85)) * 20), alive = N - dead;
    let ph = 0; const steps = 60; for (let i = 0; i < steps; i++) { const q = g.t * i / steps; ph += (g.t / steps) * (24 / (24 - Math.floor(io(q / (g.d * .85)) * 20))) * .14; }
    const x = Math.sin(ph * TAU) * 110, order = [...Array(N).keys()].sort((a, b) => (a * 7919 % 24) - (b * 7919 % 24));
    for (let i = 0; i < N; i++) if (!order.slice(0, dead).includes(i)) alien(g, 190 + (i % 6) * 124 + x, 200 + Math.floor(i / 6) * 115, 1.05, Math.floor(ph * 8) % 2, i < 12 ? g.b : g.a);
    const target = order[Math.min(dead, N - 1)], tx = 190 + (target % 6) * 124 + x; g.rect(tx - 45, 810, 90, 30, { fill: g.green, r: 6 }); g.rect(tx - 9, 785, 18, 30, g.green); g.rect(tx - 4, 780 - (g.t * 900 % 500), 8, 40, '#fff');
    g.text(`${alive} left`, 60, 930, { size: 60, mono: 1, align: 'left', fill: g.ink }); g.text('Speed', 480, 930, { size: 48, align: 'left' }); g.rect(640, 910, 300, 40, { fill: g.bg, r: 20 }); g.rect(640, 910, lerp(60, 300, dead / 20), 40, { fill: g.red, r: 20 });
  }],
  ['With fewer aliens to draw', g => { // slow vs fast computer
    const fix = g.k('Multiply movement'), dt = g.t > fix, tt = dt ? g.t - fix : g.t % 4.2;
    [['Slow laptop, 15 fps', 15, 60], ['Gaming PC, 60 fps', 60, 540]].forEach(([l, fps, y], i) => {
      const cyc = dt ? tt % 3 : tt, f = Math.floor(cyc * fps), px = dt ? f / fps / 3 * 780 : Math.min(f * 3.4, 780);
      g.rect(40, y, 920, 400, { fill: g.bg, r: 24 }); g.text(l, 80, y + 55, { size: 46, align: 'left', fill: i ? g.a : g.b });
      g.rect(40, y + 330, 920, 70, { fill: g.dark, r: 20 }); for (let k = 0; k <= 10; k++) g.rect(75 + k * 85, y + 330, 6, 18, g.ink);
      g.hero(120 + px, y + 330, { s: 1.35, run: px / 90, color: i ? g.a : g.b });
    });
    g.tag(dt ? '× delta time: they match' : 'Same code, different speed', 500, 500, { size: 54, fill: dt ? g.green : g.red, color: dt ? g.dark : '#fff', p: dt ? seg(g.t, fix, fix + .4) : seg(g.t, 1.5, 1.9) });
  }],
  ['The movement itself is vectors', g => { // drifting ship
    g.rect(0, 0, 1000, 1000, '#070B14'); g.stars(70);
    [[190, 730, 80], [800, 210, 95], [820, 800, 55]].forEach(([x, y, r], j) => g.poly(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + g.t * .3 * (j % 2 ? 1 : -1), q = r * (.8 + .3 * ((i * 7 + j) % 3) / 2); return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), { stroke: g.ink + '99', lw: 6 }));
    const th = g.k('Thrust adds'), dr = g.k('keeps drifting'), t = g.t, thr = t > th && t < dr;
    const vx = 26 + (t > th ? 0 : 0), vy = t > th ? -42 * Math.min(t - th, dr - th) / (dr - th) : 0; const x = 200 + t * vx, y = 560 + (t > th ? (t < dr ? vy * (t - th) / 2 : -42 * (dr - th) / 2 - 42 * (t - dr)) : 0);
    const rot = -Math.PI / 2 * io(seg(t, th - .8, th)); 
    g.with({ x, y, rot }, () => { g.poly([[70, 0], [-45, -42], [-22, 0], [-45, 42]], { stroke: g.a, lw: 9 }); if (thr) g.poly([[-32, -18], [-80 - 30 * Math.abs(Math.sin(t * 30)), 0], [-32, 18]], { stroke: g.red, lw: 8 }); });
    g.arrow(x, y, x + 210, y + vy * 4.5, { stroke: g.b, lw: 12, head: 36, p: g.on('velocity,', .6) }); g.tag('velocity', x + 260, y + vy * 4.5 - 60, { fill: g.b, p: g.on('velocity,') });
    if (thr) { g.arrow(x, y - 20, x, y - 220, { stroke: g.red, lw: 12, head: 36, p: g.on('Thrust adds') }); g.tag('thrust', x - 40, y - 265, { fill: g.red, color: '#fff', p: g.on('Thrust adds') }); }
    g.tag('engine off, still drifting', 500, 930, { p: g.on('keeps drifting'), size: 46 });
    if (t < th) ['position', 'velocity', 'acceleration'].forEach((s, i) => g.tag(s, 200 + i * 300, 90, { size: 42, p: g.on(['Position,', 'velocity,', 'acceleration,'][i]) }));
  }],
];
