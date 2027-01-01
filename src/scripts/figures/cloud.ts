// A cloud drawn with contour lines, one inside the other. Drops of data fall from it and
// rise back.
import type { Figure } from "../topic";
import { css, mix, seeded, TAU } from "../scene";
import { WHITE, camera, comet, fill, glow, sample, stroke } from "../flow";

// The outline: puffs as x, height, and radius, over a flat base
const PUFFS = [[-2.95, 0.5, 1.05], [-1.65, 1.35, 1.35], [0.4, 1.85, 1.8], [2.15, 1.05, 1.35], [3.15, 0.45, 1]], MID = [0.15, 0.95], BASE = -0.5, LEVELS = 13;
const DROPS = sample(10, (_, i) => ({ x: -3 + i * 0.6, z: (seeded(i + 9) - 0.5) * 2.4, up: i % 3 === 1, at: seeded(i + 40) }));
const TOP = 1.05, FLOOR = -4.5;

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, P = camera(x, y, u, 0.16 * Math.sin(t * 0.3) + mx * 0.5, 0.26), lift = TOP + 0.14 * Math.sin(t * 0.8), T = 3.2;
  const drops = DROPS.map(d => ({ ...d, k: (t / T + d.at) % 1 }));
  // Where the drops land
  const pool = (r: number, cx = 0, cz = 0) => sample(56, k => P([cx + Math.cos(k * 6.2832) * r, FLOOR, cz + Math.sin(k * 6.2832) * r * 0.62]));
  const [px, py] = P([0, FLOOR, 0]); ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.34); glow(v, [0, 0], u * 5, c, 0.3); ctx.restore();
  for (let i = 1; i <= 7; i++) stroke(v, pool(i * 0.62 + 0.05 * Math.sin(t * 1.2 - i)), css(mix(c, pal.violet, i / 9), 0.5 - i * 0.055), 1.2);
  drops.forEach(d => { const s = d.up ? d.k : (d.k + 0.05) % 1; if (s < 0.3) stroke(v, pool(0.15 + s * 3, d.x, d.z), css(d.up ? pal.pink : pal.ink, 0.75 * (1 - s / 0.3)), 1.5); });
  drops.forEach(d => {
    const way = (k: number) => { const h = d.up ? k : 1 - k; return P([d.x + 0.16 * Math.sin(h * 7 + d.at * 9), FLOOR + (lift + 0.2 - FLOOR) * h, d.z]); };
    stroke(v, sample(14, way), css(c, 0.16), 1); comet(v, way, d.k, 0.22, u * 0.085, d.up ? pal.pink : mix(c, WHITE, pal.dark ? 0.4 : 0), Math.sin(d.k * Math.PI));
  });

  const g = ctx.createLinearGradient(x - u, y - u * 4.6, x + u, y - u * 0.2);
  if (pal.dark) { g.addColorStop(0, css(WHITE)); g.addColorStop(0.45, css(mix(c, WHITE, 0.25))); g.addColorStop(1, css(mix(c, pal.violet, 0.75))); }
  else { g.addColorStop(0, css(mix(c, pal.shade, 0.12))); g.addColorStop(1, css(pal.violet)); }
  const body = ctx.createLinearGradient(0, y - u * 4.6, 0, y); body.addColorStop(0, css(mix(c, pal.paper, pal.dark ? 0.66 : 0.72), 0.97)); body.addColorStop(1, css(mix(pal.violet, pal.paper, pal.dark ? 0.86 : 0.88), 0.97));
  const edge = sample(150, k => { // how far the cloud reaches in each direction from its middle
    const w = k * TAU, c = Math.cos(w), e = Math.sin(w); let far = 0;
    PUFFS.forEach(([a, b, r], i) => { const R = r * (1 + 0.03 * Math.sin(t * 1.1 + i * 1.7)), X = a - MID[0], Y = b - MID[1], on = X * c + Y * e, off = X * e - Y * c; if (Math.abs(off) < R) far = Math.max(far, on + Math.sqrt(R * R - off * off)); });
    const down = e < 0 ? (BASE - MID[1]) / e : Infinity, x0 = MID[0] + c * down; // the flat base
    return [c, e, x0 > PUFFS[0][0] && x0 < PUFFS[4][0] ? down : Math.min(far, down)];
  });
  for (let n = 0; n < LEVELS; n++) {
    const s = 1 - (n / LEVELS) * 0.86 + (n ? 0.012 * Math.sin(t * 1.5 - n * 0.7) : 0), ring = edge.map(([c, e, r]) => P([MID[0] + c * r * s, lift + MID[1] + e * r * s, (1 - s * s) * 1.3]));
    if (!n) fill(v, ring, body);
    stroke(v, ring, g, n ? 1.3 : 2.6, true);
  }
};
export default draw;
