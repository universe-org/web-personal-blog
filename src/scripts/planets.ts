// How each topic's planet looks, and the code that draws one at any size.
import type { TopicId } from "../data/topics";
import { css, mix, seeded, TAU, type RGB, type View } from "./scene";

type Skin = "dots" | "bands" | "grid" | "waves" | "net";
/** Orbit (radius) and starting angle. */
type Place = [r: number, a: number];
// s size, k colour along the gradient. Everything orbits at the same speed, so the
// gaps never change: these places were searched so that, in a whole turn, no planet
// or name touches another one or the star. Changing one means checking them again.
export const PLANETS: Record<TopicId, { s: number; k: number; skin: Skin; ring?: boolean; wide: Place; small: Place }> = {
  security: { s: 0.066, k: 0, skin: "dots", ring: true, wide: [0.6, 0], small: [0.62, 0] },
  cloud: { s: 0.078, k: 1, skin: "bands", wide: [0.6, 3.54], small: [0.62, 3.28] },
  platforms: { s: 0.07, k: 0.45, skin: "bands", wide: [1, 5.38], small: [1.08, 2.56] },
  automation: { s: 0.052, k: 0.05, skin: "dots", wide: [1, 4.25], small: [1.08, 4.2] },
  observability: { s: 0.056, k: 0.85, skin: "waves", wide: [0.8, 1], small: [0.84, 1.64] },
  "ai-agents": { s: 0.06, k: 0.22, skin: "net", ring: true, wide: [0.8, 2.24], small: [0.84, 5.18] },
  kubernetes: { s: 0.056, k: 0.72, skin: "grid", wide: [1, 2.97], small: [1.08, 0.75] },
};

const WHITE: RGB = [255, 255, 255];
type V3 = [number, number, number];
const sphere = (n: number): V3[] => Array.from({ length: n }, (_, i) => {
  const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r, y, Math.sin(a) * r];
});
export const DOTS = sphere(150);
const FINE = sphere(420), NODES = sphere(56);
const LINKS = NODES.flatMap((a, i) => NODES.slice(i + 1).flatMap((b, j) =>
  Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.62 && seeded(i * 57 + j) > 0.35 ? [[a, b]] : []));

export interface Body { x: number; y: number; rad: number; c: RGB; skin: Skin; ring?: boolean; tilt: number; spin: number; /** Unit vector to the light. */ light: [number, number] }

