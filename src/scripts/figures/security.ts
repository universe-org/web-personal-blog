// A shield. Traffic arrives from the right: what is allowed goes through, the
// rest breaks against it.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point } from "../scene";
import { WHITE, dot, line, poly } from "../iso";

// Half outline, top to tip, in units of the shield's half width.
const EDGE: Point[] = [[0, -1.18], [0.3, -1.06], [0.62, -0.94], [1, -0.88], [1, -0.4], [0.98, 0.05], [0.88, 0.45], [0.68, 0.8], [0.38, 1.1], [0, 1.32]];
const OUTLINE: Point[] = [...EDGE, ...EDGE.slice(1, -1).reverse().map(([x, y]): Point => [-x, y])];
const HEX = 0.19, CELLS: Point[] = [];
for (let r = -8; r <= 8; r++) for (let q = -6; q <= 6; q++) CELLS.push([(q + (r & 1) / 2) * HEX * 1.732, r * HEX * 1.5]);
const LANES = [-0.72, -0.36, 0.02, 0.4, 0.76];

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, pal, t, mx } = v, S = u * 3.5, turn = 0.32 * Math.sin(t * 0.5) + mx * 0.5, sx = Math.cos(turn), depth = u * 0.95;
  const at = ([a, b]: Point, k = 1, back = 0): Point => [x + (a * k * sx) * S - Math.sin(turn) * back * depth - back * u * 0.18, y + (b * k + 0.02) * S + back * u * 0.12];
  const packets = Array.from({ length: 9 }, (_, i) => {
    const T = 3.4, n = Math.floor(t / T + i / 9), k = (t / T + i / 9) % 1, id = n * 9 + i;
    return { k, y: LANES[Math.floor(seeded(id + 3) * LANES.length)], ok: seeded(id + 77) > 0.55 };
  });
  const START = 1.75, travel = (k: number) => START - k * 3.5;
  const cube = (px: number, py: number, r: number, col: typeof c, a: number) => {
    const o = r * 0.5; // small block, seen from above
    poly(v, [[px - r, py - o], [px, py], [px, py + r], [px - r, py + o]], css(mix(col, pal.shade, 0.25), a));
    poly(v, [[px + r, py - o], [px, py], [px, py + r], [px + r, py + o]], css(mix(col, pal.shade, 0.5), a));
    poly(v, [[px, py - r], [px + r, py - o], [px, py], [px - r, py - o]], css(mix(col, WHITE, 0.25), a));
  };
  const move = (front: boolean) => packets.forEach(p => {
    const px = travel(p.k), yy = y + p.y * S, fade = clamp(p.k * 8, 0, 1) * clamp((1 - p.k) * 6, 0, 1);
    if (p.ok) {
      if (front) return; // passes behind the shield
      line(v, [[x + (px + 0.42) * S, yy], [x + (px + 0.1) * S, yy]], css(pal.teal, 0.5 * fade), 2);
      cube(x + px * S, yy, u * 0.24, pal.teal, fade);
    } else if (front) {
      const hit = (START - 1.0) / 3.5, s = p.k - hit;
      if (s < 0) { line(v, [[x + (px + 0.42) * S, yy], [x + (px + 0.1) * S, yy]], css(pal.pink, 0.5 * fade), 2); cube(x + px * S, yy, u * 0.24, pal.pink, fade); }
      else for (let i = 0; i < 9; i++) {
        const a = -1.3 + (i / 8) * 2.6, d = s * 9 * u * (0.7 + seeded(i + p.y * 9) * 0.7);
        dot(v, [x + 1.0 * sx * S + Math.cos(a) * d, yy + Math.sin(a) * d + s * s * 60 * u * 0.3], u * 0.1 * (1 - s * 5), css(pal.pink, clamp(1 - s * 5, 0, 1)));
      }
    }
  });
  move(false);

  for (let i = 6; i >= 0; i--) poly(v, OUTLINE.map(p => at(p, 1, i / 6)), css(mix(c, pal.shade, i ? 0.62 : 0.2)), i === 6 ? css(mix(c, pal.shade, 0.3)) : undefined);
  const [l, top] = at([-1, -1.18]), [r, bottom] = at([1, 1.32]), g = ctx.createLinearGradient(l, top, r, bottom);
  g.addColorStop(0, css(mix(pal.pink, WHITE, 0.18))); g.addColorStop(0.55, css(mix(pal.pink, pal.violet, 0.6))); g.addColorStop(1, css(mix(pal.violet, pal.shade, 0.35)));
  ctx.beginPath(); OUTLINE.map(p => at(p)).forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  for (const cell of CELLS) { // cells light up where something was just stopped
    let glow = 0.05 + 0.05 * Math.sin(t * 1.3 + cell[0] * 5 + cell[1] * 3);
    for (const p of packets) { const s = p.k - (START - 1.0) / 3.5; if (!p.ok && s > 0 && s < 0.35) glow += 0.8 * (1 - s / 0.35) * clamp(1 - Math.abs(Math.hypot(cell[0] - 1, cell[1] - p.y) - s * 4) * 3.5, 0, 1); }
    const pts = Array.from({ length: 6 }, (_, i) => at([cell[0] + Math.sin((i * TAU) / 6) * HEX * 0.9, cell[1] + Math.cos((i * TAU) / 6) * HEX * 0.9]));
    poly(v, pts, css(WHITE, Math.max(glow, 0)), css(WHITE, 0.13));
  }
  ctx.restore();
  const rim = [...OUTLINE, OUTLINE[0]];
  line(v, rim.map(p => at(p)), css(mix(c, WHITE, 0.45)), 2.4); line(v, rim.map(p => at(p, 0.88)), css(WHITE, 0.4), 1.2);

  // Padlock
  const arch = Array.from({ length: 15 }, (_, i): Point => { const a = Math.PI + (i / 14) * Math.PI; return at([Math.cos(a) * 0.23, -0.2 + Math.sin(a) * 0.26]); });
  line(v, [at([-0.23, 0]), ...arch, at([0.23, 0])], css(WHITE), S * 0.085);
  ctx.beginPath(); const [bx, by] = at([-0.38, -0.05]), [ex, ey] = at([0.38, 0.55]); ctx.roundRect(bx, by, ex - bx, ey - by, S * 0.08); ctx.fillStyle = css(WHITE); ctx.fill();
  dot(v, at([0, 0.19]), S * 0.075, css(mix(pal.violet, [10, 10, 15], 0.6))); line(v, [at([0, 0.2]), at([0, 0.37])], css(mix(pal.violet, [10, 10, 15], 0.6)), S * 0.06);
  move(true);
};
export default draw;
