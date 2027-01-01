// A ship's wheel over the sea: "Kubernetes" is Greek for helmsman. It steers a little to
// each side and the lights on the water follow.
import type { Figure } from "../topic";
import { css, mix, prism, seeded, TAU, type RGB } from "../scene";
import { WHITE, ball, comet, fill, glow, sample, stroke, type P3, type V3 } from "../flow";
import { sea } from "../sea";

const SPOKES = 8, RIM = 2.75, HUB = 0.72;
const draw: Figure = v => {
  const { t, pal } = v, S = sea(v), k = S.size, spin = 0.75 * Math.sin(t * 0.32) + 0.2 * Math.sin(t * 0.83), yaw = 0.5 + 0.12 * Math.sin(t * 0.4);
  const cy = (S.wide ? 3.7 : 3.75) * k + S.height(S.x, 0) * 0.6, P = ([a, b, c]: V3): P3 => S.at([S.x + (a * Math.cos(yaw) + c * Math.sin(yaw)) * k, cy + b * k, (a * Math.sin(yaw) - c * Math.cos(yaw)) * k]);
  const polar = (r: number, w: number, z = 0): V3 => [Math.cos(w) * r, Math.sin(w) * r, z], tone = (w: number): RGB => mix(prism(pal, 0.5 - 0.5 * Math.cos(w)), WHITE, pal.dark ? 0.12 : 0);
  S.rows(200, 0);
  glow(v, P([0, 0, 0]), S.unit * 6.2 * k, pal.violet, pal.dark ? 0.42 : 0.24);

  // A rim with thickness: lines around it, in front of a dark band.
  const hoop = (R: number, tube: number, n: number, w = 1.3) => {
    const ring = (r: number) => sample(80, q => P(polar(r, q * TAU)));
    const c = v.ctx; c.beginPath(); for (const r of [R + tube, R - tube]) { ring(r).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); } c.fillStyle = css(mix(pal.violet, pal.paper, pal.dark ? 0.84 : 0.86), 0.95); c.fill("evenodd");
    for (let j = 0; j < n; j++) { const b = (j / (n - 1)) * Math.PI, pts = sample(96, q => P(polar(R + Math.cos(b) * tube, q * TAU, Math.sin(b) * tube))), edge = j === 0 || j === n - 1; for (let i = 0; i < 96; i += 3) stroke(v, pts.slice(i, i + 4), css(tone((i / 96) * TAU - spin), edge ? 1 : 0.65), edge ? 2.2 : w); }
  };
  // Spokes swell like turned wood and end in a handle beyond the rim.
  const width = (r: number) => (r < RIM ? 0.1 + 0.12 * Math.sin(((r - HUB) / (RIM - HUB)) * Math.PI) ** 2 : 0.09 + 0.17 * Math.sin(Math.min((r - RIM) / 1.35, 1) * Math.PI) ** 0.8);
  for (let i = 0; i < SPOKES; i++) {
    const w = spin + (i / SPOKES) * TAU, side = (e: number) => sample(34, q => { const r = HUB + q * (RIM + 1.35 - HUB), o = width(r) * e; return P([Math.cos(w) * r - Math.sin(w) * o, Math.sin(w) * r + Math.cos(w) * o, 0.1 * (1 - e * e)]); });
    fill(v, [...side(-1), ...side(1).reverse()], css(mix(tone(w - spin), pal.paper, pal.dark ? 0.8 : 0.85), 0.97));
    for (const e of [-1, -0.45, 0.1, 0.6, 1]) stroke(v, side(e), css(tone(w - spin), Math.abs(e) === 1 ? 1 : 0.6), Math.abs(e) === 1 ? 1.8 : 1.1);
  }
  hoop(RIM, 0.3, 9); hoop(RIM * 0.56, 0.1, 4);
  fill(v, sample(48, q => P(polar(HUB, q * TAU))), css(mix(pal.pink, pal.paper, 0.7), 1));
  for (let j = 0; j < 6; j++) stroke(v, sample(48, q => P(polar(HUB * (1 - j / 6), q * TAU, 0.08 * j))), css(mix(pal.pink, WHITE, pal.dark ? 0.15 + j * 0.1 : 0)), j ? 1.2 : 2.2, true);
  ball(v, P([0, 0, 0.5]), S.unit * 0.16 * k, pal.pink);
  S.rows(0, -200);
  // Lights that the wheel steers
  for (let i = 0; i < 9; i++) {
    const s = (t * 0.07 + i / 9) % 1, z0 = -2 - seeded(i) * 5, lane = (q: number): P3 => { const x = S.x + (S.wide ? 9 : 5) - q * (S.wide ? 22 : 11), z = z0 + Math.sin(q * 5 + spin * 2) * 1.2; return S.at([x, S.height(x, z) + 0.18, z]); };
    comet(v, lane, s, 0.1, S.unit * 0.085, i % 3 ? pal.teal : pal.pink, Math.sin(s * Math.PI));
  }
  S.quiet();
};
export default draw;
