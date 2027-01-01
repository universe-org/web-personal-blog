// A field of signals that looks calm until you look closer: the lens shows what is going
// on inside each line, and in pink what is out of the ordinary.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, TAU, type Point } from "../scene";
import { WHITE, ball, glow, sample, stroke } from "../flow";

const ROWS = 19, FIELD = 5.1, LENS = 2.25, ZOOM = 1.45;
/** What line n is really doing at s. */
const signal = (n: number, s: number, t: number) => {
  const at = ((((s - t * 0.55 + n * 1.3) % 5) + 5) % 5) - 2.5, odd = (n * 7) % 5 === 1 ? Math.exp(-5 * at * at) : 0;
  return { h: 0.1 * Math.sin(s * 5.2 + n * 2 + t * 2) * Math.sin(s * 1.7 + n) + 0.05 * Math.sin(s * 11 - t * 3 + n) + odd * 0.62, odd };
};

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, lx = 1.55 * Math.sin(t * 0.42) + mx * 2, ly = 1.25 * Math.sin(t * 0.31 + 1.2) - 0.35, X = x + lx * u, Y = y + ly * u, r = LENS * u;
  const rows = sample(ROWS - 1, k => (k * 2 - 1) * 4.7), calm = (s: number, h: number) => h + 0.13 * Math.sin(s * 0.8 + h * 0.7 + t * 0.6) + 0.07 * Math.sin(s * 1.6 - h + t * 0.4);
  rows.forEach((h, n) => { // from afar every line looks fine
    const half = Math.sqrt(Math.max(FIELD ** 2 - h * h, 0)), tone = mix(c, prism(pal, n / ROWS), 0.35), g = ctx.createLinearGradient(x - half * u, 0, x + half * u, 0);
    g.addColorStop(0, css(tone, 0)); g.addColorStop(0.25, css(tone, 0.55)); g.addColorStop(0.75, css(tone, 0.55)); g.addColorStop(1, css(tone, 0));
    stroke(v, sample(60, (k): Point => { const s = (k * 2 - 1) * half; return [x + s * u, y + (calm(s, h) - signal(n, s, t).h * 0.18) * u]; }), g, 1.3);
  });

  // Handle
  const a = 0.82, hx = Math.cos(a), hy = Math.sin(a), grip = (from: number, to: number, w: number, col: string) => stroke(v, [[X + hx * from * u, Y + hy * from * u], [X + hx * to * u, Y + hy * to * u]], col, w * u);
  const metal = pal.dark ? mix(c, pal.paper, 0.35) : mix(c, pal.shade, 0.25); grip(LENS + 0.1, LENS + 0.7, 0.2, css(mix(metal, WHITE, 0.3))); grip(LENS + 0.75, LENS + 2.1, 0.46, css(metal)); grip(LENS + 0.85, LENS + 2, 0.12, css(mix(metal, WHITE, 0.45), 0.8));

  glow(v, [X, Y], r * 1.7, c, pal.dark ? 0.3 : 0.2);
  ctx.save(); ctx.beginPath(); ctx.arc(X, Y, r, 0, TAU); ctx.clip();
  const g = ctx.createRadialGradient(X - r * 0.3, Y - r * 0.4, 0, X, Y, r); g.addColorStop(0, css(mix(c, pal.paper, pal.dark ? 0.78 : 0.9))); g.addColorStop(1, css(mix(c, pal.paper, pal.dark ? 0.92 : 0.72))); ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r * 2, r * 2);
  rows.forEach((h, n) => {
    if (Math.abs(h - ly) * ZOOM > LENS + 1) return;
    const pts = sample(90, k => { const s = lx + ((k * 2 - 1) * LENS) / ZOOM, { h: d, odd } = signal(n, s, t); return { p: [x + (lx + (s - lx) * ZOOM) * u, y + (ly + (calm(s, h) - d - ly) * ZOOM) * u] as Point, odd }; });
    for (let i = 0; i < 90; i += 2) stroke(v, pts.slice(i, i + 3).map(q => q.p), css(mix(mix(c, WHITE, pal.dark ? 0.35 : 0), pal.pink, clamp(pts[i].odd * 2, 0, 1))), 2);
    const top = pts.reduce((m, q) => (q.odd > m.odd ? q : m)); if (top.odd > 0.9) { glow(v, top.p, u * 0.75, pal.pink, 0.7); ball(v, top.p, u * 0.13, pal.pink); }
  });
  ctx.restore();
  const rim = ctx.createLinearGradient(X - r, Y - r, X + r, Y + r); rim.addColorStop(0, css(mix(c, WHITE, 0.55))); rim.addColorStop(1, css(mix(c, pal.violet, 0.6)));
  const arc = (q: number, from: number, to: number): Point[] => sample(48, k => { const w = from + (to - from) * k; return [X + Math.cos(w) * q, Y + Math.sin(w) * q]; });
  stroke(v, arc(r, 0, TAU), rim, u * 0.2); stroke(v, arc(r * 0.86, 3.5, 4.4), css(WHITE, 0.55), u * 0.1);
};
export default draw;
