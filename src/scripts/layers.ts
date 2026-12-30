// Projects header: what an application stands on, one plate per layer.
import { stage, label, clamp, css, mix, prism, TAU, type Point, type RGB, type View } from "./scene";

type Project = (x: number, y: number, z?: number) => Point;
const S = 3.1; // half the side of a plate
const PIPES = [[-1.9, 1.9], [2.1, -1.7], [0.1, 0.2], [2.2, 2.1]];
const NODES = [[-2.1, -1.6], [0, -2.1], [2, -0.9], [-1.6, 0.6], [0.5, 0.2], [2.1, 1.6], [-0.6, 2.1]];
const LINKS = [[0, 1], [1, 2], [0, 3], [3, 4], [4, 2], [4, 1], [4, 5], [3, 6], [6, 5]];
const APPS = [[-2.4, -2.3, 2.1, 1.7, 0.9], [0.4, -2.3, 2, 1, 1.5], [-2.4, 0.1, 1.2, 2.2, 0.5], [0.4, -0.6, 2, 1.1, 0.6], [-0.6, 1.1, 1.3, 1.2, 1.15], [1.3, 1.1, 1.1, 1.2, 0.7]];
const WHITE: RGB = [255, 255, 255];

const poly = (ctx: CanvasRenderingContext2D, pts: Point[], fill: string, stroke?: string, w = 1) => {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
};
const block = ({ ctx, pal }: View, P: Project, x: number, y: number, z: number, dx: number, dy: number, dz: number, c: RGB) => {
  const X = x + dx, Y = y + dy, Z = z + dz, k = pal.dark ? 1 : 0.55, line = css(mix(c, pal.shade, 0.6 * k), 0.8);
  poly(ctx, [P(x, Y, z), P(X, Y, z), P(X, Y, Z), P(x, Y, Z)], css(mix(c, pal.shade, 0.28 * k)), line, 0.8);
  poly(ctx, [P(X, y, z), P(X, Y, z), P(X, Y, Z), P(X, y, Z)], css(mix(c, pal.shade, 0.55 * k)), line, 0.8);
  poly(ctx, [P(x, y, Z), P(X, y, Z), P(X, Y, Z), P(x, Y, Z)], css(mix(c, WHITE, 0.2)), line, 0.8);
};

