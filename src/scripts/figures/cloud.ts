// A cloud over the servers it runs on, with data going up and down.
import type { Figure } from "../topic";
import { css, mix, TAU, type RGB } from "../scene";
import { WHITE, block, dot, iso, line, plate } from "../iso";

// Puffs from left to right: centre and radius, in figure units. The base is flat.
const PUFFS = [[-2.75, -0.95, 0.95], [-1.45, -1.75, 1.45], [0.45, -2.3, 1.85], [2.05, -1.45, 1.3], [3.05, -0.8, 0.8]];
const RACKS = [[-0.55, -2.4], [-2.4, -0.55], [-0.55, -0.55], [1.3, -0.55], [-0.55, 1.3]];

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, P = iso(x + mx * 20, y + u * 2.55, u);
  const cx = x + mx * 34, base = y - u * (1.1 + 0.12 * Math.sin(t * 0.9));
  plate(v, P, 2.9, 2.9, 0, c);
  RACKS.forEach(([a, b], n) => {
    for (let r = 0; r < 4; r++) {
      block(v, P, a, b, r * 0.34, 1.1, 1.1, 0.28, mix(c, pal.paper, 0.25));
      for (let s = 0; s < 3; s++) dot(v, P(a + 0.2 + s * 0.22, b + 1.1, r * 0.34 + 0.14), u * 0.05, Math.sin(t * (3 + s) + n * 3 + r * 2 + s) > 0 ? css(WHITE) : css(pal.shade, 0.35));
    }
  });
  RACKS.forEach(([a, b], n) => {
    const [px, py] = P(a + 0.55, b + 0.55, 1.3);
    line(v, [[px, py], [px, base]], css(c, 0.4), 1.4);
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.35 + i / 3 + n * 0.17) % 1, h = n % 2 ? k : 1 - k;
      dot(v, [px, py + (base - py) * h], u * 0.095, css(n % 2 ? pal.pink : pal.ink, Math.sin(k * Math.PI)));
    }
  });

  const swell = (i: number) => 1 + 0.025 * Math.sin(t * 1.1 + i * 1.7);
  const outline = (dx: number, dy: number, grow = 0) => {
    ctx.beginPath();
    PUFFS.forEach(([a, b, r], i) => { const R = (r * swell(i) + grow) * u; ctx.moveTo(cx + a * u + dx + R, base + b * u + dy); ctx.arc(cx + a * u + dx, base + b * u + dy, R, 0, TAU); });
    ctx.roundRect(cx - 3.7 * u + dx - grow * u, base - 1.7 * u + dy, (7.55 + grow * 2) * u, (1.7 + grow) * u, 0.85 * u);
  };
  const deep: RGB = mix(c, pal.shade, pal.dark ? 0.5 : 0.3), lit: RGB = mix(c, WHITE, 0.86);
  for (let i = 7; i >= 1; i--) { outline(i * u * 0.07, -i * u * 0.04); ctx.fillStyle = css(mix(c, deep, i / 7)); ctx.fill(); } // thickness
  const g = ctx.createLinearGradient(cx - u, base - 4.2 * u, cx + u, base);
  g.addColorStop(0, css(lit)); g.addColorStop(0.55, css(mix(c, WHITE, 0.5))); g.addColorStop(1, css(mix(c, pal.violet, 0.25)));
  outline(0, 0); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip();
  PUFFS.forEach(([a, b, r], i) => { // each puff catches the light on its upper left
    const R = r * swell(i) * u, X = cx + a * u, Y = base + b * u, h = ctx.createRadialGradient(X - R * 0.35, Y - R * 0.45, 0, X, Y, R);
    h.addColorStop(0, css(WHITE, 0.6)); h.addColorStop(0.7, css(WHITE, 0.12)); h.addColorStop(1, css(WHITE, 0)); dot(v, [X, Y], R, h);
  });
  ctx.restore();
};
export default draw;
