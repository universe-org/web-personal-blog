// Isometric drawing: x runs down-right, y down-left, z up. Things nearer the
// viewer have a larger x + y, so draw in that order.
import { css, mix, TAU, type Point, type RGB, type View } from "./scene";

export type Project = (x: number, y: number, z?: number) => Point;
export const WHITE: RGB = [255, 255, 255];

export const iso = (ox: number, oy: number, u: number): Project => (x, y, z = 0) => [ox + (x - y) * 0.866 * u, oy + (x + y) * 0.5 * u - z * u];

export function poly({ ctx }: View, pts: Point[], fill: string | CanvasGradient, stroke?: string, w = 1) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke(); }
}
export function line({ ctx }: View, pts: Point[], stroke: string | CanvasGradient, w = 1) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.stroke();
}
export function dot({ ctx }: View, [x, y]: Point, r: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, Math.max(r, 0), 0, TAU); ctx.fill();
}
/** The three shades of a lit block: top, left, right. */
export const faces = ({ pal }: View, c: RGB, a = 1) => {
  const k = pal.dark ? 1 : 0.55;
  return { top: css(mix(c, WHITE, 0.2), a), left: css(mix(c, pal.shade, 0.28 * k), a), right: css(mix(c, pal.shade, 0.55 * k), a), edge: css(mix(c, pal.shade, 0.6 * k), 0.8 * a) };
};
export function block(v: View, P: Project, x: number, y: number, z: number, dx: number, dy: number, dz: number, c: RGB, a = 1) {
  const X = x + dx, Y = y + dy, Z = z + dz, f = faces(v, c, a);
  poly(v, [P(x, Y, z), P(X, Y, z), P(X, Y, Z), P(x, Y, Z)], f.left, f.edge, 0.8);
  poly(v, [P(X, y, z), P(X, Y, z), P(X, Y, Z), P(X, y, Z)], f.right, f.edge, 0.8);
  poly(v, [P(x, y, Z), P(X, y, Z), P(X, Y, Z), P(x, Y, Z)], f.top, f.edge, 0.8);
}
/** Points of a circle on the ground. */
export const ring = (P: Project, x: number, y: number, z: number, r: number, from = 0, to = TAU, n = 36): Point[] => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return P(x + Math.cos(a) * r, y + Math.sin(a) * r, z); });
/** A cylinder. */
export function drum(v: View, P: Project, x: number, y: number, z: number, r: number, h: number, c: RGB, a = 1) {
  const from = -Math.PI / 4, to = from + Math.PI, f = faces(v, c, a), low = ring(P, x, y, z, r, from, to), up = ring(P, x, y, z + h, r, from, to), g = v.ctx.createLinearGradient(up[36][0], 0, up[0][0], 0);
  g.addColorStop(0, f.left); g.addColorStop(0.3, css(mix(c, WHITE, 0.12), a)); g.addColorStop(1, f.right);
  poly(v, [...low, ...up.reverse()], g, f.edge, 0.8); poly(v, ring(P, x, y, z + h, r), f.top, f.edge, 0.8);
}
/** A thin translucent base, sx by sy around the origin. r rounds its corners. */
export function plate(v: View, P: Project, sx: number, sy: number, z: number, c: RGB, r = 0) {
  const { pal } = v, dim = (k: number) => mix(c, pal.paper, k), h = z - 0.22, top = dim(pal.dark ? 0.87 : 0.84);
  if (r) {
    const at = (h: number): Point[] => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], q) => ring(P, a * (sx - r), b * (sy - r), h, r, (q * TAU) / 4, ((q + 1) * TAU) / 4, 10));
    for (let i = 4; i >= 1; i--) poly(v, at(z - 0.055 * i), css(dim(pal.dark ? 0.66 : 0.3)));
    return poly(v, at(z), css(top, 0.96), css(c, 0.85), 1.3);
  }
  poly(v, [P(-sx, sy, h), P(sx, sy, h), P(sx, sy, z), P(-sx, sy, z)], css(dim(pal.dark ? 0.62 : 0.35), 0.96));
  poly(v, [P(sx, -sy, h), P(sx, sy, h), P(sx, sy, z), P(sx, -sy, z)], css(dim(pal.dark ? 0.76 : 0.2), 0.96));
  poly(v, [P(-sx, -sy, z), P(sx, -sy, z), P(sx, sy, z), P(-sx, sy, z)], css(top, 0.9), css(c, 0.85), 1.3);
}
