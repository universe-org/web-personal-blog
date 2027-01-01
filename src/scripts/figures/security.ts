// A solid shield with a dial turning behind it. Traffic arrives from the right: the round
// pieces are allowed and go through, the boxes break against it.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point } from "../scene";
import { WHITE, ball, glow } from "../flow";
import { dot, line, poly } from "../iso";

// Half outline, top to tip: straight shoulders, curved sides.
const WIDE = 0.8;
const side = (k: number): Point => { const a = k * 1.5; return [Math.cos(a) ** 0.85 * WIDE, -0.2 + 1.5 * Math.sin(a) / Math.sin(1.5)]; };
const EDGE: Point[] = [[0, -1.2], [0.34, -1.04], [WIDE, -0.9], ...Array.from({ length: 15 }, (_, i) => side(i / 15)), [0, 1.34]];
const OUTLINE: Point[] = [...EDGE, ...EDGE.slice(1, -1).reverse().map(([x, y]): Point => [-x, y])];
const HEX = 0.155, CELLS: Point[] = [];
for (let r = -9; r <= 9; r++) for (let q = -7; q <= 7; q++) CELLS.push([(q + (r & 1) / 2) * HEX * 1.732, r * HEX * 1.5]);
const LANES = [-0.68, -0.34, 0.02, 0.38, 0.7], START = 1.8, SPAN = 3.6, HIT = (START - WIDE) / SPAN;

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, pal, t, mx } = v, S = u * 3.2, turn = 0.3 * Math.sin(t * 0.5) + mx * 0.5, sx = Math.cos(turn);
  const at = ([a, b]: Point, k = 1, back = 0): Point => [x + a * k * sx * S - Math.sin(turn) * back * u * 0.55 - back * u * 0.1, y + (b * k - 0.04) * S + back * u * 0.1];
  const packets = Array.from({ length: 9 }, (_, i) => { const s = t / 3.6 + i / 9, id = Math.floor(s) * 9 + i; return { k: s % 1, y: LANES[Math.floor(seeded(id + 3) * LANES.length)], ok: seeded(id + 77) > 0.5, id }; });
  const fade = (k: number) => clamp(k * 8, 0, 1) * clamp((1 - k) * 6, 0, 1), px = (k: number) => x + (START - k * SPAN) * S;
  const box = (X: number, Y: number, r: number, a: number) => { const o = r * 0.5; poly(v, [[X - r, Y - o], [X, Y], [X, Y + r], [X - r, Y + o]], css(mix(pal.pink, pal.shade, 0.25), a)); poly(v, [[X + r, Y - o], [X, Y], [X, Y + r], [X + r, Y + o]], css(mix(pal.pink, pal.shade, 0.5), a)); poly(v, [[X, Y - r], [X + r, Y - o], [X, Y], [X - r, Y - o]], css(mix(pal.pink, WHITE, 0.25), a)); };

  // The dial: marks, and arcs that turn in opposite directions
  const arc = (r: number, from: number, to: number, col: string, w: number) => { ctx.lineCap = "butt"; ctx.beginPath(); ctx.ellipse(x, y, r * u * (0.9 + 0.1 * sx), r * u, 0, from, to); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); ctx.lineCap = "round"; };
  for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU, r = i % 6 ? 4.72 : 4.55; line(v, [[x + Math.cos(a) * r * u, y + Math.sin(a) * r * u], [x + Math.cos(a) * 4.9 * u, y + Math.sin(a) * 4.9 * u]], css(mix(c, pal.violet, 0.5), i % 6 ? 0.35 : 0.8), i % 6 ? 1 : 2); }
  for (let i = 0; i < 3; i++) { const a = t * 0.22 + (i / 3) * TAU, b = -t * 0.34 + (i / 3) * TAU; arc(5.25, a, a + 1.25, css(pal.violet, 0.75), u * 0.13); arc(4.2, b, b + 0.7, css(pal.teal, 0.6), u * 0.08); }

  packets.filter(p => p.ok).forEach(p => { const Y = y + p.y * S, X = px(p.k), a = fade(p.k); line(v, [[X + u * 1.3, Y], [X + u * 0.35, Y]], css(pal.teal, 0.5 * a), 2); glow(v, [X, Y], u * 0.8, pal.teal, 0.4 * a); ball(v, [X, Y], u * 0.24, pal.teal, a); });

  for (let i = 6; i >= 1; i--) poly(v, OUTLINE.map(p => at(p, 1, i / 6)), css(mix(c, pal.shade, 0.6)), i === 6 ? css(mix(c, pal.shade, 0.3)) : undefined);
  // A steel frame cut in facets, each catching the light by where it faces
  const IN = 0.87;
  OUTLINE.forEach((p, i) => { const q = OUTLINE[(i + 1) % OUTLINE.length], nx = q[1] - p[1], ny = p[0] - q[0], l = Math.hypot(nx, ny), lit = clamp((-nx * 0.5 - ny * 0.85) / l, -1, 1), col = css(lit > 0 ? mix(c, WHITE, 0.15 + lit * 0.5) : mix(c, pal.shade, 0.12 - lit * 0.42)); poly(v, [at(p), at(q), at(q, IN), at(p, IN)], col, col, 0.8); });
  const inner = OUTLINE.map(p => at(p, IN)), half = (s: number) => poly(v, OUTLINE.filter(p => p[0] * s >= 0).sort((a, b) => a[1] - b[1]).map(p => at(p, IN)), css(mix(mix(pal.pink, pal.violet, 0.6), pal.shade, s < 0 ? 0.28 : 0.5))); // two planes that meet in the middle
  half(-1); half(1);
  ctx.save(); ctx.beginPath(); inner.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.clip();
  for (const cell of CELLS) { // cells light up where something was just stopped
    let lit = 0.03 + 0.03 * Math.sin(t * 1.3 + cell[0] * 5 + cell[1] * 3);
    for (const p of packets) { const s = p.k - HIT; if (!p.ok && s > 0 && s < 0.35) lit += 0.85 * (1 - s / 0.35) * clamp(1 - Math.abs(Math.hypot(cell[0] - WIDE, cell[1] - p.y) - s * 4) * 3.5, 0, 1); }
    poly(v, Array.from({ length: 6 }, (_, i) => at([cell[0] + Math.sin((i * TAU) / 6) * HEX * 0.9, cell[1] + Math.cos((i * TAU) / 6) * HEX * 0.9])), css(WHITE, Math.max(lit, 0)), css(WHITE, 0.12));
  }
  ctx.restore();
  line(v, [...inner, inner[0]], css(mix(c, WHITE, 0.5), 0.9), 1.4);

  // A round plate with the padlock
  const disc = (r: number, back = 0) => Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * TAU; return at([Math.cos(a) * r * 0.82, 0.02 + Math.sin(a) * r * 0.82], 1, back); }), [dx, dy] = at([0, 0.02]), metal = ctx.createLinearGradient(dx - S * 0.5, dy - S * 0.5, dx + S * 0.5, dy + S * 0.5);
  metal.addColorStop(0, css(mix(c, WHITE, 0.75))); metal.addColorStop(0.5, css(mix(c, pal.violet, 0.5))); metal.addColorStop(1, css(mix(pal.violet, pal.shade, 0.5)));
  poly(v, disc(0.53, 0.14), css(pal.shade, 0.5)); poly(v, disc(0.52), metal); poly(v, disc(0.44), css(mix(pal.violet, pal.shade, 0.72)), css(WHITE, 0.25));
  const arch = Array.from({ length: 15 }, (_, i): Point => { const a = Math.PI + (i / 14) * Math.PI; return at([Math.cos(a) * 0.11, -0.08 + Math.sin(a) * 0.128]); }), [bx, by] = at([-0.176, -0.022]), [ex, ey] = at([0.176, 0.248]), dark = css(mix(pal.violet, [10, 10, 15], 0.65));
  line(v, [at([-0.11, 0]), ...arch, at([0.11, 0])], css(WHITE), S * 0.046); ctx.beginPath(); ctx.roundRect(bx, by, ex - bx, ey - by, S * 0.04); ctx.fillStyle = css(WHITE); ctx.fill();
  dot(v, at([0, 0.095]), S * 0.038, dark); line(v, [at([0, 0.095]), at([0, 0.175])], dark, S * 0.03);

  packets.filter(p => !p.ok).forEach(p => {
    const Y = y + p.y * S, s = p.k - HIT, a = fade(p.k), X = px(p.k);
    if (s < 0) { line(v, [[X + u * 1.3, Y], [X + u * 0.35, Y]], css(pal.pink, 0.5 * a), 2); return box(X, Y, u * 0.27, a); }
    const X0 = at([WIDE, 0])[0], q = s * 5; if (q > 1) return; glow(v, [X0, Y], u * (0.8 + q * 1.4), pal.pink, 0.7 * (1 - q));
    for (let i = 0; i < 9; i++) { const w = -1.3 + (i / 8) * 2.6, d = s * 9 * u * (0.7 + seeded(i + p.id) * 0.7); box(X0 + Math.cos(w) * d, Y + Math.sin(w) * d + q * q * u * 0.7, u * 0.11 * (1 - q * 0.6), 1 - q); }
  });
};
export default draw;
