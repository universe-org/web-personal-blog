// A fingerprint reader. A line of light goes over the finger, marks what makes it unique, and
// decides: some get in and others don't.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, fill, glow, sample, solid, stroke, type V3 } from "../flow";

const W = 2.75, H = 3.55, T = 6.4, TIP = { x: 0, y: 0.5, w: 1.75, h: 2.3 };
const ease = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
// Ridges: arches around a core, a little off center, with breaks
const RIDGES: Point[][] = [];
for (let i = 0; i < 12; i++) {
  const r = 0.1 + i * 0.2, line: Point[] = [];
  for (let k = 0; k <= 70; k++) { const s = (k / 70) * 2 - 1, leg = Math.abs(s) > 0.5 ? (Math.abs(s) - 0.5) * 2 : 0, a = clamp(s * 2, -1, 1) * (Math.PI / 2); line.push([TIP.x + Math.sin(a) * r * 0.84 + Math.sign(s) * leg * 0.24 * r + leg * 0.2 + 0.05 * Math.sin(k * 0.35 + i), TIP.y + 0.15 + Math.cos(a) * r - leg * (2.6 - r * 0.25) + 0.03 * Math.sin(k * 0.5 + i * 2)]); }
  let run: Point[] = []; line.forEach((p, k) => { const inside = ((p[0] - TIP.x) / TIP.w) ** 2 + ((p[1] - TIP.y) / TIP.h) ** 2 < 1, cut = seeded(i * 13 + Math.floor(k / 6)) > 0.88 && k % 6 < 2; if (inside && !cut) run.push(p); else { if (run.length > 2) RIDGES.push(run); run = []; } }); if (run.length > 2) RIDGES.push(run);
}
const MARKS: [number, number, number][] = [[-0.85, 1.55, -1], [0.95, 1.1, 1], [-1.15, 0.1, -1], [0.75, -0.55, 1], [0.1, 0.65, 1]];

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, cam = camera(x, y, u, 0.3 + 0.07 * Math.sin(t * 0.4) + mx * 0.4, 0.12, 20), UP = 0.75 + 0.07 * Math.sin(t * 0.9), at = (a: number, b: number, z = 0) => cam([a, b + UP, z]);
  const n = Math.floor(t / T), k = (t / T) % 1, ok = n % 3 !== 1, scan = clamp(k / 0.56, 0, 1), level = TIP.y + TIP.h + 0.15 - ease(scan) * (TIP.h * 2 + 0.3), done = ease((k - 0.58) / 0.07) * (1 - ease((k - 0.93) / 0.07)), tone = mix(pal.teal, ok ? pal.teal : pal.pink, done);
  const steel: RGB = pal.dark ? [198, 200, 220] : [214, 215, 232], deep: RGB = pal.dark ? [44, 40, 70] : [74, 70, 110], body = mix(c, pal.violet, 0.5);
  const round = (w: number, h: number, r: number, z: number, a = 0, b = 0) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([i, j], q) => sample(8, e => { const s = ((q + e) * TAU) / 4; return at(a + i * (w - r) + Math.cos(s) * r, b + j * (h - r) + Math.sin(s) * r, z); }));
  const shine = (base: RGB) => { const A = at(-W, H), B = at(W, -H), g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]); g.addColorStop(0, css(mix(base, WHITE, 0.65))); g.addColorStop(0.4, css(base)); g.addColorStop(1, css(mix(base, deep, 0.7))); return g; };

  // Base
  const disc = (r: number, h: number) => sample(56, q => cam([Math.cos(q * TAU) * r, h, Math.sin(q * TAU) * r])), FLOOR = -4.1;
  fill(v, disc(3.7, FLOOR - 0.2), css(mix(c, pal.paper, pal.dark ? 0.66 : 0.4))); fill(v, disc(3.7, FLOOR), css(mix(c, pal.paper, pal.dark ? 0.88 : 0.87))); stroke(v, disc(3.7, FLOOR), css(c, 0.7), 1.4, true); for (let i = 0; i < 3; i++) { const q = (t * 0.3 + i / 3) % 1; stroke(v, disc(1.2 + q * 2.4, FLOOR), css(tone, 0.55 * (1 - q)), 1.5, true); }
  solid(v, cam, [0, FLOOR, 0], 1.5, 0.28, 6, 0.5, body); solid(v, cam, [0, FLOOR + 0.28, 0], 0.55, 0.95, 28, 0, steel);

  // The reader
  glow(v, at(0, 0), u * 5.6, c, pal.dark ? 0.32 : 0.2); for (let i = 10; i >= 1; i--) fill(v, round(W, H, 0.75, -i * 0.09), css(mix(body, pal.shade, pal.dark ? 0.62 : 0.4)));
  fill(v, round(W, H, 0.75, 0), shine(steel)); stroke(v, round(W, H, 0.75, 0), css(WHITE, 0.6), 1.2, true); fill(v, round(W - 0.2, H - 0.2, 0.62, 0), shine(body)); fill(v, round(W - 0.42, H - 0.42, 0.5, 0), css(mix([14, 12, 26], c, 0.07))); stroke(v, round(W - 0.42, H - 0.42, 0.5, 0), css(tone, 0.7), 1.6, true);
  for (const [i, j] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const X = i * 1.98, Y = TIP.y + j * 2.42; stroke(v, [at(X - i * 0.5, Y), at(X, Y), at(X, Y - j * 0.5)], css(WHITE, 0.85), 2.4); } // corners

  // Ridges: dim, then lit once the line has gone over them
  const lit = mix(tone, WHITE, 0.15); RIDGES.forEach((line, i) => { for (let j = 0; j < line.length - 1; j += 3) { const seg = line.slice(j, j + 4), h = seg[0][1], seen = h > level, near = clamp(1 - Math.abs(h - level) * 2.2, 0, 1); stroke(v, seg.map(p => at(p[0], p[1], 0.02)), css(near > 0 ? mix(seen ? lit : [120, 110, 160], WHITE, near) : seen ? lit : mix(c, [130, 120, 170], 0.5), seen ? 0.95 : 0.42 + near * 0.5), u * (0.085 + near * 0.03)); } });
  // What makes it unique
  MARKS.forEach(([a, b, side], i) => {
    const s = ease((TIP.y + TIP.h - level - (TIP.y + TIP.h - b)) * 2.5) * (k > 0.97 ? 0 : 1); if (s <= 0) return; const p = at(a, b, 0.05), r = u * 0.17 * s;
    if (i % 2) stroke(v, [[p[0] - r, p[1] - r], [p[0] + r, p[1] - r], [p[0] + r, p[1] + r], [p[0] - r, p[1] + r]], css(WHITE), 1.8, true); else { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.strokeStyle = css(WHITE); ctx.lineWidth = 1.8; ctx.stroke(); }
    if (i === 4) return; const e = at(side * (W + 0.55), b + 0.25, 0.7), f = at(side * (W + 0.95), b + 0.25, 0.7), mid: Point = [p[0] + (e[0] - p[0]) * s, p[1] + (e[1] - p[1]) * s]; stroke(v, [[p[0] + side * r, p[1]], mid], css(pal.dark ? WHITE : pal.violet, 0.55), 1.1); if (s < 0.95) return;
    const w = u * 0.62, X = f[0], Y = f[1]; ctx.beginPath(); ctx.roundRect(X - w, Y - w * 0.56, w * 2, w * 1.12, w * 0.22); ctx.fillStyle = css(mix(c, pal.paper, pal.dark ? 0.82 : 0.9)); ctx.fill(); ctx.strokeStyle = css(tone, 0.9); ctx.lineWidth = 1.3; ctx.stroke();
    if (i % 2) for (let q = 0; q < 5; q++) { const h = w * (0.2 + 0.5 * seeded(q + i * 7)); ctx.fillStyle = css(q % 2 ? pal.violet : tone); ctx.fillRect(X - w * 0.72 + q * w * 0.31, Y + w * 0.34 - h, w * 0.19, h); } else { ctx.beginPath(); ctx.arc(X - w * 0.45, Y, w * 0.27, -TAU / 4, -TAU / 4 + TAU * 0.72); ctx.strokeStyle = css(tone); ctx.lineWidth = w * 0.13; ctx.stroke(); stroke(v, [[X + w * 0.08, Y - w * 0.16], [X + w * 0.7, Y - w * 0.16]], css(pal.ink, 0.7), w * 0.11); stroke(v, [[X + w * 0.08, Y + w * 0.16], [X + w * 0.45, Y + w * 0.16]], css(pal.ink, 0.4), w * 0.11); }
  });
  // The line of light
  if (scan < 1) { const a = at(-2.15, level, 0.1), b = at(2.15, level, 0.1), back = at(-2.15, level + 0.9, 0.05), end = at(2.15, level + 0.9, 0.05), g = ctx.createLinearGradient(0, a[1], 0, back[1]); g.addColorStop(0, css(pal.teal, 0.5)); g.addColorStop(1, css(pal.teal, 0)); if (level + 0.9 < 3.1) fill(v, [a, b, end, back], g); stroke(v, [a, b], css(pal.teal, 0.45), u * 0.2); stroke(v, [a, b], css(WHITE), u * 0.06); for (const p of [a, b]) { glow(v, p, u * 0.7, pal.teal, 0.8); ball(v, p, u * 0.13, steel); } }
  // Progress, in blocks
  for (let i = 0; i < 12; i++) { const X = -1.85 + i * 0.315, on = i / 12 < scan; fill(v, [at(X, -2.5, 0.02), at(X + 0.22, -2.5, 0.02), at(X + 0.22, -2.72, 0.02), at(X, -2.72, 0.02)], css(on ? tone : WHITE, on ? 1 : 0.14)); }
  // The answer: a hexagon that comes forward
  if (done > 0.01) {
    const p = at(0, TIP.y, 1.3), r = u * 1.25 * done, hex = (g: number, dx = 0, dy = 0) => sample(6, (_, i) => [p[0] + dx + Math.cos((i * TAU) / 6 + TAU / 12) * r * g, p[1] + dy + Math.sin((i * TAU) / 6 + TAU / 12) * r * g] as Point); glow(v, p, r * 2.3, tone, 0.6);
    for (let i = 6; i >= 1; i--) fill(v, hex(1, i * u * 0.03, i * u * 0.025), css(mix(tone, pal.shade, 0.5))); const g = ctx.createLinearGradient(p[0] - r, p[1] - r, p[0] + r, p[1] + r); g.addColorStop(0, css(mix(tone, WHITE, 0.45))); g.addColorStop(0.5, css(tone)); g.addColorStop(1, css(mix(tone, pal.shade, 0.35))); fill(v, hex(1), g); stroke(v, hex(0.84), css(WHITE, 0.5), 1.4, true);
    const m = (a: number, b: number): Point => [p[0] + a * r, p[1] + b * r]; if (ok) stroke(v, [m(-0.36, 0.02), m(-0.08, 0.3), m(0.4, -0.28)], css(WHITE), r * 0.17); else { stroke(v, [m(-0.3, -0.3), m(0.3, 0.3)], css(WHITE), r * 0.17); stroke(v, [m(0.3, -0.3), m(-0.3, 0.3)], css(WHITE), r * 0.17); }
  }
};
export default draw;
