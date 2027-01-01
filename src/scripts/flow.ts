// The topic figures are drawn with flowing lines and light, like the sea of Kubernetes:
// no boxes and no straight edges. This is the small 3D kit they share.
// x runs right, y up, z toward the visitor.
import { css, mix, TAU, type Point, type RGB, type View } from "./scene";

export type V3 = [number, number, number];
/** On screen, plus the depth: larger is nearer. */
export type P3 = [number, number, number];
export type Camera = (p: V3) => P3;
export const WHITE: RGB = [255, 255, 255];

export function camera(x: number, y: number, u: number, yaw = 0, pitch = 0, dist = 18): Camera {
  const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), s = Math.sin(pitch);
  return ([X, Y, Z]) => {
    const rx = X * a + Z * b, rz = Z * a - X * b, ry = Y * c - rz * s, d = Y * s + rz * c, k = dist / (dist - d);
    return [x + rx * u * k, y - ry * u * k, d];
  };
}
export const sample = <T>(n: number, f: (k: number, i: number) => T): T[] => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));

export function trace({ ctx }: View, pts: readonly (Point | P3)[], close = false) {
  ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (close) ctx.closePath();
}
export function stroke(v: View, pts: readonly (Point | P3)[], color: string | CanvasGradient, w = 1, close = false) {
  trace(v, pts, close); v.ctx.strokeStyle = color; v.ctx.lineWidth = w; v.ctx.stroke();
}
export function fill(v: View, pts: readonly (Point | P3)[], color: string | CanvasGradient) { trace(v, pts, true); v.ctx.fillStyle = color; v.ctx.fill(); }
/** A line whose color changes along the way, in short runs. */
export function ribbon(v: View, pts: readonly P3[], color: (k: number, depth: number) => string, w = 1, run = 3) {
  v.ctx.lineCap = "butt"; // round ends would show as beads where the runs meet
  for (let i = 0; i < pts.length - 1; i += run) stroke(v, pts.slice(i, i + run + 1), color(i / (pts.length - 1), pts[i][2]), w);
  v.ctx.lineCap = "round";
}
export function glow({ ctx }: View, [x, y]: Point | P3, r: number, c: RGB, a = 1) {
  if (r <= 0 || a <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(c, a)); g.addColorStop(0.35, css(c, a * 0.35)); g.addColorStop(1, css(c, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
/** A small lit sphere. */
export function ball({ ctx, pal }: View, [x, y]: Point | P3, r: number, c: RGB, a = 1) {
  if (r <= 0 || a <= 0) return;
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  g.addColorStop(0, css(mix(c, WHITE, 0.75), a)); g.addColorStop(0.45, css(c, a)); g.addColorStop(1, css(mix(c, pal.shade, pal.dark ? 0.55 : 0.3), a));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
/** Light with a tail: path(k) is where it is at k, from 0 to 1. */
export function comet(v: View, path: (k: number) => Point | P3, k: number, tail: number, r: number, c: RGB, a = 1) {
  const n = 12; v.ctx.lineCap = "butt";
  for (let i = 0; i < n; i++) {
    const p = k - (tail * i) / n, q = k - (tail * (i + 1)) / n; if (q < 0) break;
    stroke(v, [path(p), path(q)], css(c, a * (1 - i / n) * 0.8), r * 1.1 * (1 - i / n) + 0.4);
  }
  v.ctx.lineCap = "round"; const at = path(Math.max(k, 0)); glow(v, at, r * 4.5, c, a * 0.55); ball(v, at, r, mix(c, WHITE, 0.35), a);
}
