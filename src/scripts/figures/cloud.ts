// A cloud drawn with a few contour lines over the servers it runs on. Data goes up and down
// between them.
import type { Figure } from "../topic";
import { css, mix, TAU, type Point } from "../scene";
import { WHITE, camera, comet, fill, sample, stroke } from "../flow";
import { block, dot, drum, iso, line, plate } from "../iso";

// The outline: puffs as x, height, and radius, over a flat base
const PUFFS = [[-2.95, 0.5, 1.05], [-1.65, 1.35, 1.35], [0.4, 1.85, 1.8], [2.15, 1.05, 1.35], [3.15, 0.45, 1]], MID = [0.15, 0.95], BASE = -0.5, LEVELS = 6;
// Where each tower stands; the one in the middle stores the data
const RACKS = [[-1.65, -1.65], [1.65, -1.65], [-1.65, 1.65], [0, 0], [1.65, 1.65]], TOP = 1.75;

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, P = camera(x, y, u, 0.16 * Math.sin(t * 0.3) + mx * 0.5, 0.26), lift = TOP + 0.12 * Math.sin(t * 0.8), Q = iso(x + mx * 20, y + u * 3, u * 0.92);
  plate(v, Q, 3, 3, 0, c, 1.1);
  const under = y - u * (lift - 0.55), stream = (a: number, b: number, n: number) => { // straight lines, from the top of each tower to the cloud
    const [px, py] = Q(a, b, 1.55), up = n % 2 === 0, way = (k: number): Point => [px, py + (under - py) * (up ? k : 1 - k)];
    line(v, [[px, py], [px, under]], css(c, 0.35), 1.3); for (let i = 0; i < 2; i++) { const k = (t * 0.38 + i / 2 + n * 0.19) % 1; comet(v, way, k, 0.26, u * 0.09, up ? pal.pink : mix(c, WHITE, pal.dark ? 0.4 : 0), Math.sin(k * Math.PI)); }
  };
  RACKS.forEach(([a, b], n) => {
    for (let i = 0; i < 4; i++) {
      const z = i * 0.38, on = (s: number) => Math.sin(t * (3 + s) + n * 3 + i * 2 + s) > 0;
      if (n === 3) { drum(v, Q, a, b, z, 0.82, 0.31, mix(pal.violet, c, 0.25)); dot(v, Q(a + 0.3, b + 0.77, z + 0.15), u * 0.06, css(on(1) ? WHITE : pal.shade, on(1) ? 1 : 0.4)); }
      else { block(v, Q, a - 0.68, b - 0.68, z, 1.36, 1.36, 0.31, mix(c, pal.paper, 0.22)); for (let s = 0; s < 3; s++) dot(v, Q(a - 0.48 + s * 0.24, b + 0.68, z + 0.15), u * 0.05, css(on(s) ? WHITE : pal.shade, on(s) ? 1 : 0.4)); }
    }
    stream(a, b, n);
  });

  const g = ctx.createLinearGradient(x - u, y - u * 4.6, x + u, y - u * 0.2);
  if (pal.dark) { g.addColorStop(0, css(WHITE)); g.addColorStop(0.45, css(mix(c, WHITE, 0.25))); g.addColorStop(1, css(mix(c, pal.violet, 0.75))); }
  else { g.addColorStop(0, css(mix(c, pal.shade, 0.12))); g.addColorStop(1, css(pal.violet)); }
  const body = ctx.createLinearGradient(0, y - u * 4.6, 0, y); body.addColorStop(0, css(mix(c, pal.paper, pal.dark ? 0.42 : 0.6), 1)); body.addColorStop(1, css(mix(pal.violet, pal.paper, pal.dark ? 0.68 : 0.78), 1));
  const edge = sample(150, k => { // how far the cloud reaches in each direction from its middle
    const w = k * TAU, c = Math.cos(w), e = Math.sin(w); let far = 0;
    PUFFS.forEach(([a, b, r], i) => { const R = r * (1 + 0.03 * Math.sin(t * 1.1 + i * 1.7)), X = a - MID[0], Y = b - MID[1], on = X * c + Y * e, off = X * e - Y * c; if (Math.abs(off) < R) far = Math.max(far, on + Math.sqrt(R * R - off * off)); });
    const down = e < 0 ? (BASE - MID[1]) / e : Infinity, x0 = MID[0] + c * down; // the flat base
    return [c, e, x0 > PUFFS[0][0] && x0 < PUFFS[4][0] ? down : Math.min(far, down)];
  });
  for (let n = 0; n < LEVELS; n++) {
    const s = 1 - (n / LEVELS) * 0.8 + (n ? 0.012 * Math.sin(t * 1.5 - n * 0.7) : 0), ring = edge.map(([c, e, r]) => P([MID[0] + c * r * s, lift + MID[1] + e * r * s, (1 - s * s) * 1.3]));
    if (!n) fill(v, ring, body);
    stroke(v, ring, g, n ? 1.5 : 3, true);
  }
};
export default draw;
