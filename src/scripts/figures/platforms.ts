// One template, many services: a frame moves over the board and leaves the same
// piece in every slot: a box, a cylinder and a bar.
import type { Figure } from "../topic";
import { clamp, css, mix, type RGB } from "../scene";
import { WHITE, block, dot, drum, iso, line, plate, poly, ring } from "../iso";

const SLOTS = [-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => [a * 1.95, b * 1.95])).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
const STEP = 1.15, CYCLE = SLOTS.length * STEP + 4;
const ease = (k: number) => 1 - (1 - clamp(k, 0, 1)) ** 3;

const draw: Figure = (v, { x, y, u, c }) => {
  const { t, mx, pal } = v, P = iso(x + mx * 20, y + u * 1.5, u), now = t % CYCLE, S = 0.78;
  const service = (a: number, b: number, z: number, alpha: number, live: number) => {
    const main: RGB = mix(c, pal.pink, 0.35);
    block(v, P, a - S, b - S, z, S * 2, S * 2, 0.16, mix(c, pal.paper, 0.35), alpha);
    block(v, P, a - 0.6, b - 0.6, z + 0.16, 0.72, 0.72, 0.95 + 0.06 * Math.sin(t * 2 + a + b), main, alpha);
    drum(v, P, a + 0.42, b - 0.24, z + 0.16, 0.27, 0.62, mix(c, WHITE, 0.55), alpha);
    block(v, P, a - 0.6, b + 0.22, z + 0.16, 1.22, 0.4, 0.26, pal.teal, alpha);
    if (live > 0) dot(v, P(a + 0.42, b - 0.24, z + 0.78), u * 0.07 * live, css(WHITE, alpha * (0.6 + 0.4 * Math.sin(t * 4 + a * 3))));
  };
  plate(v, P, 3.15, 3.15, 0, c, 1);
  for (const [a, b] of SLOTS) poly(v, [P(a - S, b - S), P(a + S, b - S), P(a + S, b + S), P(a - S, b + S)], css(c, 0.1), css(c, 0.45));

  const out = clamp((now - CYCLE + 1.1) / 1, 0, 1), i = Math.min(Math.floor(now / STEP), SLOTS.length - 1), k = (now - i * STEP) / STEP;
  const from = SLOTS[Math.max(i - 1, 0)], m = ease(k * 2.4), done = now > SLOTS.length * STEP;
  const home = done ? ease((now - SLOTS.length * STEP) / 1.6) : 0;
  const fx = (from[0] + (SLOTS[i][0] - from[0]) * m) * (1 - home) + SLOTS[0][0] * home, fy = (from[1] + (SLOTS[i][1] - from[1]) * m) * (1 - home) + SLOTS[0][1] * home;
  const F = 3.5 + 0.08 * Math.sin(t * 2);
  SLOTS.map((s, n) => ({ s, n })).sort((p, q) => p.s[0] + p.s[1] - q.s[0] - q.s[1]).forEach(({ s: [a, b], n }) => {
    const age = now - n * STEP - STEP * 0.42; if (age < 0) return;
    const fall = clamp(age / 0.42, 0, 1);
    service(a, b, (F - 0.3) * (1 - fall * fall) + out * out * 1.6, clamp(age * 6, 0, 1) * (1 - out), clamp(age - 0.6, 0, 1));
    const wave = clamp((age - 0.42) / 0.5, 0, 1);
    if (wave > 0 && wave < 1) line(v, ring(P, a, b, 0, S + wave * 0.55), css(pal.ink, 0.7 * (1 - wave)), 1.6);
  });

  // The template
  const q = 0.98, T = (a: number, b: number, z = F) => P(fx + a, fy + b, z), glow = css(mix(pal.teal, WHITE, 0.25));
  if (!done) for (const [a, b] of [[-S, S], [S, S], [S, -S]]) line(v, [T(a, b), T(a, b, 0.05)], css(pal.teal, 0.28), 1);
  poly(v, [T(-q, -q), T(q, -q), T(q, q), T(-q, q)], css(pal.teal, 0.2), glow, 2.2);
  for (const [a, b, d, e] of [[-0.6, -0.6, 0.72, 0.72], [-0.6, 0.22, 1.22, 0.4]])
    poly(v, [T(a, b), T(a + d, b), T(a + d, b + e), T(a, b + e)], css(pal.teal, 0.25), glow, 1.3);
  poly(v, ring(P, fx + 0.42, fy - 0.24, F, 0.27), css(pal.teal, 0.25), glow, 1.3);
};
export default draw;
