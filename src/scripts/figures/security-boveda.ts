// A vault. The wheel turns, the bolts pull back, and the door lets in what is allowed. Once it
// is shut, the rest breaks against it.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, comet, fill, glow, sample, solid, stroke, type P3, type V3 } from "../flow";

const R = 2.72, THICK = 0.8, HINGE = R + 0.2, WALL = 4.15, T = 10;
const ease = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
type Place = (a: number, b: number, z: number) => P3;

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, cam = camera(x + u * 0.35, y, u, -0.2 + 0.05 * Math.sin(t * 0.4) + mx * 0.35, 0.1, 20), k = (t / T + 0.35) % 1;
  const free = ease(k / 0.1) * (1 - ease((k - 0.74) / 0.08)), open = ease((k - 0.08) / 0.18) * (1 - ease((k - 0.54) / 0.18)), q = open * 1.12, led = mix(pal.pink, pal.teal, free);
  const steel: RGB = pal.dark ? [198, 200, 220] : [214, 215, 232], deep: RGB = pal.dark ? [48, 44, 76] : [74, 70, 110], body = mix(c, pal.violet, 0.45);
  const wall: Place = (a, b, z) => cam([a, b, z]), door: Place = (a, b, z) => cam([-HINGE + (a + HINGE) * Math.cos(q) - z * Math.sin(q), b, (a + HINGE) * Math.sin(q) + z * Math.cos(q)]);
  const ring = (P: Place, r: number, z: number, n = 64) => sample(n, i => P(Math.cos(i * TAU) * r, Math.sin(i * TAU) * r, z));
  const sheen = (P: Place, r: number, z: number, base: RGB) => { const A = P(-r * 0.7, r * 0.7, z), B = P(r * 0.7, -r * 0.7, z), g = ctx.createLinearGradient(A[0], A[1], B[0], B[1]); g.addColorStop(0, css(mix(base, WHITE, 0.6))); g.addColorStop(0.35, css(base)); g.addColorStop(0.55, css(mix(base, WHITE, 0.25))); g.addColorStop(1, css(mix(base, deep, 0.7))); return g; };
  const tube = (p: P3, s: P3, w: number, base: RGB) => { for (let i = 0; i < 5; i++) { const o = -i * w * u * 0.055; stroke(v, [[p[0] + o, p[1] + o], [s[0] + o, s[1] + o]], css(mix(mix(base, deep, 0.75), mix(base, WHITE, 0.6), i / 4)), w * u * (1 - i * 0.19)); } };
  /** A coin: a thick disc with its side. */
  const coin = (P: Place, r: number, z0: number, z1: number, base: RGB) => {
    const A = ring(P, r, z0), B = ring(P, r, z1); sample(63, (_, i) => i).sort((i, j) => A[i][2] + B[i][2] - A[j][2] - B[j][2]).forEach(i => { const col = css(mix(base, pal.shade, 0.35 + 0.25 * Math.sin((i / 64) * TAU + 2.4))); fill(v, [A[i], A[i + 1], B[i + 1], B[i]], col); stroke(v, [A[i], A[i + 1], B[i + 1], B[i]], col, 0.7, true); });
    fill(v, B, sheen(P, r, z1, base)); stroke(v, B, css(mix(base, WHITE, 0.5), 0.9), 1.2, true);
  };

  // Wall: a square plate with a round opening
  const square = (s: number, z: number, r = 0.7) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([i, j], n) => sample(8, e => { const w = ((n + e) * TAU) / 4; return wall(i * (s - r) + Math.cos(w) * r, j * (s - r) + Math.sin(w) * r, z); }));
  glow(v, wall(0, 0, 0), u * 6.4, c, pal.dark ? 0.3 : 0.18);
  for (let i = 8; i >= 1; i--) fill(v, square(WALL, -i * 0.11), css(mix(body, pal.shade, pal.dark ? 0.72 : 0.5)));
  const P0 = wall(-WALL, WALL, 0), P1 = wall(WALL, -WALL, 0), face = ctx.createLinearGradient(P0[0], P0[1], P1[0], P1[1]); face.addColorStop(0, css(mix(body, pal.paper, pal.dark ? 0.35 : 0.25))); face.addColorStop(1, css(mix(body, pal.shade, pal.dark ? 0.72 : 0.5)));
  fill(v, square(WALL, 0), face); stroke(v, square(WALL, 0), css(mix(c, WHITE, 0.3)), 1.8, true); stroke(v, square(WALL - 0.22, 0), css(WHITE, 0.16), 1, true);
  for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = wall(i * 3.5, j * 3.5, 0); ball(v, p, u * 0.2, steel); stroke(v, [[p[0] - u * 0.1, p[1] - u * 0.06], [p[0] + u * 0.1, p[1] + u * 0.06]], css(deep), u * 0.05); }
  for (let i = 0; i < 5; i++) { const on = free > 0.5 ? i <= open * 5 : Math.sin(t * 5) > 0 && i === 2, p = wall(3.72, 0.8 - i * 0.4, 0); fill(v, [wall(3.6, 0.92 - i * 0.4, 0), wall(3.86, 0.92 - i * 0.4, 0), wall(3.86, 0.68 - i * 0.4, 0), wall(3.6, 0.68 - i * 0.4, 0)], css(on ? led : deep)); if (on) glow(v, p, u * 0.5, led, 0.6); }

  // Inside
  const hole = ring(wall, R + 0.06, 0); fill(v, ring(wall, R + 0.34, 0), sheen(wall, R + 0.34, 0, steel)); stroke(v, ring(wall, R + 0.34, 0), css(pal.shade, 0.5), 1, true); fill(v, hole, css(mix(pal.shade, pal.teal, 0.1)));
  if (open > 0.01) {
    ctx.save(); ctx.beginPath(); hole.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.clip();
    for (let i = 0; i <= 12; i++) { const z = -i * 0.3; fill(v, ring(wall, R + 0.06 - i * 0.015, z, 40), css(mix(mix([30, 26, 52], pal.teal, 0.28), [10, 10, 18], i / 14))); if (i % 3 === 0) stroke(v, ring(wall, R + 0.05 - i * 0.015, z, 40), css(pal.teal, 0.5 - i * 0.03), 1.4, true); }
    glow(v, wall(0, 0, -3), u * 3.4, pal.teal, 0.55 * open);
    fill(v, [wall(-3, -1.35, 0.3), wall(3, -1.35, 0.3), wall(3, -1.35, -3.6), wall(-3, -1.35, -3.6)], css(mix(deep, pal.teal, 0.2)));
    for (const [a, z, n, h, tone] of [[0.3, -2.8, 28, 4, pal.teal], [1.75, -2.2, 4, 3, pal.violet], [-1.2, -2.2, 6, 3, mix(pal.teal, WHITE, 0.3)], [0.75, -1.1, 4, 2, pal.teal]] as [number, number, number, number, RGB][]) for (let i = 0; i < h; i++) solid(v, cam, [a, -1.35 + i * 0.42, z], 0.58, 0.34, n, 0.5, tone);
    ctx.restore();
  }
  // What is allowed goes in
  for (let i = 0; i < 4; i++) { const s = (k - 0.27 - i * 0.065) / 0.12; if (s <= 0 || s >= 1) continue; comet(v, e => cam([4.6 - e * 3.6, -1.6 + e * 1.4 + Math.sin(e * 3) * 0.5, 6.5 - e * 7.5]), s, 0.4, u * 0.16 * (1.15 - s * 0.5), pal.teal, clamp(s * 6, 0, 1) * clamp((1 - s) * 5, 0, 1)); }

  // Hinges, then the door
  for (const b of [-1.3, 1.3]) { tube(wall(-HINGE - 0.25, b - 0.42, 0.25), wall(-HINGE - 0.25, b + 0.42, 0.25), 0.42, steel); }
  coin(door, R, 0.02, THICK, mix(steel, body, 0.25)); fill(v, ring(door, R * 0.86, THICK), sheen(door, R * 0.86, THICK, body)); stroke(v, ring(door, R * 0.86, THICK), css(pal.shade, 0.55), 1.4, true);
  for (let i = 0; i < 24; i++) { const w = (i / 24) * TAU; ball(v, door(Math.cos(w) * R * 0.93, Math.sin(w) * R * 0.93, THICK), u * 0.062, steel); }
  for (let i = 0; i < 8; i++) { // bolts
    const w = ((i + 0.5) / 8) * TAU, at = (r: number, z = THICK + 0.1) => door(Math.cos(w) * r, Math.sin(w) * r, z), out = R + 0.42 - free * 0.62; tube(at(1.3), at(out), 0.3, steel); const d = Math.PI / 2, side = (r: number, e: number) => door(Math.cos(w) * r + Math.cos(w + d) * e, Math.sin(w) * r + Math.sin(w + d) * e, THICK + 0.24);
    const clip = [side(1.72, -0.27), side(2.04, -0.27), side(2.04, 0.27), side(1.72, 0.27)]; fill(v, clip, css(mix(body, WHITE, 0.15))); stroke(v, clip, css(pal.shade, 0.6), 1, true);
  }
  coin(door, 1.38, THICK, THICK + 0.3, body); stroke(v, ring(door, 1.16, THICK + 0.3), css(led), u * 0.07, true); for (let i = 0; i < 40; i++) { const w = (i / 40) * TAU; stroke(v, [door(Math.cos(w) * 1.24, Math.sin(w) * 1.24, THICK + 0.3), door(Math.cos(w) * 1.32, Math.sin(w) * 1.32, THICK + 0.3)], css(WHITE, 0.5), 1); }
  // Wheel
  const turn = (ease(k / 0.12) - ease((k - 0.72) / 0.12)) * 2.6, hub = THICK + 0.7, grip = (w: number, r: number, z = hub) => door(Math.cos(w + turn) * r, Math.sin(w + turn) * r, z);
  tube(door(0, 0, THICK + 0.3), door(0, 0, hub), 0.5, deep); for (let i = 0; i < 5; i++) { const w = (i / 5) * TAU; tube(grip(w, 0.1), grip(w, 1.5), 0.17, steel); ball(v, grip(w, 1.62), u * 0.2, c); }
  const rim = sample(60, i => grip(i * TAU, 1.08)); for (let i = 0; i < 4; i++) stroke(v, rim.map(p => [p[0] - i * u * 0.012, p[1] - i * u * 0.012] as Point), css(mix(mix(steel, deep, 0.7), mix(steel, WHITE, 0.7), i / 3)), u * 0.2 * (1 - i * 0.24), true);
  ball(v, door(0, 0, hub + 0.1), u * 0.36, steel); ball(v, door(0, 0, hub + 0.3), u * 0.15, led); glow(v, door(0, 0, hub + 0.3), u * 0.9, led, 0.5);

  // What is not allowed finds it shut
  for (let i = 0; i < 2; i++) {
    const s = (k - 0.84 - i * 0.07) / 0.045, hit: V3 = [1.3 - i * 2.1, -0.9 + i * 1.9, THICK + 0.5]; if (s <= 0) continue; const from: V3 = [5 - i * 0.6, -2.6 + i * 3.4, 7], p = cam([0, 1, 2].map(j => from[j] + (hit[j] - from[j]) * Math.min(s, 1)) as V3);
    const chip = (X: number, Y: number, r: number, a: number) => { const o = r * 0.5; fill(v, [[X - r, Y - o], [X, Y], [X, Y + r], [X - r, Y + o]], css(mix(pal.pink, pal.shade, 0.25), a)); fill(v, [[X + r, Y - o], [X, Y], [X, Y + r], [X + r, Y + o]], css(mix(pal.pink, pal.shade, 0.5), a)); fill(v, [[X, Y - r], [X + r, Y - o], [X, Y], [X - r, Y - o]], css(mix(pal.pink, WHITE, 0.25), a)); };
    if (s < 1) chip(p[0], p[1], u * 0.34, clamp(s * 5, 0, 1)); else { const e = (s - 1) / 1.1; if (e < 1) { glow(v, p, u * (1 + e * 1.6), pal.pink, 0.8 * (1 - e)); for (let j = 0; j < 10; j++) { const w = (j / 10) * TAU + i, d = u * e * (1.2 + seeded(j + i * 9) * 1.3); chip(p[0] + Math.cos(w) * d, p[1] + Math.sin(w) * d + e * e * u * 1.2, u * 0.13 * (1 - e * 0.5), 1 - e); } } }
  }
};
export default draw;
