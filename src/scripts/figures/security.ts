// Defense in layers. A wall of bricks, a ring of glass that asks who you are, and the data
// locked in the middle. Each layer stops what the one before let through.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, comet, fill, glow, sample, solid, stroke, type P3, type V3 } from "../flow";

const WALL = 4.15, GLASS = 2.75, CORE = 1.35, LOW = -1.55, MID = -1.05, HIGH = -0.55, GATES = 4, BRICKS = 40, T = 4.6, N = 9;

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, yaw = t * 0.05 + mx * 0.4, cam = camera(x, y - u * 0.25, u * 1.04, 0, 0.55, 20), at = (a: number, r: number, h: number): P3 => cam([Math.cos(a + yaw) * r, h, Math.sin(a + yaw) * r]), near = (a: number) => Math.sin(a + yaw);
  const ring = (r: number, h: number) => sample(72, k => cam([Math.cos(k * TAU) * r, h, Math.sin(k * TAU) * r])), steel: RGB = pal.dark ? [198, 200, 220] : [214, 215, 232], body = mix(c, pal.violet, 0.5), gap = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const gate = (i: number) => (i / GATES) * TAU + 0.4;

  // Who is coming: where from, and the layer that stops it. Two thirds never pass the wall.
  const calls = sample(N - 1, (_, i) => { const s = t / T + i / N, id = Math.floor(s) * N + i, kind = id % 5, stop = kind === 0 ? 0.2 : kind === 2 ? GLASS + 0.05 : WALL + 0.3, a = kind === 0 || kind === 2 ? gate(Math.floor(seeded(id) * GATES)) : gate(Math.floor(seeded(id) * GATES)) + 0.45 + seeded(id + 4) * 0.7, k = s % 1, reach = (6.1 - stop) / 5.9 * 0.72 + 0.06; return { id, a, k, stop, ok: kind === 0, glass: kind === 2, hit: k > reach ? clamp((k - reach) / 0.17, 0, 1) : 0, go: clamp(k / reach, 0, 1) }; });
  const where = (q: (typeof calls)[number], k: number): P3 => { const r = 6.1 + (q.stop - 6.1) * k, h = r > WALL ? LOW + 0.35 : r > GLASS ? MID + 0.4 - (r - GLASS) * 0.1 : r > CORE ? HIGH + 0.4 : HIGH + 0.4 + (CORE - r) * 0.9; return at(q.a, r, h); };
  const flash = (a: number, glass: boolean) => Math.max(0, ...calls.filter(q => !q.ok && q.glass === glass && q.hit > 0 && q.hit < 1).map(q => clamp(1 - gap(a, q.a) * (glass ? 1.5 : 3.2), 0, 1) * (1 - q.hit)));

  // Ground
  const floor = (r: number, h: number, thick: number, tone: RGB) => { for (let i = 5; i >= 1; i--) fill(v, ring(r, h - (thick * i) / 5), css(mix(tone, pal.shade, pal.dark ? 0.5 : 0.25))); fill(v, ring(r, h), css(tone)); };
  glow(v, cam([0, MID, 0]), u * 6.2, c, pal.dark ? 0.3 : 0.18); floor(5.2, LOW, 0.24, mix(c, pal.paper, pal.dark ? 0.86 : 0.86)); stroke(v, ring(5.2, LOW), css(c, 0.75), 1.5, true);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; stroke(v, [at(a, i % 5 ? 4.95 : 4.8, LOW), at(a, 5.08, LOW)], css(c, i % 5 ? 0.4 : 0.9), 1.3); } for (let i = 0; i < GATES; i++) stroke(v, [at(gate(i), 5.1, LOW), at(gate(i), WALL + 0.3, LOW)], css(pal.teal, 0.8), 3);

  const brick = (front: boolean) => {
    const list = Array.from({ length: BRICKS }, (_, i) => (i / BRICKS) * TAU).filter(a => near(a) > 0 === front && !Array.from({ length: GATES }, (_, i) => gap(a, gate(i))).some(d => d < 0.13)).sort((a, b) => near(a) - near(b));
    for (const a of list) for (let row = 0; row < 3; row++) {
      const o = a + (row % 2 ? TAU / BRICKS / 2 : 0), w = flash(o, false), tone = mix(mix(prism(pal, 0.5 - 0.5 * Math.cos(a * 2)), pal.violet, 0.45), WHITE, seeded(Math.round(a * 40) + row * 7) * 0.16), col = mix(tone, mix(pal.pink, WHITE, 0.45), w), h0 = LOW + row * 0.3, h1 = h0 + 0.26, d = TAU / BRICKS / 2 - 0.008, r0 = WALL - 0.17 - w * 0.08, r1 = WALL + 0.17 - w * 0.08, k = pal.dark ? 1 : 0.6, r = front ? r1 : r0;
      fill(v, [at(o - d, r, h0), at(o + d, r, h0), at(o + d, r, h1), at(o - d, r, h1)], css(mix(col, pal.shade, 0.3 * k - 0.16 * Math.cos(a + yaw)))); fill(v, [at(o - d, r0, h1), at(o + d, r0, h1), at(o + d, r1, h1), at(o - d, r1, h1)], css(mix(col, WHITE, 0.25)));
    }
    for (let i = 0; i < GATES; i++) { const g = gate(i); if (near(g) > 0 !== front) continue; for (const e of [-0.155, 0.155]) { const p: V3 = [Math.cos(g + e + yaw) * WALL, LOW, Math.sin(g + e + yaw) * WALL]; solid(v, cam, p, 0.2, 1.25, 4, g + yaw, steel); const top = cam([p[0], LOW + 1.4, p[2]]); glow(v, top, u * 0.5, pal.teal, 0.6); ball(v, top, u * 0.12, pal.teal); } stroke(v, sample(8, k => at(g - 0.13 + k * 0.26, WALL, LOW + 0.45)), css(pal.teal, 0.55 + 0.35 * Math.sin(t * 4 + i)), 2); stroke(v, sample(8, k => at(g - 0.13 + k * 0.26, WALL, LOW + 0.8)), css(pal.teal, 0.55 + 0.35 * Math.sin(t * 4 + i + 1)), 2); }
  };
  const glass = (front: boolean) => { const m = 12; Array.from({ length: m }, (_, i) => ((i + 0.5) / m) * TAU).filter(a => near(a) > 0 === front).sort((a, b) => near(a) - near(b)).forEach(a => {
    const d = TAU / m / 2 - 0.03, w = flash(a, true), let_in = Math.max(0, ...calls.filter(q => q.ok).map(q => clamp(1 - Math.abs(6.1 - 5.9 * q.go - GLASS) * 1.4, 0, 1) * (gap(a, q.a) < TAU / m / 2 + 0.02 ? 1 : 0))), tone = mix(pal.teal, pal.pink, clamp(w * 1.6, 0, 1)), top = MID + 1.25 - let_in * 0.95, pts = [at(a - d, GLASS, MID), at(a + d, GLASS, MID), at(a + d, GLASS, top), at(a - d, GLASS, top)];
    fill(v, pts, css(tone, 0.16 + w * 0.5)); stroke(v, pts, css(mix(tone, WHITE, 0.3), 0.95), 1.6, true); fill(v, [at(a - d * 0.5, GLASS, MID), at(a - d * 0.1, GLASS, MID), at(a + d * 0.5, GLASS, top), at(a + d * 0.1, GLASS, top)], css(WHITE, 0.09)); if (front && let_in < 0.3) { const p = at(a, GLASS, MID + 0.68); ctx.beginPath(); ctx.arc(p[0], p[1] - u * 0.07, u * 0.09, 0, TAU); ctx.strokeStyle = css(mix(tone, WHITE, 0.4)); ctx.lineWidth = u * 0.045; ctx.stroke(); stroke(v, [[p[0], p[1] + u * 0.02], [p[0], p[1] + u * 0.22], [p[0] + u * 0.08, p[1] + u * 0.22]], css(mix(tone, WHITE, 0.4)), u * 0.045); } // a key on each
  }); };
  const boxAt = (p: P3, s: number, a: number) => { const [X, Y] = p, o = s * 0.5; fill(v, [[X - s, Y - o], [X, Y], [X, Y + s], [X - s, Y + o]], css(mix(pal.pink, pal.shade, 0.25), a)); fill(v, [[X + s, Y - o], [X, Y], [X, Y + s], [X + s, Y + o]], css(mix(pal.pink, pal.shade, 0.5), a)); fill(v, [[X, Y - s], [X + s, Y - o], [X, Y], [X - s, Y - o]], css(mix(pal.pink, WHITE, 0.3), a)); };
  const move = (front: boolean, outside: boolean) => calls.forEach(q => {
    const r = 6.1 + (q.stop - 6.1) * q.go; if (near(q.a) > 0 !== front || (q.hit > 0 ? q.stop > WALL : r > WALL) !== outside) return; const a = clamp(q.go * 9, 0, 1);
    if (q.ok) { if (q.go < 1) comet(v, k => where(q, k), q.go, 0.16, u * 0.15, pal.teal, a); return; }
    const p = where(q, q.go); if (q.hit <= 0) { stroke(v, [where(q, Math.max(q.go - 0.16, 0)), p], css(pal.pink, 0.5 * a), 2.4); return boxAt(p, u * 0.23, a); } if (q.hit >= 1) return;
    glow(v, p, u * (0.7 + q.hit * 1.3), pal.pink, 0.85 * (1 - q.hit)); for (let i = 0; i < 8; i++) { const w = (i / 8) * TAU + q.id, d = u * q.hit * (0.9 + seeded(i + q.id) * 0.9); boxAt([p[0] + Math.cos(w) * d, p[1] + Math.sin(w) * d * 0.7 + q.hit ** 2 * u * 0.5, 0], u * 0.09 * (1 - q.hit * 0.4), 1 - q.hit); }
  });

  move(false, true); brick(false); move(false, false);
  floor(3.35, MID, MID - LOW, mix(body, pal.paper, pal.dark ? 0.72 : 0.66)); stroke(v, ring(3.35, MID), css(mix(c, WHITE, 0.25), 0.8), 1.4, true); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.1; stroke(v, [at(a, 2.9, MID), at(a, 3.25, MID)], css(WHITE, 0.35), 1.6); }
  glass(false); floor(1.95, HIGH, HIGH - MID, mix(pal.violet, pal.paper, pal.dark ? 0.6 : 0.6)); stroke(v, ring(1.95, HIGH), css(pal.teal, 0.9), 1.8, true);

  // The data, inside rings that turn
  const loop = (i: number, front: boolean) => { const tilt = 0.5 + i * 1.1, pts = sample(60, k => { const w = k * TAU, r = CORE + i * 0.16, X = Math.cos(w) * r, Z = Math.sin(w) * r, e = t * (0.5 - i * 0.28) + i; return cam([X * Math.cos(e) - Z * Math.cos(tilt) * Math.sin(e), HIGH + 1.15 + Z * Math.sin(tilt) * 0.85, X * Math.sin(e) + Z * Math.cos(tilt) * Math.cos(e)]); }), mid = cam([0, HIGH + 1.15, 0])[2]; for (let j = 0; j < 60; j += 2) if (pts[j][2] > mid === front) { stroke(v, pts.slice(j, j + 3), css(mix(steel, pal.shade, 0.5)), u * 0.13); stroke(v, pts.slice(j, j + 3), css(i ? steel : mix(pal.pink, WHITE, 0.15)), u * 0.085); } };
  const pulse = Math.max(0, ...calls.filter(q => q.ok).map(q => clamp(1 - Math.abs(q.k - 0.86) * 7, 0, 1))); glow(v, cam([0, HIGH + 1.1, 0]), u * (2.6 + pulse), pal.teal, 0.55 + pulse * 0.3); loop(0, false); loop(1, false);
  for (let i = 0; i < 4; i++) solid(v, cam, [0, HIGH + 0.05 + i * 0.47, 0], 0.72, 0.4, 32, 0, mix(pal.teal, WHITE, pulse * 0.35)); const p = cam([0, HIGH + 1.02, 0.72]), s = u * 0.27; ctx.fillStyle = css(WHITE); ctx.beginPath(); ctx.roundRect(p[0] - s, p[1] - s * 0.3, s * 2, s * 1.5, s * 0.3); ctx.fill(); ctx.beginPath(); ctx.arc(p[0], p[1] - s * 0.3, s * 0.62, Math.PI, TAU); ctx.strokeStyle = css(WHITE); ctx.lineWidth = s * 0.34; ctx.stroke(); ball(v, [p[0], p[1] + s * 0.42], s * 0.24, pal.violet);
  loop(0, true); loop(1, true);
  glass(true); move(true, false); brick(true); move(true, true);
};
export default draw;
