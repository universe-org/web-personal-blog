// A robot that calls the tools around it: data, servers, sites. The dome is its limit: some
// calls get out and others are stopped.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, comet, fill, glow, sample, solid, stroke, type V3 } from "../flow";

const DOME = 3.5, TALL = 1.5, FAR = 4.75, T = 2.8, FLOOR = -1.7;
const SITES = [0.35, 1.25, 2.2, 3.35, 4.3, 5.35].map((a, i) => ({ a, ok: i % 3 !== 1, kind: i }));
// The dome: rows of points, each turned half a step from the one below, joined in triangles
const SIDES = 12, ROWS = [0, 0.4, 0.8, 1.17], node = (row: number, i: number): V3 => { const a = ((i + row / 2) / SIDES) * TAU, e = ROWS[row]; return [Math.cos(a) * Math.cos(e) * DOME, FLOOR + Math.sin(e) * DOME * TALL, Math.sin(a) * Math.cos(e) * DOME]; }, APEX: V3 = [0, FLOOR + DOME * TALL, 0];
const PANES: V3[][] = ROWS.flatMap((_, r) => Array.from({ length: SIDES }, (_, i) => (r === ROWS.length - 1 ? [[node(r, i), node(r, i + 1), APEX]] : [[node(r, i), node(r, i + 1), node(r + 1, i)], [node(r + 1, i), node(r + 1, i + 1), node(r, i + 1)]])).flat());

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, P = camera(x, y + u * 0.75, u, mx * 0.35, 0.34);
  const n = Math.floor(t / T), k = (t / T) % 1, aim = SITES[Math.floor(seeded(n + 5) * SITES.length)], hit = !aim.ok && k > 0.42 ? clamp(1 - (k - 0.42) / 0.45, 0, 1) : 0, arrive = aim.ok && k > 0.68 ? clamp(1 - (k - 0.68) / 0.32, 0, 1) : 0;
  const circle = (r: number, h: number, from = 0, to = 1) => sample(64, q => { const a = (from + (to - from) * q) * TAU; return P([Math.cos(a) * r, h, Math.sin(a) * r]); });
  // Ground: a disc with marks
  fill(v, circle(FAR + 0.85, FLOOR - 0.16), css(mix(c, pal.paper, pal.dark ? 0.7 : 0.4))); fill(v, circle(FAR + 0.85, FLOOR), css(mix(c, pal.paper, pal.dark ? 0.9 : 0.88))); stroke(v, circle(FAR + 0.85, FLOOR), css(c, 0.6), 1.3, true);
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, r = FAR + (i % 4 ? 0.62 : 0.48); stroke(v, [P([Math.cos(a) * r, FLOOR, Math.sin(a) * r]), P([Math.cos(a) * (FAR + 0.74), FLOOR, Math.sin(a) * (FAR + 0.74)])], css(c, i % 4 ? 0.35 : 0.8), 1.2); }
  fill(v, circle(DOME, FLOOR), css(c, 0.13)); stroke(v, circle(1.5, FLOOR), css(pal.teal, 0.5), 1.4, true); fill(v, circle(1.25, FLOOR), css(pal.teal, 0.12));

  const site = (s: (typeof SITES)[number]) => {
    const X = Math.cos(s.a) * FAR, Z = Math.sin(s.a) * FAR, on = s === aim ? arrive : 0, col: RGB = s.ok ? mix(pal.teal, WHITE, on * 0.35) : mix(pal.ink, pal.paper, pal.dark ? 0.5 : 0.35), put = (r: number, h: number, up: number, sides: number, turn = 0.5, tone = col) => solid(v, P, [X, FLOOR + up, Z], r, h, sides, turn, tone);
    stroke(v, sample(6, q => P([X * (DOME / FAR + (0.88 - DOME / FAR) * q), FLOOR, Z * (DOME / FAR + (0.88 - DOME / FAR) * q)])), css(col, 0.55), 1.4); if (on) glow(v, P([X, FLOOR + 0.6, Z]), u * 1.9, pal.teal, on * 0.6);
    if (s.kind === 0) for (let i = 0; i < 3; i++) put(0.5, 0.3, i * 0.37, 28); // a database
    else if (s.kind === 2) for (let i = 0; i < 3; i++) put(0.62, 0.3, i * 0.37, 4, 0.5); // servers
    else if (s.kind === 3) { put(0.3, 0.2, 0, 28); const p = P([X, FLOOR + 0.78, Z]), r = u * 0.52; ball(v, p, r, col); for (const q of [0.2, 0.62]) { ctx.beginPath(); ctx.ellipse(p[0], p[1], r * q, r, 0, 0, TAU); ctx.strokeStyle = css(pal.shade, 0.4); ctx.lineWidth = 1; ctx.stroke(); } stroke(v, [[p[0] - r, p[1]], [p[0] + r, p[1]]], css(pal.shade, 0.4), 1); } // a site
    else if (s.kind === 5) { put(0.56, 0.5, 0, 6); put(0.34, 0.45, 0.5, 6, 0.5, mix(col, WHITE, 0.3)); } // a service
    else { put(0.56, 0.85, 0, s.kind === 1 ? 4 : 6); const p = P([X, FLOOR + 1.35, Z]), r = u * 0.24; stroke(v, [[p[0] - r, p[1] - r], [p[0] + r, p[1] + r]], css(pal.pink), u * 0.09); stroke(v, [[p[0] + r, p[1] - r], [p[0] - r, p[1] + r]], css(pal.pink), u * 0.09); } // not allowed
  };
  const end: V3 = [Math.cos(aim.a) * FAR, FLOOR + 0.8, Math.sin(aim.a) * FAR], START = 0.3, out = (q: number): V3 => [end[0] * q, 0.1 + (end[1] - 0.1) * q + 1.25 * Math.sin(q * Math.PI), end[2] * q], wall = out(0.63);
  const limit = (front: boolean) => PANES.forEach(tri => {
    const m = [0, 1, 2].map(i => (tri[0][i] + tri[1][i] + tri[2][i]) / 3) as V3; if (m[2] > 0 !== front) return;
    const near = hit * clamp(1.25 - Math.hypot(m[0] - wall[0], m[1] - wall[1], m[2] - wall[2]) / 1.9, 0, 1), pts = tri.map(P);
    fill(v, pts, css(mix(c, pal.pink, near), (front ? 0.035 : 0.07) + near * 0.5)); stroke(v, pts, css(mix(mix(c, WHITE, pal.dark ? 0.25 : 0), pal.pink, near), (front ? 0.3 : 0.24) + near * 0.7), 1 + near, true);
  });
  const behind = Math.sin(aim.a) < 0;
  SITES.filter(s => Math.sin(s.a) < 0).forEach(site); limit(false);

  // --- The robot. s is its own unit; at() is a point on it, with y up.
  const s = u * 0.96, hover = 0.07 * Math.sin(t * 1.7), [ox, oy] = P([0, 0.2, 0]), at = (a: number, b: number): Point => [ox + a * s, oy - (b + hover) * s], look = Math.cos(aim.a) * clamp(k * 5, 0, 1), down = Math.sin(aim.a) * 0.06;
  const steel: RGB = pal.dark ? [206, 208, 226] : [226, 227, 240], deep: RGB = mix([70, 66, 104], pal.shade, pal.dark ? 0.25 : 0), black: RGB = mix([20, 18, 34], c, 0.06), led = hit > 0.25 ? pal.pink : pal.teal;
  const metal = ([x0, y0]: Point, [x1, y1]: Point, base = steel) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, css(mix(base, WHITE, 0.85))); g.addColorStop(0.35, css(base)); g.addColorStop(0.75, css(mix(base, deep, 0.55))); g.addColorStop(1, css(mix(base, deep, 0.85))); return g; };
  const rect = (a: number, b: number, w: number, h: number, r: number, paint: string | CanvasGradient, edge?: string) => { const [X, Y] = at(a - w / 2, b + h / 2); ctx.beginPath(); ctx.roundRect(X, Y, w * s, h * s, r * s); ctx.fillStyle = paint; ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1; ctx.stroke(); } };
  const plateOf = (a: number, b: number, w: number, h: number, r: number, base = steel) => rect(a, b, w, h, r, metal(at(a - w / 2, b + h / 2), at(a + w / 2, b - h / 2), base), css(mix(base, pal.shade, 0.6), 0.7));
  const tube = (p: Point, q: Point, w: number, base: RGB) => { for (let i = 0; i < 6; i++) { const o = -i * w * s * 0.045; stroke(v, [[p[0] + o, p[1] + o], [q[0] + o, q[1] + o]], css(mix(mix(base, deep, 0.75), mix(base, WHITE, 0.6), i / 5)), w * s * (1 - i * 0.16)); } };
  const joint = (p: Point, r: number) => { ball(v, p, r * s, deep); ctx.beginPath(); ctx.arc(p[0], p[1], r * s * 0.5, 0, TAU); ctx.fillStyle = css(mix(steel, deep, 0.25)); ctx.fill(); };

  // It floats on a ring of light
  const foot = at(0, -1.72); glow(v, [foot[0], foot[1] + s * 0.25], s * 1.25, pal.teal, 0.55);
  for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3) % 1; ctx.beginPath(); ctx.ellipse(foot[0], foot[1] + q * s * 0.75, s * (0.34 + q * 0.5), s * (0.1 + q * 0.14), 0, 0, TAU); ctx.strokeStyle = css(pal.teal, 0.7 * (1 - q)); ctx.lineWidth = 2; ctx.stroke(); }

  // Arms: two bones each, bent at the elbow. The one nearest to the target points at it.
  const arm = (e: number) => {
    const S: Point = [e * 1.12, 0.5], up = look * e > 0.05 ? clamp(Math.sin(k * Math.PI) * 1.9, 0, 1) : 0, rest: Point = [e * 1.38, -1.05 + 0.05 * Math.sin(t * 1.7 + e)], aimed: Point = [e * 2.15, 0.62 - Math.sin(aim.a) * 0.35], H: Point = [rest[0] + (aimed[0] - rest[0]) * up, rest[1] + (aimed[1] - rest[1]) * up];
    const L = 0.86, dx = H[0] - S[0], dy = H[1] - S[1], d = Math.min(Math.hypot(dx, dy), L * 1.98), bend = Math.sqrt(L * L - (d * d) / 4), E: Point = [S[0] + dx / 2 + (e * bend * Math.abs(dy)) / d, S[1] + dy / 2 - (bend * Math.abs(dx)) / d];
    const sh = at(...S), el = at(...E), ha = at(...H), w = Math.atan2(ha[1] - el[1], ha[0] - el[0]), tip = (r: number, o: number): Point => [ha[0] + Math.cos(w + o) * r * s, ha[1] + Math.sin(w + o) * r * s];
    tube(sh, el, 0.3, steel); tube(el, tip(-0.1, 0), 0.4, steel); stroke(v, [[el[0] + (ha[0] - el[0]) * 0.35, el[1] + (ha[1] - el[1]) * 0.35], [el[0] + (ha[0] - el[0]) * 0.7, el[1] + (ha[1] - el[1]) * 0.7]], css(led, 0.9), s * 0.06); joint(el, 0.21);
    for (const o of [-0.62, 0, 0.62]) { const a = tip(0.16, o * 1.3), b = tip(0.4, o * (up > 0.5 && o ? 1.2 : 0.55)); stroke(v, [tip(0.02, 0), a, b], css(mix(deep, steel, 0.35)), s * 0.12); } joint(ha, 0.16);
    ball(v, sh, s * 0.33, mix(c, WHITE, 0.08)); ctx.beginPath(); ctx.arc(sh[0], sh[1], s * 0.33, 0, TAU); ctx.strokeStyle = css(mix(c, pal.shade, 0.5), 0.7); ctx.lineWidth = 1; ctx.stroke();
    return tip(0.45, 0);
  };
  const hands = [-1, 1].map(arm);

  // Waist and hips, then the chest: wide shoulders, narrow waist
  for (let i = 0; i < 3; i++) plateOf(0, -0.62 - i * 0.15, 0.86 - i * 0.06, 0.13, 0.06, deep);
  const hip = [at(-0.62, -1.02), at(0.62, -1.02), at(0.5, -1.38), at(0.26, -1.72), at(-0.26, -1.72), at(-0.5, -1.38)]; fill(v, hip, metal(at(-0.6, -1), at(0.6, -1.7))); stroke(v, hip, css(mix(steel, pal.shade, 0.6), 0.7), 1, true); rect(0, -1.24, 0.5, 0.1, 0.05, css(led, 0.9));
  const chest = (g: number) => { const q: Point[] = [[-1.02, 0.78], [1.02, 0.78], [0.92, 0.05], [0.56, -0.56], [-0.56, -0.56], [-0.92, 0.05]], r = 0.16 * s; ctx.beginPath(); q.map(([a, b]) => at(a * g, 0.11 + (b - 0.11) * g)).forEach((p, i, all) => { const m = all[(i + 1) % 6], z = all[(i + 5) % 6]; if (!i) ctx.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); ctx.arcTo(p[0], p[1], m[0], m[1], r * g); }); ctx.closePath(); };
  chest(1); ctx.fillStyle = metal(at(-1, 0.8), at(1, -0.5)); ctx.fill(); ctx.strokeStyle = css(mix(steel, pal.shade, 0.6), 0.8); ctx.lineWidth = 1; ctx.stroke();
  chest(0.8); ctx.fillStyle = metal(at(-0.8, 0.6), at(0.8, -0.4), mix(c, WHITE, 0.05)); ctx.fill(); ctx.strokeStyle = css(mix(c, pal.shade, 0.55), 0.7); ctx.stroke();
  const core = at(0, 0.2), beat = 0.75 + 0.25 * Math.sin(t * 3); glow(v, core, s * 0.75, led, 0.55 * beat); ball(v, core, s * 0.3, deep); ctx.beginPath(); ctx.arc(...core, s * 0.22, 0, TAU); ctx.strokeStyle = css(led); ctx.lineWidth = s * 0.06; ctx.stroke(); ball(v, core, s * 0.11, mix(led, WHITE, 0.5));
  for (let i = 0; i < 3; i++) rect(-0.18 + i * 0.18, -0.28, 0.11, 0.07, 0.02, css(Math.sin(t * 4 + i * 2) > -0.2 ? led : deep)); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) stroke(v, [at(e * 0.48, 0.42 - i * 0.11), at(e * 0.68, 0.42 - i * 0.11)], css(pal.shade, 0.4), 1.4);

  // Neck and head. The face slides over the head as it turns to look.
  for (let i = 0; i < 3; i++) plateOf(look * 0.03 * i, 0.86 + i * 0.1, 0.5 - i * 0.03, 0.09, 0.04, deep);
  const hx = look * 0.1, hy = 1.86 - down, fx = hx + look * 0.17;
  for (const e of [-1, 1]) { const a = at(hx + e * 1.1 - look * 0.1, hy), r = s * (0.27 - e * look * 0.05); ctx.beginPath(); ctx.ellipse(a[0], a[1], r * 0.72, r * 1.2, 0, 0, TAU); ctx.fillStyle = metal([a[0] - r, a[1] - r], [a[0] + r, a[1] + r], mix(c, WHITE, 0.05)); ctx.fill(); ctx.strokeStyle = css(mix(c, pal.shade, 0.6), 0.8); ctx.lineWidth = 1; ctx.stroke(); }
  const root = at(hx + 0.62, hy + 0.7), tip = at(hx + 0.74, hy + 1.28); stroke(v, [root, tip], css(mix(steel, deep, 0.3)), s * 0.07); glow(v, tip, s * 0.5, pal.pink, 0.4 + 0.3 * Math.sin(t * 4)); ball(v, tip, s * 0.11, pal.pink);
  plateOf(hx, hy, 2.16, 1.6, 0.52); stroke(v, [at(hx - 0.55, hy + 0.71), at(hx + 0.35, hy + 0.71)], css(WHITE, 0.75), s * 0.045); plateOf(hx - look * 0.05, hy + 0.78, 0.5, 0.12, 0.05, mix(c, WHITE, 0.05));
  rect(fx, hy - 0.03, 1.7, 1.05, 0.36, css(mix(black, steel, 0.25))); rect(fx, hy - 0.03, 1.62, 0.97, 0.33, css(black));
  const blink = t % 3.9 < 0.14 ? 0.12 : 1, gaze = fx + look * 0.16; for (const e of [-0.37, 0.37]) { const p = at(gaze + e, hy + 0.06 - down); glow(v, p, s * 0.5, led, 0.5); rect(gaze + e, hy + 0.06 - down, 0.27, 0.42 * blink, 0.12, css(mix(led, WHITE, 0.35))); }
  stroke(v, sample(10, q => at(gaze - 0.17 + q * 0.34, hy - 0.29 - down - (hit > 0.25 ? 0 : 0.06 * Math.sin(q * Math.PI)))), css(led, 0.9), s * 0.05);
  ctx.save(); ctx.beginPath(); const [vx, vy] = at(fx - 0.81, hy + 0.455); ctx.roundRect(vx, vy, 1.62 * s, 0.97 * s, 0.33 * s); ctx.clip(); fill(v, [[vx + s * 0.25, vy], [vx + s * 0.75, vy], [vx + s * 0.35, vy + s], [vx - s * 0.15, vy + s]], css(WHITE, 0.07)); ctx.restore(); // reflection

  // The call leaves from the hand
  const hand = hands[look > 0 ? 1 : 0], from = P(out(START)), path = (q: number): Point => { const p = P(out(q)), w = clamp(1 - (q - START) / 0.3, 0, 1) ** 2; return [p[0] + (hand[0] - from[0]) * w, p[1] + (hand[1] - from[1]) * w]; };
  const call = () => {
    if (k < 0.1) return glow(v, hand, u * 0.7 * k * 10, led, 0.8);
    if (aim.ok) { if (k < 0.7) comet(v, q => path(START + (1 - START) * q), clamp((k - 0.1) / 0.58, 0, 1), 0.45, u * 0.15, pal.teal); return; }
    if (k < 0.42) return comet(v, q => path(START + (0.63 - START) * q), (k - 0.1) / 0.32, 0.6, u * 0.15, pal.pink);
    const p = P(wall), q = (k - 0.42) / 0.3; glow(v, p, u * 1.7, pal.pink, hit * 0.8); if (q < 1) for (let i = 0; i < 8; i++) { const w = (i / 8) * TAU + n, d = u * q * 1.3, X = p[0] + Math.cos(w) * d, Y = p[1] + Math.sin(w) * d + q * q * u, r = u * 0.1 * (1 - q * 0.5); fill(v, [[X, Y - r], [X + r, Y + r * 0.6], [X - r, Y + r * 0.6]], css(pal.pink, 1 - q)); }
  };
  limit(true); if (behind) { ctx.globalAlpha = 0.8; call(); ctx.globalAlpha = 1; } else call();
  SITES.filter(q => Math.sin(q.a) >= 0).sort((a, b) => Math.sin(a.a) - Math.sin(b.a)).forEach(site);
};
export default draw;
