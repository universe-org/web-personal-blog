// A board fed by three systems. From afar everything looks calm; the lens goes over it and
// shows, in pink, what is out of the ordinary in the traces, the metrics, and the logs.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, comet, fill, glow, sample, solid, stroke } from "../flow";

const W = 4.75, H = 3.05, LENS = 1.75, ZOOM = 1.6, STAY = 3.6;
// Where the lens stops: the slow span, the spike, the full segment, the logs
const STOPS: Point[] = [[-1.45, -1.75], [-0.55, 1.1], [3.05, 1.0], [2.35, -1.75]], SPIKE = -0.55;
const SPANS = [[0, 1, 0], [0.05, 0.42, 1], [0.12, 0.2, 2], [0.5, 0.44, 1], [0.56, 0.24, 2]], SLOW = 3;
const ease = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
type Place = (a: number, b: number, z?: number) => Point;

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, cam = camera(x, y, u, -0.3 + 0.06 * Math.sin(t * 0.4) + mx * 0.4, 0.1, 22), UP = 1.15 + 0.08 * Math.sin(t * 0.9);
  const far: Place = (a, b, z = 0) => { const p = cam([a, b + UP, z]); return [p[0], p[1]]; };
  const soft = (k: number) => mix(c, pal.paper, k), card = pal.dark ? 0.84 : 0.97, grey = mix(pal.ink, pal.paper, 0.35);
  const round = (P: Place, a: number, b: number, w: number, h: number, r: number, z = 0) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([i, j], q) => sample(6, k => { const e = ((q + k) * TAU) / 4; return P(a + w / 2 + i * (w / 2 - r) + Math.cos(e) * r, b + h / 2 + j * (h / 2 - r) + Math.sin(e) * r, z); }));
  const box = (P: Place, a: number, b: number, w: number, h: number, r: number, paint: string, edge?: string) => { const pts = round(P, a, b, w, h, r); fill(v, pts, paint); if (edge) stroke(v, pts, edge, 1.1, true); };

  // What is on the board. Inside the lens (near) it is drawn larger and with the real detail.
  const board = (P: Place, near: boolean) => {
    const w = near ? 1.5 : 1, pink = css(pal.pink);
    [0, 1, 2].forEach(i => { const p = P(-4.3 + i * 0.32, 2.66); ctx.fillStyle = css([pal.pink, pal.violet, pal.teal][i]); ctx.beginPath(); ctx.arc(p[0], p[1], u * 0.1 * w, 0, TAU); ctx.fill(); });
    box(P, -3.1, 2.5, 3.6, 0.32, 0.16, css(soft(pal.dark ? 0.72 : 0.84))); box(P, 3.35, 2.5, 0.95, 0.32, 0.16, css(mix(c, pal.violet, 0.4), 0.8));
    for (const [a, b, cw, ch] of [[-4.45, -0.2, 5.85, 2.45], [1.65, -0.2, 2.8, 2.45], [-4.45, -2.8, 4.9, 2.35], [0.7, -2.8, 3.75, 2.35]]) box(P, a, b, cw, ch, 0.22, css(soft(card)), css(c, 0.32));

    // Metrics
    for (let i = 1; i < 5; i++) stroke(v, [P(-4.2, -0.05 + i * 0.44), P(1.15, -0.05 + i * 0.44)], css(pal.ink, 0.1), 1);
    for (let i = 0; i < 18; i++) { const h = 0.14 + 0.3 * (0.5 + 0.5 * Math.sin(i * 1.3 + t * 0.8)); fill(v, round(P, -4.15 + i * 0.295, 0, 0.17, h, 0.05), css(mix(pal.violet, c, i / 18), 0.5)); }
    const raw = (a: number) => 0.05 * Math.sin(a * 13 + t * 3) + 0.03 * Math.sin(a * 29 - t * 4), peak = (a: number) => Math.exp(-(((a - SPIKE) * 4.2) ** 2)), at = (a: number) => 0.95 + 0.17 * Math.sin(a * 1.5 + t * 0.7) + 0.07 * Math.sin(a * 3.1 - t * 0.5) + (near ? raw(a) + peak(a) * 0.85 : 0);
    const pts = sample(near ? 150 : 60, k => -4.2 + k * 5.35), curve = pts.map(a => P(a, at(a)));
    fill(v, [P(-4.2, 0), ...curve, P(1.15, 0)], css(c, 0.16));
    if (!near) stroke(v, curve, css(mix(c, WHITE, pal.dark ? 0.2 : 0)), 2.4); else for (let i = 0; i < 150; i += 2) stroke(v, curve.slice(i, i + 3), css(mix(mix(c, WHITE, pal.dark ? 0.3 : 0), pal.pink, clamp(peak(pts[i]) * 2, 0, 1))), 2.8);
    for (let a = -4.2; a < 1.1; a += 0.32) stroke(v, [P(a, 1.72), P(a + 0.16, 1.72)], css(pal.pink, 0.6), 1.3); // the alert threshold
    if (near) { const p = P(SPIKE, at(SPIKE)); glow(v, p, u * 0.8, pal.pink, 0.8); ball(v, p, u * 0.14, pal.pink); }

    // A gauge in segments
    const g: Point = [3.05, 1.02], wedge = (from: number, to: number, r: number, R: number) => [...sample(5, k => P(g[0] + Math.cos(from + (to - from) * k) * R, g[1] + Math.sin(from + (to - from) * k) * R)), ...sample(5, k => P(g[0] + Math.cos(to + (from - to) * k) * r, g[1] + Math.sin(to + (from - to) * k) * r))];
    const level = 0.62 + 0.08 * Math.sin(t * 0.8); for (let i = 0; i < 20; i++) { const a = TAU * 0.62 - (i / 20) * TAU * 0.74, on = i / 20 < level, bad = near && i === 9; fill(v, wedge(a, a - 0.17, bad ? 0.6 : 0.66, bad ? 1.02 : 0.94), bad ? pink : css(on ? prism(pal, 1 - i / 20) : pal.ink, on ? 0.95 : 0.14)); }
    const needle = TAU * 0.62 - level * TAU * 0.74; stroke(v, [P(...g), P(g[0] + Math.cos(needle) * 0.5, g[1] + Math.sin(needle) * 0.5)], css(pal.ink), 2.6 * w); ball(v, P(...g), u * 0.12 * w, grey);

    // Traces
    for (let i = 0; i < 6; i++) stroke(v, [P(-4.15 + i * 0.86, -2.6), P(-4.15 + i * 0.86, -0.68)], css(pal.ink, 0.09), 1);
    const head = (t * 0.24) % 1.3; SPANS.forEach(([from, long, d], i) => {
      const b = -1 - i * 0.38, k = ease((head - from) / long * 1.5 + 0.25), bad = near && i === SLOW, tone = bad ? pal.pink : [mix(c, pal.violet, 0.5), pal.teal, pal.violet][d]; if (k <= 0.05) return;
      box(P, -4.15 + from * 4.3, b, Math.max(long * 4.3 * k, 0.24), 0.24, 0.1, css(tone, bad ? 1 : 0.88)); if (near && !bad) for (let q = 0.3; q < long * 4.3 * k - 0.1; q += 0.3) stroke(v, [P(-4.15 + from * 4.3 + q, b + 0.05), P(-4.15 + from * 4.3 + q, b + 0.19)], css(pal.paper, 0.45), 1.1);
    });
    // Logs
    const s = t * 0.5, n = Math.floor(s); for (let i = 0; i < 7; i++) {
      const id = n + i, b = -2.66 + (6 - i + (s - n)) * 0.3, a = clamp((-0.72 - b) * 7, 0, 1) * clamp((b + 2.72) * 9, 0, 1), bad = near && id % 3 === 0; if (a <= 0) continue;
      if (bad) fill(v, round(P, 0.84, b - 0.12, 3.48, 0.25, 0.08), css(pal.pink, 0.25 * a)); const p = P(1.02, b); ctx.fillStyle = css(bad ? pal.pink : pal.teal, a); ctx.beginPath(); ctx.arc(p[0], p[1], u * 0.065 * w, 0, TAU); ctx.fill();
      stroke(v, [P(1.25, b), P(1.62, b)], css(pal.ink, 0.35 * a), 2.2 * w); stroke(v, [P(1.82, b), P(2.3 + seeded(id) * 1.75, b)], css(bad ? pal.pink : pal.ink, 0.72 * a), 2.2 * w);
    }
  };

  // The systems that send the signals: a box, a cylinder, and a hexagon
  const ground = camera(x, y, u, 0, 0.14, 22), FLOOR = -4.15, disc = (r: number, cx = 0, h = FLOOR) => sample(56, k => ground([cx + Math.cos(k * TAU) * r, h, 1 + Math.sin(k * TAU) * r * 0.55]));
  fill(v, disc(4.9, 0, FLOOR - 0.14), css(soft(pal.dark ? 0.66 : 0.4))); fill(v, disc(4.9), css(soft(pal.dark ? 0.88 : 0.86))); stroke(v, disc(4.9), css(c, 0.65), 1.3, true);
  const SOURCES: [number, number, RGB][] = [[-2.9, 4, pal.violet], [0, 28, c], [2.9, 6, pal.teal]];
  SOURCES.forEach(([a, sides, tone], i) => {
    stroke(v, disc(1.05, a), css(tone, 0.45), 1.1, true); for (let j = 0; j < 3; j++) solid(v, ground, [a, FLOOR + j * 0.36, 1], 0.68, 0.29, sides, 0.45, tone);
    const top = ground([a, FLOOR + 1.1, 1]), into = far(a, -H), way = (k: number): Point => [top[0] + (into[0] - top[0]) * k, top[1] + (into[1] - top[1]) * k]; stroke(v, [way(0), way(1)], css(tone, 0.45), 1.5); for (let j = 0; j < 2; j++) { const k = (t * 0.6 + j / 2 + i * 0.23) % 1; comet(v, way, k, 0.5, u * 0.09, tone, Math.sin(k * Math.PI)); }
  });

  // The board itself, with its thickness
  glow(v, far(0, 0), u * 6, c, pal.dark ? 0.26 : 0.16);
  const frame = (z: number) => round(far, -W, -H, W * 2, H * 2, 0.42, z); for (let i = 5; i >= 1; i--) fill(v, frame(-i * 0.075), css(mix(c, pal.shade, pal.dark ? 0.55 : 0.25)));
  fill(v, frame(0), css(soft(pal.dark ? 0.9 : 0.86))); stroke(v, frame(0), css(mix(c, WHITE, 0.3)), 2, true); board(far, false);

  // The lens
  const step = Math.floor(t / STAY), k = (t / STAY) % 1, A = STOPS[step % 4], B = STOPS[(step + 1) % 4], m = ease((k - 0.72) / 0.28), la = A[0] + (B[0] - A[0]) * m + 0.1 * Math.sin(t * 1.1), lb = A[1] + (B[1] - A[1]) * m + 0.08 * Math.sin(t * 0.9);
  const [X, Y] = far(la, lb), [cx, cy] = [X + u * 0.12, Y - u * 0.06], r = LENS * u, found = ease(k * 6 - 0.4) * (1 - ease((k - 0.66) * 12));
  const close: Place = (a, b, z = 0) => { const p = far(a, b, z); return [cx + (p[0] - X) * ZOOM, cy + (p[1] - Y) * ZOOM]; };
  const shade = ctx.createRadialGradient(cx + u * 0.35, cy + u * 0.5, r * 0.8, cx + u * 0.35, cy + u * 0.5, r * 1.3); shade.addColorStop(0, css(pal.shade, pal.dark ? 0.75 : 0.35)); shade.addColorStop(1, css(pal.shade, 0)); ctx.fillStyle = shade; ctx.beginPath(); ctx.arc(cx + u * 0.35, cy + u * 0.5, r * 1.3, 0, TAU); ctx.fill();
  const steel: RGB = pal.dark ? [206, 208, 226] : [214, 215, 232], deep: RGB = [62, 58, 96], HX = 0.72, HY = 0.694, bar = (from: number, to: number, w: number, base: RGB) => { for (let i = 0; i < 6; i++) { const o = i * w * u * 0.05; stroke(v, [[cx + HX * from * u + o, cy + HY * from * u - o], [cx + HX * to * u + o, cy + HY * to * u - o]], css(mix(mix(base, deep, 0.75), mix(base, WHITE, 0.55), i / 5)), w * u * (1 - i * 0.17)); } };
  bar(LENS + 0.1, LENS + 0.65, 0.26, steel); bar(LENS + 0.85, LENS + 2.05, 0.5, mix(c, pal.violet, 0.35)); for (let i = 0; i < 4; i++) { const q = LENS + 1.05 + i * 0.26; stroke(v, [[cx + HX * q * u + u * 0.17, cy + HY * q * u - u * 0.17], [cx + HX * q * u - u * 0.17, cy + HY * q * u + u * 0.17]], css(pal.shade, 0.4), u * 0.07); } bar(LENS + 0.62, LENS + 0.78, 0.42, steel);
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
  ctx.fillStyle = css(soft(pal.dark ? 0.9 : 0.9)); ctx.fillRect(cx - r, cy - r, r * 2, r * 2); board(close, true);
  const glass = ctx.createRadialGradient(cx, cy, r * 0.62, cx, cy, r); glass.addColorStop(0, css(c, 0)); glass.addColorStop(1, css(mix(c, WHITE, 0.3), 0.38)); ctx.fillStyle = glass; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  fill(v, [[cx - r * 0.75, cy - r], [cx - r * 0.25, cy - r], [cx - r * 0.85, cy + r], [cx - r * 1.35, cy + r]], css(WHITE, 0.1)); ctx.restore();
  const ring = (q: number, w: number, paint: string | CanvasGradient) => { ctx.beginPath(); ctx.arc(cx, cy, r * q, 0, TAU); ctx.strokeStyle = paint; ctx.lineWidth = w; ctx.stroke(); }, metal = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  metal.addColorStop(0, css(mix(steel, WHITE, 0.9))); metal.addColorStop(0.4, css(steel)); metal.addColorStop(0.7, css(mix(steel, deep, 0.7))); metal.addColorStop(1, css(mix(steel, WHITE, 0.2)));
  ring(1.05, u * 0.27, css(mix(deep, pal.shade, 0.3))); ring(1.05, u * 0.21, metal); ring(0.985, u * 0.05, css(mix(c, pal.pink, found)));
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, q = i % 6 ? 1.02 : 0.995; stroke(v, [[cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * q], [cx + Math.cos(a) * r * 1.055, cy + Math.sin(a) * r * 1.055]], css(deep, 0.55), 1.2); }

  // The warning it raises
  if (found > 0.02) {
    const wx = cx + r * 0.86, wy = cy - r * 0.92, q = u * 0.62 * found, pulse = (t * 0.9) % 1, tri = (g: number) => sample(3, (_, i) => [wx + Math.cos(-TAU / 4 + (i * TAU) / 3) * q * g, wy + Math.sin(-TAU / 4 + (i * TAU) / 3) * q * g] as Point);
    glow(v, [wx, wy], q * 2.6, pal.pink, 0.55); ctx.beginPath(); ctx.arc(wx, wy, q * (1.1 + pulse * 0.9), 0, TAU); ctx.strokeStyle = css(pal.pink, 0.7 * (1 - pulse) * found); ctx.lineWidth = 2; ctx.stroke();
    fill(v, tri(1), css(pal.pink)); stroke(v, tri(1), css(pal.pink), q * 0.36, true); stroke(v, [[wx, wy - q * 0.42], [wx, wy + q * 0.12]], css(WHITE), q * 0.2); ctx.fillStyle = css(WHITE); ctx.beginPath(); ctx.arc(wx, wy + q * 0.42, q * 0.12, 0, TAU); ctx.fill();
  }
};
export default draw;
