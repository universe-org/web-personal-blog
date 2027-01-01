// A pod of whales. In Kubernetes the smallest unit is a "pod", the English word for a group
// of whales: when one goes under, another is already coming up.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, seeded, TAU, type RGB } from "../scene";
import { WHITE, ball, fill, glow, sample, stroke, type P3, type V3 } from "../flow";
import { sea } from "../sea";

// x: place, z: depth, size, at: where in the leap it is
const PODS = [{ x: 4.6, z: 9, size: 0.62, at: 0.1 }, { x: -5, z: 5, size: 0.45, at: 0.62 }, { x: 0, z: 0, size: 1, at: 0 }, { x: 3.9, z: -3.2, size: 0.4, at: 0.72 }];
const LONG = 7.6, PERIOD = 25, PACE = 2.3;
const girth = (s: number) => 1.3 * Math.sqrt(1 - Math.max(1 - s / 0.28, 0) ** 2) * (s < 0.28 ? 1 : 1 - ((s - 0.28) / 0.72) ** 1.15 * 0.91); // nose to tail

const draw: Figure = v => {
  const { t, pal } = v, S = sea(v), k0 = S.size * (S.wide ? 1.08 : 1);
  let near = 200;
  [...PODS].sort((a, b) => b.z - a.z).forEach(w => {
    S.rows(near, w.z); near = w.z;
    const k = w.size * k0, X = S.x + w.x * (S.wide ? 1 : 0.72), go = t * PACE / Math.sqrt(w.size) + w.at * PERIOD + 6.2;
    const spine = (s: number): [number, number] => [(s - 0.42) * LONG, -0.1 + 2.9 * Math.cos(((s * LONG - go) / PERIOD) * TAU)];
    const at = (s: number, up: number, side: number): V3 => { // up: across the body toward the back; side: toward the visitor
      const [a, b] = spine(s), [c, d] = spine(s + 0.01), l = Math.hypot(c - a, d - b), nx = -(d - b) / l, ny = (c - a) / l; return [X + (a + nx * up) * k, (b + ny * up) * k, w.z - side * k];
    };
    const P = (s: number, up: number, side: number) => S.at(at(s, up, side)), line = (e: number): P3[] => sample(44, q => { const s = q ** 1.7 * 0.97, r = girth(s); return P(s, r * Math.cos(e) * (Math.cos(e) < 0 ? 0.92 : 0.82), r * Math.sin(e)); });
    const tone = (q: number): RGB => mix(prism(pal, q), WHITE, pal.dark ? 0.15 : 0), body = (q: number) => css(mix(prism(pal, q), pal.paper, pal.dark ? 0.8 : 0.84), 0.97);
    const leaf = (pts: (q: number, e: number) => P3, q: number) => { fill(v, [...sample(18, a => pts(a, 1)), ...sample(18, a => pts(1 - a, -1))], body(q)); for (const e of [-1, -0.5, 0, 0.5, 1]) stroke(v, sample(18, a => pts(a, e)), css(tone(q), Math.abs(e) === 1 ? 1 : 0.55), Math.abs(e) === 1 ? 1.8 : 1.1); };
    const fluke = (side: number) => leaf((q, e) => P(0.96 + q * 0.13 - q * q * 0.03 + e * 0.055 * Math.sin(Math.min(q * 1.05, 1) * Math.PI) ** 0.7, 0.1 + side * q * 1.15, side * q * 1.3), 0.85);

    fluke(-1);
    fill(v, [...line(0), ...line(Math.PI).reverse()], body(0.75));
    for (let j = 0; j <= 15; j++) { const e = (j / 15) * Math.PI, edge = j === 0 || j === 15; stroke(v, j > 10 ? line(e).slice(0, edge ? 45 : 31) : line(e), css(tone(1 - (j / 15) * 0.95), edge ? 1 : 0.62), edge ? 2.1 : 1.2); }
    fluke(1);
    leaf((q, e) => P(0.34 + q * 0.2 + e * 0.045 * Math.sin(Math.min(q * 1.02, 1) * Math.PI) ** 0.6, -0.42 - q * 1.35, 1.0 + q * 0.5), 0.3); // flipper
    const eye = P(0.15, -0.12, girth(0.15)); glow(v, eye, S.unit * 0.3 * k, WHITE, 0.5); ball(v, eye, S.unit * 0.085 * k, pal.dark ? WHITE : pal.shade);

    // Spray where the body crosses the water
    for (let i = 0; i < 40; i++) {
      const s = i / 40, a = at(s, 0, 0), b = at(s + 0.025, 0, 0), h = S.height(a[0], w.z); if ((a[1] - h) * (b[1] - h) > 0) continue;
      for (let n = 0; n < 22; n++) { const q = (t * 0.9 + seeded(n + 3)) % 1, dir = seeded(n + 31) - 0.5, c = S.at([a[0] + dir * 3.4 * k * q + dir * k, h + (2.3 * q - 2.5 * q * q) * k * (0.5 + seeded(n + 60)), w.z - 0.9 * k]); ball(v, c, S.unit * k * 0.07 * (1 - q * 0.6), n % 3 ? mix(pal.teal, WHITE, pal.dark ? 0.5 : 0) : pal.pink, clamp(Math.sin(q * Math.PI), 0, 1)); }
    }
  });
  S.rows(near, -200); S.quiet();
};
export default draw;
