// A robot that calls things around it. A fence decides which calls get out.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, block, dot, iso, line, poly } from "../iso";

const FENCE = 2.75, FAR = 4.35;
const SITES = [0.12, 1.05, 2.15, 3.5, 4.5, 5.45].map((a, i) => ({ a, ok: i % 3 !== 1 }));

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, P = iso(x + mx * 20, y + u * 1.55, u);
  const ringAt = (r: number, z: number, from = 0, to = TAU, n = 60): Point[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return P(Math.cos(a) * r, Math.sin(a) * r, z); });
  const T = 1.9, n = Math.floor(t / T), k = (t / T) % 1, aim = SITES[Math.floor(seeded(n + 5) * SITES.length)];
  const hit = !aim.ok && k > 0.62 ? 1 - (k - 0.62) / 0.38 : 0;

  poly(v, ringAt(FAR + 0.75, -0.2), css(mix(c, pal.paper, pal.dark ? 0.75 : 0.45), 0.9)); // ground
  poly(v, ringAt(FAR + 0.75, 0), css(mix(c, pal.paper, pal.dark ? 0.9 : 0.88), 0.95), css(c, 0.5), 1.2);
  poly(v, ringAt(FENCE, 0), css(c, 0.12));

  const site = (s: (typeof SITES)[number]) => {
    const X = Math.cos(s.a) * FAR, Y = Math.sin(s.a) * FAR, on = s === aim && s.ok && k > 0.75 ? 1 : 0, col: RGB = s.ok ? pal.teal : mix(pal.ink, pal.paper, 0.45);
    line(v, [P(Math.cos(s.a) * FENCE, Math.sin(s.a) * FENCE), P(X, Y)], css(col, 0.35), 1.2);
    block(v, P, X - 0.38, Y - 0.38, 0, 0.76, 0.76, 0.75 + on * 0.16, mix(col, WHITE, on * 0.3));
    block(v, P, X - 0.38, Y - 0.38, 0.82 + on * 0.16, 0.76, 0.76, 0.2, mix(col, WHITE, on * 0.3));
  };
  const wall = (from: number, to: number) => {
    const m = 30;
    for (let i = 0; i < m; i++) {
      const a = from + ((to - from) * i) / m, b = a + (to - from) / m + 0.004, mid = (a + b) / 2;
      const near = hit * clamp(1 - Math.abs(Math.atan2(Math.sin(mid - aim.a), Math.cos(mid - aim.a))) * 1.8, 0, 1), col = mix(c, pal.pink, near);
      const q = (w: number, z: number) => P(Math.cos(w) * FENCE, Math.sin(w) * FENCE, z);
      poly(v, [q(a, 0), q(b, 0), q(b, 0.95), q(a, 0.95)], css(col, 0.13 + near * 0.5));
    }
    line(v, ringAt(FENCE, 0.95, from, to, 40), css(mix(c, WHITE, 0.3), 0.85), 1.6); line(v, ringAt(FENCE, 0, from, to, 40), css(c, 0.6), 1);
  };
  const call = () => {
    const end = aim.ok ? FAR - 0.5 : FENCE - 0.1, r = 0.8 + (end - 0.8) * clamp(k / (aim.ok ? 0.75 : 0.62), 0, 1);
    if (aim.ok ? k > 0.75 : hit > 0) return;
    for (let i = 0; i < 9; i++) { const q = r - i * 0.13; if (q > 0.7) dot(v, P(Math.cos(aim.a) * q, Math.sin(aim.a) * q, 0.45), u * 0.13 * (1 - i / 10), css(aim.ok ? pal.teal : pal.pink, 1 - i / 9)); }
  };
  const behind = Math.cos(aim.a) + Math.sin(aim.a) < 0, back = SITES.filter(s => Math.cos(s.a) + Math.sin(s.a) < 0), front = SITES.filter(s => !back.includes(s));
  back.forEach(site); wall(Math.PI * 0.75, Math.PI * 1.75);
  if (behind) call();

  // Robot, facing the lower left.
  const bob = 0.06 * Math.sin(t * 2), body = mix(c, WHITE, 0.12), metal: RGB = pal.dark ? [214, 214, 230] : [236, 235, 246], h = 2.35 + bob;
  for (const X of [-0.72, 0.2]) block(v, P, X, -0.3, 0, 0.5, 0.7, 0.4, mix(metal, pal.shade, 0.35));
  block(v, P, -1.28, -0.28, 0.95 + bob, 0.32, 0.6, 1.0, metal);
  block(v, P, -0.95, -0.6, 0.4 + bob * 0.5, 1.9, 1.2, 1.75, body);
  block(v, P, 0.96, -0.28, 0.95 + bob, 0.32, 0.6, 1.0, metal);
  const chest = (a: number, z: number) => P(a, 0.6, z + bob * 0.5);
  poly(v, [chest(-0.55, 0.9), chest(0.55, 0.9), chest(0.55, 1.75), chest(-0.55, 1.75)], css(mix(pal.shade, c, 0.15), 0.85));
  line(v, Array.from({ length: 23 }, (_, i) => { const q = i / 22; return chest(-0.45 + q * 0.9, 1.32 + 0.26 * Math.sin(q * 14 - t * 5) * Math.sin(q * Math.PI)); }), css(pal.teal), 1.8);
  block(v, P, -0.3, -0.3, 2.15 + bob * 0.5, 0.6, 0.6, 0.25, mix(metal, pal.shade, 0.4));
  block(v, P, -1.2, -0.95, h, 2.4, 1.9, 1.75, metal);
  const face = (a: number, z: number) => P(a, 0.95, h + z);
  poly(v, [face(-0.95, 0.35), face(0.95, 0.35), face(0.95, 1.42), face(-0.95, 1.42)], css(mix(pal.shade, c, 0.12)));
  const look = clamp(Math.cos(aim.a) - Math.sin(aim.a) * 0.3, -1, 1) * 0.2, blink = (t % 3.7) < 0.14 ? 0.12 : 1;
  for (const e of [-0.42, 0.42]) {
    const w = 0.2, z = 0.94, hh = 0.26 * blink;
    poly(v, [face(e - w + look, z - hh), face(e + w + look, z - hh), face(e + w + look, z + hh), face(e - w + look, z + hh)], css(hit > 0.3 ? pal.pink : pal.teal));
  }
  line(v, [face(-0.25 + look, 0.52), face(0.25 + look, 0.52)], css(WHITE, 0.7), 2);
  line(v, [P(0, 0, h + 1.75), P(0, 0, h + 2.95)], css(metal), 2.4);
  const tip = P(0, 0, h + 3.05), glow = ctx.createRadialGradient(...tip, 0, ...tip, u * 0.7);
  glow.addColorStop(0, css(pal.pink, 0.5 + 0.3 * Math.sin(t * 4))); glow.addColorStop(1, css(pal.pink, 0)); dot(v, tip, u * 0.7, glow); dot(v, tip, u * 0.17, css(pal.pink));

  if (!behind) call();
  wall(-Math.PI * 0.25, Math.PI * 0.75); front.sort((a, b) => Math.cos(a.a) + Math.sin(a.a) - Math.cos(b.a) - Math.sin(b.a)).forEach(site);
};
export default draw;
