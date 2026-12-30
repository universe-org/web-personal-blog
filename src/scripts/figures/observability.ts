// Three live panels, one per signal: metrics, traces, and logs.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, type Point, type RGB } from "../scene";
import { block, dot, iso, line, plate, poly } from "../iso";

const SPANS = [[0, 1, 0], [0.06, 0.4, 1], [0.12, 0.2, 2], [0.48, 0.46, 1], [0.55, 0.16, 2], [0.73, 0.18, 2]];

const draw: Figure = (v, { x, y, u: unit, c }) => {
  const { t, mx, pal } = v, u = unit * 0.88, P = iso(x + mx * 20, y + u * 2.75, u);
  const screen: RGB = pal.dark ? mix(c, pal.paper, 0.88) : [255, 255, 255];
  plate(v, P, 3.3, 3.3, 0, c);
  // A panel stands on the plate, facing the lower left. at(k, h) is a point on its face, 0 to 1.
  const panel = (px: number, py: number, w: number, h: number, z: number, tone: RGB, paint: (at: (k: number, h: number) => Point, tone: RGB) => void) => {
    const bob = z + 0.07 * Math.sin(t * 1.1 + py), at = (k: number, q: number) => P(px + k * w, py + 0.22, bob + q * h);
    for (const k of [0.18, 0.78]) if (z > 0.5) block(v, P, px + k * w, py + 0.05, 0, 0.1, 0.1, bob, mix(tone, pal.paper, 0.4));
    block(v, P, px, py, bob, w, 0.22, h, tone);
    poly(v, [at(0.03, 0.04), at(0.97, 0.04), at(0.97, 0.96), at(0.03, 0.96)], css(screen, 0.94));
    paint(at, tone);
  };
  const metric = (s: number) => 0.34 + 0.09 * Math.sin(s * 1.7) + 0.06 * Math.sin(s * 4.3 + 1) + 0.38 * Math.exp(-(((s % 9) - 6) ** 2) * 3.2);

  panel(-3, -2.5, 5.9, 3.5, 2.5, c, at => {
    for (let i = 1; i < 5; i++) line(v, [at(0.08, i * 0.18), at(0.92, i * 0.18)], css(pal.ink, 0.12));
    const pts: [number, number][] = Array.from({ length: 61 }, (_, i) => [0.08 + (i / 60) * 0.84, metric(t * 0.9 + i * 0.085)]);
    poly(v, [at(0.08, 0.08), ...pts.map(p => at(...p)), at(0.92, 0.08)], css(c, 0.22));
    for (let i = 1; i < pts.length; i++) line(v, [at(...pts[i - 1]), at(...pts[i])], css(mix(c, pal.pink, clamp((pts[i][1] - 0.46) * 5, 0, 1))), 2.6);
    line(v, [at(0.08, 0.6), at(0.92, 0.6)], css(pal.pink, 0.55), 1.1); // the alert threshold
    const end = pts[60]; dot(v, at(...end), u * (0.13 + 0.03 * Math.sin(t * 5)), css(end[1] > 0.6 ? pal.pink : pal.ink));
  });
  panel(-3, 0, 3.9, 2.4, 1.2, mix(c, pal.violet, 0.55), (at, tone) => {
    const head = (t * 0.28) % 1.35;
    SPANS.forEach(([a, w, d], i) => {
      const y1 = 0.86 - i * 0.135, k = clamp((head - a) / w, 0, 1); if (k <= 0) return;
      const l = 0.08 + a * 0.84, r = l + w * 0.84 * k;
      poly(v, [at(l, y1), at(r, y1), at(r, y1 - 0.085), at(l, y1 - 0.085)], css([tone, pal.teal, pal.pink][d]));
    });
    if (head < 1) line(v, [at(0.08 + head * 0.84, 0.06), at(0.08 + head * 0.84, 0.92)], css(pal.ink, 0.5), 1.2);
  });
  panel(-0.6, 2.4, 3.5, 1.75, 0.35, mix(c, pal.teal, 0.6), (at, tone) => {
    const s = t * 0.9, n = Math.floor(s);
    for (let i = 0; i < 7; i++) {
      const id = n + i, h = 0.1 + (6 - i + (s - n)) * 0.13, a = clamp((0.9 - h) * 9, 0, 1) * clamp((h - 0.04) * 12, 0, 1), bad = seeded(id) > 0.84;
      if (a <= 0) continue;
      dot(v, at(0.11, h), u * 0.07, css(bad ? pal.pink : tone, a));
      line(v, [at(0.18, h), at(0.28, h)], css(pal.ink, 0.35 * a), 2.2); line(v, [at(0.33, h), at(0.42 + seeded(id + 50) * 0.46, h)], css(bad ? pal.pink : pal.ink, 0.75 * a), 2.2);
    }
  });
};
export default draw;
