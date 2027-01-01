// A shield made of contour lines. Traffic arrives from the right: what is allowed goes
// through, and the rest stops at the edge and makes the lines ripple.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, seeded, type Point } from "../scene";
import { WHITE, ball, camera, comet, fill, glow, ribbon, sample, stroke, type V3 } from "../flow";

// Right half of the outline, top to tip: three curves, in units of the half width.
const CURVES: Point[][] = [
  [[0, 1.16], [0.34, 1.1], [0.55, 0.9], [0.86, 0.87]], [[0.86, 0.87], [1.02, 0.85], [1.06, 0.72], [1.05, 0.46]], [[1.05, 0.46], [1.02, -0.42], [0.66, -0.98], [0, -1.34]],
];
const bezier = ([a, b, c, d]: Point[], k: number): Point => [0, 1].map(i => a[i] * (1 - k) ** 3 + 3 * b[i] * k * (1 - k) ** 2 + 3 * c[i] * k * k * (1 - k) + d[i] * k ** 3) as Point;
const HALF = [14, 8, 30].flatMap((n, j) => Array.from({ length: n }, (_, i) => bezier(CURVES[j], i / n)));
const OUTLINE: Point[] = [...HALF, [0, -1.34], ...HALF.slice(1).reverse().map(([x, y]): Point => [-x, y])];
const LEVELS = 15, LANES = [0.62, 0.3, 0, -0.34, -0.62], SIZE = 3.55, T = 4.2, START = 2.05, SPAN = 4.1;
const edge = (y: number) => { let best = 1; for (const [a, b] of HALF) if (Math.abs(b - y) < 0.05) best = a; return best; };

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, P = camera(x, y, u, 0.3 * Math.sin(t * 0.45) + mx * 0.5, 0.08 * Math.sin(t * 0.6));
  const packets = sample(9, (_, i) => {
    const s = t / T + i / 10, id = Math.floor(s) * 10 + i, lane = LANES[Math.floor(seeded(id + 3) * LANES.length)], ok = seeded(id + 77) > 0.55;
    return { k: s % 1, lane, ok, hit: (START - edge(lane)) / SPAN, id };
  });
  const route = (lane: number, id: number) => (k: number) => P([(START - k * SPAN) * SIZE, (lane + 0.05 * Math.sin(k * 9 + id)) * SIZE, 0.2]);
  const fade = (k: number) => clamp(k * 9, 0, 1) * clamp((1 - k) * 7, 0, 1);
  packets.filter(p => p.ok).forEach(p => comet(v, route(p.lane, p.id), p.k, 0.16, u * 0.12, pal.teal, fade(p.k)));

  const waves = packets.filter(p => !p.ok && p.k > p.hit).map(p => ({ x: edge(p.lane), y: p.lane, s: (p.k - p.hit) * T }));
  const at = ([a, b]: Point, s: number): { p: V3; near: number } => {
    let push = 0, near = 0;
    for (const w of waves) {
      const d = Math.hypot(a * s - w.x, b * s - w.y), e = Math.exp(-((d - w.s * 0.85) ** 2) * 16) * Math.exp(-w.s * 1.3);
      push -= e * 0.13; near += e * 1.5;
    }
    const breathe = 1 + 0.012 * Math.sin(t * 1.4 + s * 7);
    return { p: [a * (s * breathe + push) * SIZE, b * (s * breathe + push) * SIZE, (1 - s * s) * 1.5 - 0.3], near: clamp(near, 0, 1) };
  };
  const rim = OUTLINE.map(p => P(at(p, 1).p)), top = y - 1.2 * SIZE * u, g = ctx.createLinearGradient(x - 3 * u, top, x + 3 * u, y + 1.3 * SIZE * u);
  g.addColorStop(0, css(mix(pal.pink, pal.paper, pal.dark ? 0.62 : 0.72), 0.94)); g.addColorStop(1, css(mix(pal.violet, pal.paper, pal.dark ? 0.84 : 0.86), 0.94));
  fill(v, rim, g);
  for (let n = 0; n < LEVELS; n++) {
    const s = 1 - (n / (LEVELS - 1)) * 0.7, pts = OUTLINE.map(p => at(p, s)), tone = mix(prism(pal, (n / LEVELS) * 0.62), WHITE, pal.dark ? 0.12 : 0), Q = pts.map(p => P(p.p));
    stroke(v, Q, css(tone, n ? 0.72 : 1), n ? 1.3 : 2.6, true);
    if (pts.some(p => p.near > 0.05)) ribbon(v, Q, k => css(pal.dark ? WHITE : pal.pink, pts[Math.round(k * (Q.length - 1))].near), 2.2, 1);
  }
  // Keyhole
  const [kx, ky] = P([0, 0.1, 1.5]), r = u * 0.46, hole = css(pal.dark ? WHITE : mix(pal.violet, pal.shade, 0.5));
  glow(v, [kx, ky], u * 2.1, c, 0.5); ctx.fillStyle = hole; ctx.beginPath(); ctx.arc(kx, ky - r * 0.35, r, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(kx - r * 0.42, ky); ctx.quadraticCurveTo(kx - r * 0.5, ky + r, kx - r * 0.78, ky + r * 1.75); ctx.quadraticCurveTo(kx, ky + r * 2.15, kx + r * 0.78, ky + r * 1.75); ctx.quadraticCurveTo(kx + r * 0.5, ky + r, kx + r * 0.42, ky); ctx.fill();

  packets.filter(p => !p.ok).forEach(p => {
    const s = (p.k - p.hit) * T, path = route(p.lane, p.id);
    if (s < 0) return comet(v, path, p.k, 0.16, u * 0.12, pal.pink, fade(p.k));
    const [hx, hy] = path(p.hit); glow(v, [hx, hy], u * (0.5 + s), pal.pink, clamp(0.8 - s * 1.4, 0, 1));
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4, d = u * s * (1.6 + seeded(p.id + i) * 1.4); ball(v, [hx + Math.cos(a) * d, hy + Math.sin(a) * d + s * s * u], u * 0.07, pal.pink, clamp(1 - s * 1.5, 0, 1)); }
  });
};
export default draw;