stage("layers", view => {
  const { ctx, W, H, t, mx, pal, labels } = view, wide = W > 1000;
  const u = wide ? clamp(Math.min(W / 32, H / 16.6), 26, 44) : Math.min(W / 18.2, 30);
  const left = Math.max(20, (W - 125 - u * 10.9) / 2);
  const ox = wide ? Math.min(W * 0.67, W - u * 5.4 - 200) : Math.min(left + 120 + u * 5.45, W - u * 5.9), oy = H - u * (wide ? 3.9 : 5.2), GAP = 2;
  const P: Project = (x, y, z = 0) => [ox + mx * 24 + (x - y) * 0.866 * u, oy + (x + y) * 0.5 * u - z * u];
  const lift = (i: number) => i * GAP + 0.13 * Math.sin(t * 0.8 + i * 0.9);
  const dot = ([x, y]: Point, r: number, fill: string) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const line = (a: Point, b: Point, stroke: string | CanvasGradient, w: number) => {
    ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke();
  };

  const glow = ctx.createRadialGradient(ox, oy - GAP * 2 * u, 0, ox, oy - GAP * 2 * u, u * 8);
  glow.addColorStop(0, css(pal.violet, pal.dark ? 0.16 : 0.1)); glow.addColorStop(1, css(pal.violet, 0));
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

  labels.forEach((name, i) => {
    const z = lift(i), c = prism(pal, 1 - i / 4), dim = (k: number) => mix(c, pal.paper, k);
    const Q = (x: number, y: number, h = 0) => P(x, y, z + h);
    const box = (x: number, y: number, dx: number, dy: number, dz: number, k = c, h = 0) => block(view, P, x, y, z + h, dx, dy, dz, k);
    poly(ctx, [Q(-S, S, -0.22), Q(S, S, -0.22), Q(S, S), Q(-S, S)], css(dim(pal.dark ? 0.62 : 0.35), 0.96));
    poly(ctx, [Q(S, -S, -0.22), Q(S, S, -0.22), Q(S, S), Q(S, -S)], css(dim(pal.dark ? 0.76 : 0.2), 0.96));
    poly(ctx, [Q(-S, -S), Q(S, -S), Q(S, S), Q(-S, S)], css(dim(pal.dark ? 0.87 : 0.84), 0.9), css(c, 0.85), 1.3);

    if (i === 0) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let r = 0; r < 3; r++) {
      const x = -2.4 + a * 1.75, y = -2.4 + b * 1.75, on = Math.sin(t * 4 + a * 3 + b * 5 + r * 2) > 0;
      box(x, y, 1.2, 1.2, 0.25, dim(0.3), r * 0.3);
      dot(Q(x + 0.2, y + 1.2, r * 0.3 + 0.13), u * 0.045, on ? css(WHITE) : css(pal.shade, 0.35));
    }
    if (i === 1) {
      LINKS.forEach(([a, b], k) => {
        const p = Q(NODES[a][0], NODES[a][1], 0.05), q = Q(NODES[b][0], NODES[b][1], 0.05), f = (t * 0.45 + k * 0.31) % 1;
        line(p, q, css(c, 0.55), 1.4);
        dot([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], 2.3, css(pal.ink, Math.sin(f * Math.PI)));
      });
      NODES.forEach(([x, y]) => box(x - 0.2, y - 0.2, 0.4, 0.4, 0.35));
      for (const [x, y] of [[-2.8, 2.8], [2.8, -2.8]]) // the perimeter
        poly(ctx, [Q(x, y), Q(2.8, 2.8), Q(2.8, 2.8, 0.75), Q(x, y, 0.75)], css(c, 0.13 + 0.05 * Math.sin(t * 2)), css(c, 0.6));
    }
    if (i === 2) for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
      const live = 0.5 + 0.5 * Math.sin(t * 1.4 + a * 1.3 + b * 2.1);
      box(-2.55 + a * 1.06, -2.55 + b * 1.06, 0.72, 0.72, 0.3 + 0.4 * live, dim(0.45 - 0.45 * live));
    }
    if (i === 3) {
      box(-2.5, -2.4, 1.5, 4.7, 0.16, dim(0.35));
      for (let r = 0; r < 4; r++) {
        const y = -2.3 + r * 1.2, fill = clamp((t * 0.35 + r * 0.22) % 1.3, 0, 1), [px, py] = Q(-1.75, y + 0.4, 0.18);
        box(-0.6, y, 3.1, 0.8, 0.1, dim(0.55));
        if (fill > 0.03) box(-0.6, y, 3.1 * fill, 0.8, 0.16, c, 0.1);
        ctx.fillStyle = css(WHITE, fill > 0.97 ? 1 : 0.35); ctx.beginPath(); ctx.ellipse(px, py, u * 0.2, u * 0.115, 0, 0, TAU); ctx.fill();
      }
    }
    if (i === 4) APPS.forEach(([x, y, dx, dy, dz], k) =>
      box(x, y, dx, dy, dz * (1 + 0.1 * Math.sin(t * 1.1 + k * 2)), k === 3 ? [236, 236, 246] : mix(c, pal.violet, (k % 3) * 0.3)));

    // Requests go down through every layer and the answer comes back up.
    if (i < labels.length - 1) PIPES.forEach(([x, y], k) => {
      const a = Q(x, y), b = P(x, y, lift(i + 1) - 0.22);
      line(a, b, css(pal.ink, 0.16), 1.2);
      const f = (t * 0.22 + k * 0.27) % 2, h = (f < 1 ? 1 - f : f - 1) * 4 - i;
      if (h < 0 || h > 1) return;
      const m = a[1] + (b[1] - a[1]) * h, g = ctx.createLinearGradient(0, m - u * 0.5, 0, m + u * 0.5);
      g.addColorStop(0, css(pal.ink, 0)); g.addColorStop(0.5, css(pal.ink, 0.95)); g.addColorStop(1, css(pal.ink, 0));
      line([a[0], clamp(m - u * 0.5, b[1], a[1])], [a[0], clamp(m + u * 0.5, b[1], a[1])], g, 3);
    });

    if (wide) {
      const [px, py] = Q(S, -S);
      line([px + 6, py], [px + 30, py], css(c, 0.7), 1.2); label(view, name, px + 40, py);
    } else label(view, name, left, Q(-S, S)[1], { size: 12 });
  });
});
