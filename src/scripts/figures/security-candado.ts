// A padlock and its keys. The right one turns and opens it; the other does not fit and breaks.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, fill, glow, sample, solid, stroke, type P3, type V3 } from "../flow";

const W = 2.35, H = 1.85, DEEP = 1.5, T = 8;
const ease = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, cam = camera(x - u * 0.5, y, u, 0.56 + 0.05 * Math.sin(t * 0.4) + mx * 0.35, 0.2, 22), UP = -0.75 + 0.06 * Math.sin(t * 0.9), at = (a: number, b: number, z = 0) => cam([a, b + UP, z]);
  const n = Math.floor(t / T), k = (t / T) % 1, ok = n % 3 !== 1, inside = ease(k / 0.24) * (ok ? 1 - ease((k - 0.86) / 0.14) : 1), turn = ok ? ease((k - 0.26) / 0.1) * (1 - ease((k - 0.74) / 0.1)) : 0.16 * Math.sin(t * 40) * (k > 0.27 && k < 0.42 ? 1 : 0), open = ok ? ease((k - 0.36) / 0.1) * (1 - ease((k - 0.62) / 0.12)) : 0, broke = ok ? 0 : clamp((k - 0.43) / 0.2, 0, 1);
  const led = ok ? mix(c, pal.teal, open) : c, alarm = ok ? 0 : (k > 0.27 ? 1 - ease((k - 0.6) / 0.25) : 0), steel: RGB = pal.dark ? [200, 202, 222] : [212, 213, 230], deep: RGB = pal.dark ? [46, 42, 74] : [74, 70, 110], body = mix(c, pal.violet, 0.4);
  const round = (w: number, h: number, r: number, z: number, b = 0) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([i, j], q) => sample(8, e => { const s = ((q + e) * TAU) / 4; return at(i * (w - r) + Math.cos(s) * r, b + j * (h - r) + Math.sin(s) * r, z); }));
  const ring = (r: number, z: number, b = 0, m = 56) => sample(m, e => at(Math.cos(e * TAU) * r, b + Math.sin(e * TAU) * r, z)), shine = (base: RGB, a = W, b = H) => { const A = at(-a, b, DEEP / 2), B = at(a, -b, DEEP / 2), g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]); g.addColorStop(0, css(mix(base, WHITE, 0.55))); g.addColorStop(0.32, css(base)); g.addColorStop(0.5, css(mix(base, WHITE, 0.18))); g.addColorStop(1, css(mix(base, pal.shade, 0.5))); return g; };
  const pipe = (pts: readonly (Point | P3)[], w: number, base: RGB) => { for (let i = 0; i < 6; i++) { const o = -i * w * u * 0.05; stroke(v, pts.map(p => [p[0] + o, p[1] + o * 0.6] as Point), css(mix(mix(base, deep, 0.8), mix(base, WHITE, 0.75), i / 5)), w * u * (1 - i * 0.165)); } };

  // Base
  const FLOOR = -3.75, disc = (r: number, h: number) => sample(56, q => cam([Math.cos(q * TAU) * r, h, Math.sin(q * TAU) * r + 0.6]));
  fill(v, disc(4.3, FLOOR - 0.2), css(mix(c, pal.paper, pal.dark ? 0.66 : 0.4))); fill(v, disc(4.3, FLOOR), css(mix(c, pal.paper, pal.dark ? 0.88 : 0.87))); stroke(v, disc(4.3, FLOOR), css(c, 0.7), 1.4, true); for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, r = i % 5 ? 3.95 : 3.8; stroke(v, [cam([Math.cos(a) * r, FLOOR, Math.sin(a) * r + 0.6]), cam([Math.cos(a) * 4.1, FLOOR, Math.sin(a) * 4.1 + 0.6])], css(c, i % 5 ? 0.4 : 0.9), 1.3); }
  solid(v, cam, [0, FLOOR, 0], 2.5, 0.35, 8, TAU / 16, mix(body, pal.shade, 0.25)); stroke(v, disc(3.1, FLOOR), css(led, 0.6), 2, true);
  glow(v, at(0, 0.6), u * 5.8, mix(mix(c, pal.teal, open), pal.pink, alarm), 0.34);

  // Shackle: it lifts and swings around its left leg
  const lift = open * 0.75, swing = open * 0.75, leg = (a: number, b: number): P3 => { const d = a + 1.35; return at(-1.35 + d * Math.cos(swing), b + lift, -d * Math.sin(swing)); };
  const bow = [leg(-1.35, 1.0 - lift * 0.6), leg(-1.35, 2.5), ...sample(24, e => { const a = Math.PI * (1 - e); return leg(Math.cos(a) * 1.35, 2.5 + Math.sin(a) * 1.35); }), leg(1.35, 2.5), leg(1.35, open > 0.05 ? 1.35 : 1)];
  pipe(bow, 0.72, steel); for (const a of [-1.35, 1.35]) { const hole = sample(28, e => at(a + Math.cos(e * TAU) * 0.48, H, Math.sin(e * TAU) * 0.4)); if (a > 0) fill(v, hole, css(deep)); }

  // Body: back to front, then its face
  const side = 36; for (let i = 0; i <= side; i++) { const z = -DEEP / 2 + (i / side) * DEEP; fill(v, round(W, H, 0.55, z), css(mix(body, pal.shade, (pal.dark ? 0.62 : 0.42) - (i / side) * 0.16))); }
  for (const z of [-0.3, 0.3]) stroke(v, round(W, H, 0.55, z), css(pal.shade, 0.28), 1.4, true);
  for (const a of [-1.35, 1.35]) if (a < 0 || open < 0.05) { fill(v, sample(28, e => at(a + Math.cos(e * TAU) * 0.5, H, Math.sin(e * TAU) * 0.42)), css(mix(steel, deep, 0.45))); ctx.lineCap = "butt"; pipe([leg(a, H + 0.03 - lift * (a < 0 ? 1 : 0)), leg(a, H + 0.5)], 0.72, steel); ctx.lineCap = "round"; }
  const F = DEEP / 2; fill(v, round(W, H, 0.55, F), shine(body)); stroke(v, round(W, H, 0.55, F), css(WHITE, 0.55), 1.5, true); stroke(v, round(W - 0.22, H - 0.22, 0.4, F), css(pal.shade, 0.35), 1.6, true);
  for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ball(v, at(i * 1.9, j * 1.4, F), u * 0.13, steel);
  // Lock: a steel plate with marks around the keyhole
  const mark = mix(led, pal.pink, alarm); fill(v, ring(1.3, F), shine(steel, 1.3, 1.3)); stroke(v, ring(1.3, F), css(pal.shade, 0.5), 1, true); fill(v, ring(1.08, F), css(mix([14, 12, 26], c, 0.1))); for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU, on = i / 36 < Math.max(open, alarm); stroke(v, [at(Math.cos(a) * 0.86, Math.sin(a) * 0.86, F), at(Math.cos(a) * 1, Math.sin(a) * 1, F)], css(on ? mix(mark, WHITE, 0.2) : WHITE, on ? 1 : 0.3), 2); }
  const phi = -TAU / 4 + turn * (ok ? 1.5 : 1), spin = (r: number, e: number, z = F): P3 => at(Math.cos(phi) * r - Math.sin(phi) * e, Math.sin(phi) * r + Math.cos(phi) * e, z); fill(v, ring(0.68, F), shine(mix(steel, body, 0.35), 0.7, 0.7)); stroke(v, ring(0.68, F), css(mark), u * 0.06, true);
  fill(v, sample(24, e => spin(Math.cos(e * TAU) * 0.2 - 0.12, Math.sin(e * TAU) * 0.2)), css([12, 10, 22])); fill(v, [spin(-0.05, -0.1), spin(0.46, -0.14), spin(0.46, 0.14), spin(-0.05, 0.1)], css([12, 10, 22]));

  // Keys. One is drawn along its own axis, toward the visitor.
  const key = (out: number, good: boolean, a: number, shift = 0) => {
    const tone = good ? pal.teal : pal.pink, tip = F + out - (good ? 0.9 : 0.35), P = (r: number, e: number, l: number): P3 => { const p = spin(r, e, tip + l); return [p[0] + shift * u, p[1] + shift * u * 0.3, p[2]]; }, from = clamp((F - tip), 0, 2.2);
    ctx.globalAlpha = a; (good ? [0.3, 0.62, 0.95] : [0.25, 0.5, 0.78, 1.05]).forEach((l, i) => { if (l < from) return; const d = good ? [0.42, 0.28, 0.46][i] : [0.24, 0.5, 0.2, 0.44][i], w = 0.1; const t0 = [P(0.05, 0, l - w), P(d, 0, l - w), P(d, 0, l + w), P(0.05, 0, l + w)]; fill(v, t0, css(mix(tone, pal.shade, 0.12))); stroke(v, t0, css(mix(tone, WHITE, 0.5)), 1.2, true); });
    pipe([P(0, 0, from), P(0, 0, 2.3)], 0.24, tone); pipe([P(0, 0, 1.55), P(0, 0, 1.68)], 0.42, tone);
    const grip = (r: number) => sample(40, e => P(Math.cos(e * TAU) * r, 0, 3.05 + Math.sin(e * TAU) * r)); for (let i = 0; i < 5; i++) stroke(v, grip(0.74).map(p => [p[0] - i * u * 0.014, p[1] - i * u * 0.012] as Point), css(mix(mix(tone, pal.shade, 0.5), mix(tone, WHITE, 0.7), i / 4)), u * 0.34 * (1 - i * 0.19), true);
    glow(v, P(0, 0, 3.05), u * 1.6, tone, 0.3); ctx.globalAlpha = 1;
  };
  if (broke <= 0) key((1 - inside) * 4.5, ok, clamp(k * 10, 0, 1) * clamp((1 - k) * 12, 0, 1));
  else if (broke < 1) { const p = spin(0, 0, F + 1.6), q = broke; glow(v, p, u * (1.4 + q * 2), pal.pink, 0.8 * (1 - q)); for (let i = 0; i < 16; i++) { const w = (i / 16) * TAU, d = u * q * (1.3 + seeded(i + n) * 2), X = p[0] + Math.cos(w) * d, Y = p[1] + Math.sin(w) * d + q * q * u * 2, r = u * (0.1 + seeded(i) * 0.14) * (1 - q * 0.4), s = w + q * 5; fill(v, sample(i % 3 ? 3 : 4, (_, j) => [X + Math.cos(s + (j * TAU) / (i % 3 ? 3 : 4)) * r, Y + Math.sin(s + (j * TAU) / (i % 3 ? 3 : 4)) * r] as Point), css(i % 2 ? pal.pink : mix(pal.pink, WHITE, 0.4), 1 - q)); } }
  if (open > 0.05) for (let i = 0; i < 2; i++) { const q = (t * 0.6 + i / 2) % 1; stroke(v, ring(1.3 + q * 1.1, F + 0.05), css(pal.teal, 0.7 * (1 - q) * open), 2, true); }
};
export default draw;