export function drawPlanet({ ctx, pal, t }: View, { x, y, rad, c, skin, ring, tilt, spin, light: [lx, ly] }: Body) {
  const big = rad > 60;
  const rings = (from: number, to: number) => {
    if (!ring) return;
    ctx.lineCap = "butt";
    for (const [k, w, o] of [[1.75, 0.2, 0.75], [2.12, 0.09, 0.4]]) {
      ctx.beginPath(); ctx.ellipse(x, y, rad * k, rad * k * 0.32, tilt - 0.12, from, to);
      ctx.strokeStyle = css(mix(c, pal.ink, 0.4), o); ctx.lineWidth = Math.max(rad * w, 1); ctx.stroke();
    }
    ctx.lineCap = "round";
  };
  rings(Math.PI, TAU);

  const g = ctx.createRadialGradient(x + lx * rad * 0.62, y + ly * rad * 0.62, rad * 0.05, x + lx * rad * 0.3, y + ly * rad * 0.3, rad * 1.45);
  g.addColorStop(0, css(mix(c, WHITE, big ? 0.4 : 0.55))); g.addColorStop(0.35, css(c)); g.addColorStop(1, css(mix(c, pal.shade, pal.dark ? 0.86 : 0.6)));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.fill();

  ctx.save(); ctx.beginPath(); ctx.arc(x, y, rad, 0, TAU); ctx.clip();
  // From a point on the unit sphere to the screen, turning on a tilted axis.
  const ct = Math.cos(tilt), st = Math.sin(tilt), cs = Math.cos(spin), ss = Math.sin(spin);
  const at = ([a, b, d]: V3): V3 => {
    const X = a * cs + d * ss, z = d * cs - a * ss, Y = b * 0.94 + z * 0.34;
    return [x + (X * ct - Y * st) * rad, y + (X * st + Y * ct) * rad, z * 0.94 - b * 0.34];
  };
  const line = (pts: V3[], alpha: number, w: number) => {
    for (let i = 1; i < pts.length; i++) {
      const a = at(pts[i - 1]), b = at(pts[i]); if (a[2] < 0 || b[2] < 0) continue;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = css(WHITE, alpha * Math.min(1, b[2] * 2)); ctx.lineWidth = w; ctx.stroke();
    }
  };
  const dot = (p: V3, r: number, alpha: number) => {
    const [px, py, z] = at(p); if (z < 0.02) return;
    ctx.fillStyle = css(WHITE, alpha * z); ctx.beginPath(); ctx.arc(px, py, r * (0.5 + z * 0.5), 0, TAU); ctx.fill();
  };
  const lat = (v: number, wave = 0, n = big ? 72 : 24): V3[] => Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * TAU, h = v + wave * Math.sin(a * 6 + t * 1.4 + v * 9) * Math.sin(a * 2 + v * 5), r = Math.sqrt(Math.max(0, 1 - h * h));
    return [Math.cos(a) * r, h, Math.sin(a) * r];
  });

  if (skin === "bands") for (let i = -4; i <= 4; i++) {
    const v = i * 0.21, r = Math.sqrt(1 - v * v);
    ctx.beginPath(); ctx.ellipse(x - v * rad * st, y + v * rad * ct, rad * r, rad * r * 0.34, tilt, 0, Math.PI);
    ctx.strokeStyle = i % 2 ? css(pal.shade, 0.2) : css(WHITE, 0.16); ctx.lineWidth = rad * (0.07 + 0.05 * seeded(i + 9)); ctx.stroke();
  }
  if (big && skin === "bands") FINE.forEach((p, i) => i % 3 === 0 && dot(p, 1.5, 0.5));
  if (big && skin === "dots") FINE.forEach(p => dot(p, 2.1, 0.7));
  if (skin === "grid") {
    for (const v of big ? [-0.8, -0.5, -0.17, 0.17, 0.5, 0.8] : [-0.4, 0.4]) line(lat(v), 0.4, big ? 1.2 : 0.7);
    const n = big ? 14 : 6;
    for (let m = 0; m < n; m++) line(Array.from({ length: 25 }, (_, i): V3 => {
      const b = -Math.PI / 2 + (i / 24) * Math.PI, a = (m / n) * TAU; return [Math.cos(b) * Math.cos(a), Math.sin(b), Math.cos(b) * Math.sin(a)];
    }), 0.4, big ? 1.2 : 0.7);
  }
  if (skin === "waves") for (const v of big ? [-0.75, -0.55, -0.35, -0.15, 0.05, 0.25, 0.45, 0.65] : [-0.35, 0.2]) line(lat(v, big ? 0.09 : 0.12), 0.6, big ? 1.8 : 0.8);
  if (big && skin === "net") {
    LINKS.forEach(l => line(l, 0.35, 1));
    NODES.forEach((p, i) => dot(p, 3.4 + 1.6 * Math.sin(t * 2 + i * 1.7), 0.9));
  }
  if (big) { // night side
    const n = ctx.createRadialGradient(x + lx * rad * 0.5, y + ly * rad * 0.5, rad * 0.5, x + lx * rad * 0.35, y + ly * rad * 0.35, rad * 1.4);
    n.addColorStop(0, css(pal.shade, 0)); n.addColorStop(1, css(pal.shade, pal.dark ? 0.8 : 0.4)); ctx.fillStyle = n; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  ctx.restore();
  rings(0, Math.PI);
}

const STARS = Array.from({ length: 260 }, (_, i) => [seeded(i + 1), seeded(i + 400), seeded(i + 900)]);
export function drawStars({ ctx, W, H, t, mx, pal, clear }: View, share = 1) {
  for (const [sx, sy, b] of STARS.slice(0, STARS.length * share)) {
    const x = ((sx + mx * 0.012 * b + 1) % 1) * W, y = sy * H;
    // A star between two words reads as punctuation, so none sit behind the text.
    if (clear(x, y) < 0.4) continue;
    ctx.fillStyle = css(pal.ink, 0.15 + 0.5 * b * (0.6 + 0.4 * Math.sin(t * (0.5 + b) + b * 50)));
    ctx.beginPath(); ctx.arc(x, y, 0.4 + b * b * 1.2, 0, TAU); ctx.fill();
  }
}
