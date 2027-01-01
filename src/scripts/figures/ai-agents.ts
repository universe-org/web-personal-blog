// An agent thinks and calls out to the things around it. The dome is its limit: some calls
// get through and others bend back.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, comet, fill, glow, sample, stroke, type V3 } from "../flow";

const DOME = 3.15, FAR = 4.75, T = 2.6;
const SITES = [0.35, 1.25, 2.2, 3.35, 4.3, 5.35].map((a, i) => ({ a, ok: i % 3 !== 1, h: 0.3 + seeded(i + 4) * 1.1 }));

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, P = camera(x, y + u * 0.55, u, mx * 0.4, 0.36), FLOOR = -1.5;
  const n = Math.floor(t / T), k = (t / T) % 1, aim = SITES[Math.floor(seeded(n + 5) * SITES.length)], spot = (s: (typeof SITES)[number]): V3 => [Math.cos(s.a) * FAR, FLOOR + 0.55 + s.h + 0.12 * Math.sin(t * 1.3 + s.a * 3), Math.sin(s.a) * FAR * 0.94];
  const hit = !aim.ok && k > 0.42 ? clamp(1 - (k - 0.42) / 0.4, 0, 1) : 0, arrive = aim.ok && k > 0.68 ? clamp(1 - (k - 0.68) / 0.32, 0, 1) : 0;
  const circle = (r: number, h: number, from = 0, to = 1) => sample(64, q => { const a = (from + (to - from) * q) * TAU; return P([Math.cos(a) * r, h, Math.sin(a) * r]); });
  for (let i = 0; i < 6; i++) stroke(v, circle(FAR + 0.55 - i * 0.16, FLOOR), css(mix(c, pal.violet, i / 6), 0.42 - i * 0.06), 1.1);
  fill(v, circle(DOME, FLOOR), css(c, 0.1));

  const site = (s: (typeof SITES)[number]) => {
    const at = spot(s), p = P(at), on = s === aim ? arrive : 0, col: RGB = s.ok ? pal.teal : mix(pal.ink, pal.paper, 0.45), r = 0.44 * (1 + on * 0.25);
    stroke(v, sample(12, q => P([at[0], FLOOR + (at[1] - FLOOR) * q, at[2]])), css(col, 0.3), 1);
    stroke(v, sample(24, q => P([at[0] + Math.cos(q * TAU) * 0.5, FLOOR, at[2] + Math.sin(q * TAU) * 0.5])), css(col, 0.4), 1);
    glow(v, p, u * (1 + on * 1.4), col, 0.3 + on * 0.5); ball(v, p, u * r, col);
  };
  // The limit, a dome of lines. They light up around a call that was stopped.
  const limit = (front: boolean) => {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU + t * 0.05; if (Math.sin(a) > 0 !== front) continue;
      const near = hit * clamp(1 - Math.abs(Math.atan2(Math.sin(a - aim.a), Math.cos(a - aim.a))) * 1.6, 0, 1);
      stroke(v, sample(22, q => { const e = q * Math.PI * 0.5, b = 1 + near * 0.05 * Math.sin(e * 9 - t * 14); return P([Math.cos(a) * Math.cos(e) * DOME * b, FLOOR + Math.sin(e) * DOME * 1.42 * b, Math.sin(a) * Math.cos(e) * DOME * b]); }), css(mix(c, pal.pink, near), (front ? 0.3 : 0.2) + near * 0.7), 1 + near * 1.2);
    }
    stroke(v, circle(DOME, FLOOR, front ? 0 : 0.5, front ? 0.5 : 1), css(mix(c, WHITE, pal.dark ? 0.25 : 0), 0.85), 1.9);
  };
  const end = spot(aim), core: V3 = [0, 0.35, 0], START = 0.36; // calls leave from its surface
  const out = (q: number): V3 => [end[0] * q, core[1] + (end[1] - core[1]) * q + 1.5 * Math.sin(q * Math.PI), end[2] * q];
  const wall = out(0.6), back = (q: number): V3 => { const w = q * 1.15, s = Math.sin(aim.a), l = Math.cos(aim.a); return [wall[0] - l * w * 0.5 - s * w, wall[1] + 0.9 * q - 2.6 * q * q, wall[2] - s * w * 0.5 + l * w]; };
  const call = () => {
    if (aim.ok) { if (k < 0.7) comet(v, q => P(out(START + (1 - START) * q)), clamp(k / 0.68, 0, 1), 0.5, u * 0.15, pal.teal); return; }
    if (k < 0.42) comet(v, q => P(out(START + (0.6 - START) * q)), k / 0.42, 0.6, u * 0.15, pal.pink);
    else if (k < 0.82) { glow(v, P(wall), u * 1.6, pal.pink, hit * 0.7); comet(v, q => P(back(q)), (k - 0.42) / 0.4, 0.5, u * 0.13, pal.pink, hit); }
  };
  const behind = Math.sin(aim.a) < 0;
  SITES.filter(s => Math.sin(s.a) < 0).forEach(site); limit(false); if (behind) call();

  // The agent: a ball of moving lines, with eyes that follow the call.
  const [ox, oy] = P([core[0], core[1] + 0.08 * Math.sin(t * 1.6), core[2]]), r = u * 1.72;
  const wobble = (a: number, q: number) => 1 + 0.022 * Math.sin(a * 3 + t * 1.6 + q * 5) + 0.012 * Math.sin(a * 5 - t * 2.1 + q * 3);
  const shape = (q: number): Point[] => sample(72, w => { const a = w * TAU, s = r * q * wobble(a, q); return [ox + Math.cos(a) * s, oy + Math.sin(a) * s]; });
  glow(v, [ox, oy], r * 2.1, c, 0.5);
  const g = ctx.createRadialGradient(ox - r * 0.3, oy - r * 0.4, 0, ox, oy, r * 1.08); g.addColorStop(0, css(mix(c, pal.paper, pal.dark ? 0.35 : 0.55))); g.addColorStop(1, css(mix(pal.violet, pal.paper, pal.dark ? 0.72 : 0.62))); fill(v, shape(1), g);
  for (let i = 0; i < 13; i++) { // each line circles the ball on its own tilt
    const tilt = (i / 13) * Math.PI + t * 0.16;
    for (const half of [0, 1]) stroke(v, sample(36, w => { const a = (w + half) * Math.PI, s = r * 0.985 * wobble(a + tilt, 1), X = Math.cos(a) * s, Z = Math.sin(a) * s * 0.34; return [ox + X * Math.cos(tilt) - Z * Math.sin(tilt), oy + X * Math.sin(tilt) + Z * Math.cos(tilt)] as Point; }), css(mix(prism(pal, i / 13), WHITE, pal.dark ? 0.2 : 0), half ? 0.28 : 0.6), 1.2);
  }
  stroke(v, shape(1), css(mix(c, WHITE, pal.dark ? 0.4 : 0)), 2.2, true);
  const look = [Math.cos(aim.a) * 0.3, -0.06 + Math.sin(aim.a) * 0.12], blink = t % 3.9 < 0.14 ? 0.15 : 1, eye = css(hit > 0.25 ? pal.pink : pal.dark ? WHITE : pal.shade);
  const face: Point = [ox + look[0] * r, oy + look[1] * r]; glow(v, face, r * 0.95, pal.paper, 0.9);
  for (const e of [-1, 1]) { ctx.fillStyle = eye; ctx.beginPath(); ctx.ellipse(face[0] + e * r * 0.27, face[1], r * 0.105, r * 0.23 * blink, 0, 0, TAU); ctx.fill(); }

  limit(true); if (!behind) call(); SITES.filter(s => Math.sin(s.a) >= 0).sort((a, b) => Math.sin(a.a) - Math.sin(b.a)).forEach(site);
};
export default draw;
