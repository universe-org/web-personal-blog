// The Trojan horse. It looks like a gift until the scanner goes over it and shows, in pink,
// what it carries inside.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, fill, glow, sample, stroke, type P3 } from "../flow";

const T = 8, R = 3.35, DECK = -2.75;
const ease = (k: number) => { const q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
// Parts of the horse, seen from the side: outline, and how deep each one goes, from back to front
type Part = { o: Point[]; z: [number, number]; tone: number; planks?: number };
const LEG_F: Point[] = [[-1.5, 1.95], [-0.7, 1.75], [-0.84, 0.95], [-0.8, 0], [-1.3, 0], [-1.28, 0.95]], LEG_B: Point[] = [[1.05, 1.9], [2.1, 2.1], [1.72, 1.02], [1.98, 0], [1.46, 0], [1.26, 0.98]];
const PARTS: Part[] = [
  { o: LEG_F, z: [-0.95, -0.5], tone: 0.34 }, { o: LEG_B, z: [-0.95, -0.5], tone: 0.34 },
  { o: [[1.95, 3.05], [2.55, 2.85], [2.95, 2.1], [2.8, 1.1], [2.5, 1.0], [2.5, 1.95], [2.25, 2.4], [1.9, 2.5]], z: [-0.18, 0.18], tone: 0.7 },
  { o: [[-1.5, 3.02], [-0.6, 2.86], [0.6, 2.86], [1.7, 3.12], [2.18, 2.7], [2.12, 1.9], [1.5, 1.5], [-0.9, 1.45], [-1.72, 1.85], [-1.9, 2.5]], z: [-0.95, 0.95], tone: 0.12, planks: 6 },
  { o: [[-1.02, 5.0], [-0.72, 4.72], [-0.82, 4.42], [-0.42, 4.2], [-0.54, 3.88], [-0.14, 3.66], [-0.26, 3.34], [0.12, 3.1], [-0.1, 2.75], [-0.8, 2.9], [-1.5, 4.6]], z: [-0.2, 0.2], tone: 0.7 },
  { o: [[-1.85, 2.3], [-0.45, 2.75], [-1.02, 4.5], [-1.5, 4.95], [-2.15, 4.3]], z: [-0.52, 0.52], tone: 0.2, planks: 4 },
  { o: [[-1.5, 4.95], [-1.28, 5.5], [-1.02, 4.85]], z: [-0.42, -0.16], tone: 0.35 },
  { o: [[-1.1, 4.95], [-1.9, 5.02], [-2.6, 4.45], [-3.25, 3.98], [-3.3, 3.55], [-2.85, 3.36], [-2.1, 3.85], [-1.3, 4.05], [-1.0, 4.5]], z: [-0.46, 0.46], tone: 0.05 },
  { o: [[-1.55, 4.95], [-1.33, 5.52], [-1.05, 4.85]], z: [0.16, 0.42], tone: 0.15 },
  { o: LEG_F, z: [0.5, 0.97], tone: 0.1 }, { o: LEG_B, z: [0.5, 0.97], tone: 0.1 },
];
const BUGS: [number, number, number, number][] = [[-0.85, 2.25, 0.42, 0], [0.4, 2.2, 0.5, 1], [1.45, 2.35, 0.36, 2], [-1.35, 3.6, 0.3, 1], [-2.25, 4.25, 0.26, 0]];

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, k = (t / T) % 1, cam = camera(x + u * 0.1, y - u * 0.15, u, 0.42 + 0.05 * Math.sin(t * 0.4) + mx * 0.35, 0.13, 22), at = (a: number, b: number, z: number) => cam([a * 0.98, b + DECK, z]);
  const go = ease(k / 0.44) - ease((k - 0.56) / 0.44), gx = -4 + go * 7.9, alarm = clamp(Math.min((gx + 3) / 1.2, 1), 0, 1), steel: RGB = pal.dark ? [198, 200, 220] : [214, 215, 232], deep: RGB = pal.dark ? [44, 40, 70] : [74, 70, 110], led = mix(pal.teal, pal.pink, alarm);
  const wood = (tone: number): RGB => mix(mix(pal.pink, pal.violet, 0.25 + tone * 0.75), WHITE, 0.12);

  // Ground with rails
  const disc = (r: number, h: number) => sample(64, q => cam([Math.cos(q * TAU) * r, h, Math.sin(q * TAU) * r])), G = -4.05; fill(v, disc(5, G - 0.2), css(mix(c, pal.paper, pal.dark ? 0.66 : 0.4))); fill(v, disc(5, G), css(mix(c, pal.paper, pal.dark ? 0.88 : 0.87))); stroke(v, disc(5, G), css(c, 0.7), 1.4, true);
  for (const z of [-2.1, 2.1]) { stroke(v, [cam([-4.35, G, z]), cam([4.35, G, z])], css(mix(steel, deep, 0.45)), u * 0.14); stroke(v, [cam([-4.35, G, z]), cam([4.35, G, z])], css(led, 0.9), u * 0.04); }

  // The scanner: a ring that goes along the horse
  const ring = (r: number, e: number, from: number, to: number) => sample(40, q => { const w = (from + (to - from) * q) * TAU; return cam([gx + e, -0.45 + Math.sin(w) * r, Math.cos(w) * r]); }), hoop = (from: number, to: number) => {
    for (let i = 7; i >= 0; i--) { const e = -0.34 + (i / 7) * 0.68; stroke(v, ring(R, 0.34 - (e + 0.34), from, to), css(mix(mix(steel, deep, 0.65), steel, 1 - i / 7)), u * 0.42); } stroke(v, ring(R, 0.36, from, to), css(mix(steel, WHITE, 0.5)), u * 0.3); stroke(v, ring(R - 0.02, 0.37, from, to), css(led), u * 0.08);
    for (let i = 0; i < 24; i++) { const w = from + ((i + 0.5) / 24) * (to - from), p = (r: number) => cam([gx + 0.38, -0.45 + Math.sin(w * TAU) * r, Math.cos(w * TAU) * r]); stroke(v, [p(R + 0.1), p(R + 0.17)], css(deep), 1.6); }
  };
  glow(v, cam([0, -0.3, 0]), u * 5.6, mix(c, pal.pink, alarm * 0.6), pal.dark ? 0.3 : 0.18); hoop(0.25, 0.75);

  // A part with its thickness. xray draws it as glass.
  const part = ({ o, z: [z0, z1], tone, planks }: Part, xray: boolean) => {
    const base = wood(tone), face = o.map(p => at(p[0], p[1], z1)); if (xray) { fill(v, face, css(mix(deep, pal.teal, 0.12), 0.94)); stroke(v, o.map(p => at(p[0], p[1], z0)), css(pal.teal, 0.35), 1, true); o.forEach(p => stroke(v, [at(p[0], p[1], z0), at(p[0], p[1], z1)], css(pal.teal, 0.3), 1)); return stroke(v, face, css(mix(pal.teal, WHITE, 0.3)), 2, true); }
    const n = Math.ceil((z1 - z0) * 18); for (let i = 0; i <= n; i++) { const pts = o.map(p => at(p[0], p[1], z0 + ((z1 - z0) * i) / n)); fill(v, pts, css(mix(base, pal.shade, (pal.dark ? 0.58 : 0.4) - 0.12 * (i / n)))); }
    const box = face.reduce((m, p) => [Math.min(m[0], p[0]), Math.min(m[1], p[1]), Math.max(m[2], p[0]), Math.max(m[3], p[1])], [9e9, 9e9, -9e9, -9e9]), g = ctx.createLinearGradient(box[0], box[1], box[2], box[3]); g.addColorStop(0, css(mix(base, WHITE, 0.42))); g.addColorStop(0.45, css(base)); g.addColorStop(1, css(mix(base, pal.shade, 0.38))); fill(v, face, g);
    if (planks) { ctx.save(); ctx.beginPath(); face.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.clip(); const ys = o.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys); for (let i = 1; i < planks; i++) { const b = lo + ((hi - lo) * i) / planks; stroke(v, [at(-4, b, z1), at(4, b, z1)], css(pal.shade, 0.32), 1.5); for (let j = -3; j < 3; j++) { const a = j + seeded(i * 7 + j + planks) * 0.8; stroke(v, [at(a, b, z1), at(a, b + (hi - lo) / planks, z1)], css(pal.shade, 0.25), 1.2); ball(v, at(a + 0.12, b + 0.1, z1), u * 0.028, steel); } } ctx.restore(); }
    stroke(v, face, css(mix(base, WHITE, 0.55), 0.95), 1.5, true);
  };
  // Cart and wheels
  const cart = (z: number) => { for (const a of [-2.1, 2.1]) { const w = (r: number, d: number) => sample(36, q => at(a + Math.cos(q * TAU) * r, -0.72 + Math.sin(q * TAU) * r, z + d)); for (let i = 0; i <= 5; i++) fill(v, w(0.62, -0.28 + i * 0.056), css(mix(deep, pal.violet, 0.25))); fill(v, w(0.62, 0), css(mix(deep, steel, 0.25))); stroke(v, w(0.56, 0), css(steel), u * 0.1, true); for (let i = 0; i < 6; i++) { const q = (i / 6) * TAU - t * 0.25; stroke(v, [at(a, -0.72, z), at(a + Math.cos(q) * 0.52, -0.72 + Math.sin(q) * 0.52, z)], css(steel, 0.9), u * 0.06); } ball(v, at(a, -0.72, z + 0.03), u * 0.15, c); } };
  const deck: Part = { o: [[-2.95, 0], [2.95, 0], [2.95, -0.42], [-2.95, -0.42]], z: [-1.35, 1.35], tone: 0.85 };
  cart(-1.3); part(deck, false); fill(v, [at(-2.95, 0, -1.35), at(2.95, 0, -1.35), at(2.95, 0, 1.35), at(-2.95, 0, 1.35)], css(mix(wood(0.85), pal.paper, 0.25))); cart(1.5);
  PARTS.forEach(p => part(p, false)); const eye = at(-2.05, 4.42, 0.47); ball(v, eye, u * 0.12, pal.dark ? [16, 14, 28] : deep); ball(v, [eye[0] - u * 0.03, eye[1] - u * 0.03], u * 0.04, WHITE); stroke(v, [at(-2.55, 3.5, 0.47), at(-2.42, 4.5, 0.47)], css(steel), u * 0.07); stroke(v, [at(-2.47, 4.0, 0.47), at(-1.05, 4.35, 0.47)], css(steel), u * 0.07); ball(v, at(-2.47, 4.0, 0.49), u * 0.09, steel); // bridle

  // What the ring has gone over turns to glass
  const [lx] = cam([gx - 0.95, 0, 1]), [rx] = cam([gx + 0.95, 0, 1]), edge = (X: number) => stroke(v, [[X, cam([gx, 2.7, 1])[1]], [X, cam([gx, -2.9, 1])[1]]], css(led, 0.85), 1.6);
  if (go > 0.01) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, (lx + rx) / 2, v.H); ctx.clip(); PARTS.forEach(p => part(p, true));
    BUGS.forEach(([a, b, s, kind], i) => { const p = at(a, b, 0.2), r = s * u, w = t * (i % 2 ? 1.1 : -0.9) + i; glow(v, p, r * 2.6, pal.pink, 0.75); for (let j = 0; j < (kind === 1 ? 8 : 6); j++) { const q = w + (j / (kind === 1 ? 8 : 6)) * TAU, e: Point = [p[0] + Math.cos(q) * r * 1.05, p[1] + Math.sin(q) * r * 1.05]; stroke(v, [p, e], css(pal.pink), r * 0.13); if (kind === 1) ball(v, e, r * 0.16, pal.pink); else if (kind === 0) fill(v, [[e[0] - r * 0.13, e[1] - r * 0.13], [e[0] + r * 0.13, e[1] - r * 0.13], [e[0] + r * 0.13, e[1] + r * 0.13], [e[0] - r * 0.13, e[1] + r * 0.13]], css(pal.pink)); }
      if (kind === 2) fill(v, sample(6, (_, j) => [p[0] + Math.cos(w + (j / 6) * TAU) * r * 0.68, p[1] + Math.sin(w + (j / 6) * TAU) * r * 0.68] as Point), css(mix(pal.pink, WHITE, 0.15))); else ball(v, p, r * 0.66, pal.pink); for (const e of [-1, 1]) { ctx.fillStyle = css(WHITE); ctx.beginPath(); ctx.ellipse(p[0] + e * r * 0.22, p[1] - r * 0.04, r * 0.11, r * 0.17, 0, 0, TAU); ctx.fill(); } });
    const shine = ctx.createLinearGradient(lx, 0, rx, 0); shine.addColorStop(0, css(led, 0.22)); shine.addColorStop(0.5, css(led, 0.03)); shine.addColorStop(1, css(led, 0.22)); ctx.fillStyle = shine; ctx.fillRect(lx, cam([gx, 2.7, 1])[1], rx - lx, cam([gx, -2.9, 1])[1] - cam([gx, 2.7, 1])[1]); ctx.restore(); edge(lx); edge(rx);
  }
  hoop(-0.25, 0.25);

  // The warning
  if (alarm > 0.05) { const top: P3 = cam([gx, R + 0.35, 0]), q = u * 0.5 * alarm, tri = sample(3, (_, i) => [top[0] + Math.cos(-TAU / 4 + (i * TAU) / 3) * q, top[1] + Math.sin(-TAU / 4 + (i * TAU) / 3) * q] as Point), beat = (t * 0.9) % 1; glow(v, top, q * 2.8, pal.pink, 0.6); ctx.beginPath(); ctx.arc(top[0], top[1], q * (1.1 + beat), 0, TAU); ctx.strokeStyle = css(pal.pink, 0.7 * (1 - beat) * alarm); ctx.lineWidth = 2; ctx.stroke(); fill(v, tri, css(pal.pink)); stroke(v, tri, css(pal.pink), q * 0.36, true); stroke(v, [[top[0], top[1] - q * 0.42], [top[0], top[1] + q * 0.12]], css(WHITE), q * 0.2); ball(v, [top[0], top[1] + q * 0.4], q * 0.12, WHITE); }
};
export default draw;
