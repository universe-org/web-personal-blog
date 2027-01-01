// A loop that never stops: from the change to production and back. Each ring is a check,
// and it lights up when something goes through.
import type { Figure } from "../topic";
import { css, mix, prism, TAU } from "../scene";
import { WHITE, camera, comet, fill, glow, sample, stroke, type V3 } from "../flow";

const SIZE = 4.75, LANES = 11, N = 180, RUNNERS = 4, GATES = [0.06, 0.19, 0.31, 0.44, 0.56, 0.69, 0.81, 0.94], T = 11;
const loop = (k: number): V3 => { const a = k * TAU, d = 1 + Math.sin(a) ** 2; return [(SIZE * Math.cos(a)) / d, (SIZE * 1.35 * Math.sin(a) * Math.cos(a)) / d, 0.95 * Math.sin(a)]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** The two directions across the loop at k. */
const axes = (k: number): [V3, V3] => { const p = loop(k - 0.002), q = loop(k + 0.002), d = unit([q[0] - p[0], q[1] - p[1], q[2] - p[2]]), n = unit(cross(d, [0, 0, 1])); return [n, cross(n, d)]; };
const AXES = sample(N, axes);

const draw: Figure = (v, { x, y, u, c }) => {
  const { t, mx, pal } = v, P = camera(x, y, u, 0.3 * Math.sin(t * 0.35) + mx * 0.5, -0.24 + 0.08 * Math.sin(t * 0.5));
  const lane = (i: number, j: number) => { // j from -1 to 1 across the band, which twists as it goes
    const k = i / N, o = loop(k), [n, m] = AXES[i], w = k * TAU * 2 + 0.5, s = j * 0.72; return P([0, 1, 2].map(q => o[q] + (n[q] * Math.cos(w) + m[q] * Math.sin(w)) * s) as V3);
  };
  const bands = sample(LANES - 1, k => sample(N, (_, i) => lane(i, k * 2 - 1))), run = sample(RUNNERS - 1, (_, i) => (t / T + i / RUNNERS) % 1);
  const gate = (g: number, front: boolean) => {
    const near = Math.max(...run.map(r => { const d = (((r - g) % 1) + 1) % 1; return d < 0.07 ? 1 - d / 0.07 : d > 0.985 ? (d - 0.985) / 0.015 : 0; }));
    const o = loop(g), [n, m] = axes(g), r = 1.02 + near * 0.16, pts = sample(40, k => P([0, 1, 2].map(q => o[q] + (n[q] * Math.cos(k * TAU) + m[q] * Math.sin(k * TAU)) * r) as V3)), mid = P(o)[2];
    for (let i = 0; i < 40; i += 2) if (pts[i][2] > mid === front) stroke(v, pts.slice(i, i + 3), css(mix(mix(pal.ink, c, 0.25), pal.teal, near), 0.5 + near * 0.5), 1.8 + near * 1.8);
    if (front && near > 0) glow(v, P(o), u * 1.7, pal.teal, near * 0.35);
  };
  // The half that passes behind at the crossing goes first.
  for (const front of [false, true]) {
    const from = front ? 0 : N / 2, to = front ? N / 2 : N, gates = GATES.filter(g => g < 0.5 === front);
    gates.forEach(g => gate(g, false));
    for (let i = from; i < to; i += 3) fill(v, [bands[0][i], bands[0][i + 3], bands[LANES - 1][i + 3], bands[LANES - 1][i]], css(mix(prism(pal, 0.5 - 0.5 * Math.cos((i / N) * TAU)), pal.paper, pal.dark ? 0.84 : 0.86), 0.96));
    bands.forEach((b, j) => { for (let i = from; i < to; i += 3) stroke(v, b.slice(i, i + 4), css(mix(prism(pal, 0.5 - 0.5 * Math.cos((i / N) * TAU)), WHITE, pal.dark ? 0.12 : 0), j % (LANES - 1) ? 0.62 : 1), j % (LANES - 1) ? 1.2 : 2.2); });
    run.filter(r => r < 0.5 === front).forEach(r => comet(v, k => P(loop(r - 0.09 + k * 0.09)), 1, 0.99, u * 0.17, pal.dark ? WHITE : mix(pal.violet, pal.shade, 0.35), 1));
    gates.forEach(g => gate(g, true));
  }
};
export default draw;
