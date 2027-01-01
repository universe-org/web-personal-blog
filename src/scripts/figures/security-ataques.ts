// A map of attacks. They come from all over the world toward one place, and a dome stops them.
// What is allowed goes through.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, ball, camera, comet, fill, glow, sample, solid, stroke, type P3, type V3 } from "../flow";

// Land on a grid of 4 degrees, from the map in Charlas (Natural Earth, public domain): six cells per letter.
const LAND = "AAAD-7wAAAAAAAA AABA3_8A4AAAAAA AAMEAf8AAAAfgAA D4j88f4AOAP___g 3__-OPGA_f_____ D__8YEADv_____- AB_8OAAAn____ww AA__fgAJf____gg AAf_8AAH_____wA AAP_-AAH_7___gA AAP_8AActb___AA AAP_wAAYr7__6AA AAH_gAAfA___4gA AAB-gAAf_7__4AA AAA4AAB__9__4AA AAAYQAB__fPvgAA AAAeCAB__-HHEAA AAADAAB__oCDEAA AAAAOAB__8CBAAA AAAAPgA7_4ACAAA AAAAfwAB_wAAQAA AAAAf8AB_gACQwA AAAAf_AA_gABAOA AAAAf_AA_gAAACA AAAAP-AA_kAABoA AAAAH-AA_IAAD8B AAAAH-AAfIAAP8A AAAAH4AAeAAAf-A AAAAHwAAeAAAP-A AAAAHwAAIAAAIeA AAAAHgAAAAAAAMB AAAAOAAAAAAAAEC AAAAMAAAAAAAAAE AAAAMAAAAAAAAAA AAAAEAAAAAAAAAA".split(" "), ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const R = 3.25, rad = Math.PI / 180;
const on = (lat: number, lon: number, r = R): V3 => [Math.cos(lat) * Math.sin(lon) * r, Math.sin(lat) * r, Math.cos(lat) * Math.cos(lon) * r];
const DOTS = LAND.flatMap((row, i) => { const lat = 82 - i * 4, skip = Math.max(1, Math.round(1 / Math.cos(lat * rad))); return Array.from({ length: 90 }, (_, j) => j).filter(j => j % skip === 0 && (ABC.indexOf(row[Math.floor(j / 6)]) >> (5 - (j % 6))) & 1).map(j => [lat * rad, (-178 + j * 4) * rad] as Point); });
const HOME: Point = [8 * rad, -66 * rad], FROM: Point[] = [[52, 38], [36, 104], [6, 8], [-28, 24], [44, -104], [40, -4], [60, -2], [24, 72], [22, 46], [-34, -66], [62, 92], [34, -84]].map(([a, b]) => [a * rad, b * rad]);
const DOME = 0.95, T = 3.4, N = 9;

const draw: Figure = (v, { x, y, u, c }) => {
  const { ctx, t, mx, pal } = v, cam = camera(x, y - u * 0.1, u, 0, 0.2, 20), turn = 0.86 + 0.36 * Math.sin(t * 0.22 - 4) + mx * 0.6;
  const spin = ([X, Y, Z]: V3): V3 => [X * Math.cos(turn) + Z * Math.sin(turn), Y, Z * Math.cos(turn) - X * Math.sin(turn)], at = (p: V3): P3 => cam(spin(p)), [ox, oy] = cam([0, 0, 0]), r = R * u * 1.013;
  const deep: RGB = pal.dark ? [24, 20, 44] : [58, 52, 96];

  // Ground and ring
  const disc = (q: number, h: number, a = 0, b = 1) => sample(64, k => { const w = (a + (b - a) * k) * TAU; return cam([Math.cos(w) * q, h, Math.sin(w) * q]); });
  fill(v, disc(2.5, -4.55), css(mix(c, pal.paper, pal.dark ? 0.66 : 0.4))); fill(v, disc(2.5, -4.35), css(mix(c, pal.paper, pal.dark ? 0.86 : 0.86))); stroke(v, disc(2.5, -4.35), css(c, 0.7), 1.4, true); solid(v, cam, [0, -4.35, 0], 1.25, 0.3, 6, 0.5, mix(c, pal.violet, 0.5)); solid(v, cam, [0, -4.05, 0], 0.45, 0.75, 28, 0, pal.dark ? [198, 200, 220] : [214, 215, 232]);
  const orbit = (front: boolean) => { // a flat ring of marks around the globe
    const [a, b] = front ? [0, 0.5] : [0.5, 1]; for (const [q, w, o] of [[4.3, 3, 0.9], [4.62, 1.2, 0.5]]) stroke(v, disc(q, -0.95, a, b), css(mix(c, pal.violet, 0.5), o), w);
    for (let i = 0; i < 72; i++) { const w = (i / 72) * TAU + t * 0.06; if (Math.sin(w) > 0 !== front) continue; const q = i % 6 ? 4.48 : 4.4; stroke(v, [cam([Math.cos(w) * q, -0.95, Math.sin(w) * q]), cam([Math.cos(w) * 4.6, -0.95, Math.sin(w) * 4.6])], css(i % 6 ? c : pal.teal, i % 6 ? 0.5 : 1), i % 6 ? 1 : 2.4); }
    for (let i = 0; i < 3; i++) { const w = -t * 0.25 + (i / 3) * TAU; if (Math.sin(w) > 0 === front) solid(v, cam, [Math.cos(w) * 4.45, -1.13, Math.sin(w) * 4.45], 0.26, 0.36, [4, 6, 28][i], w, [pal.violet, pal.teal, mix(c, WHITE, 0.3)][i]); }
  };
  orbit(false);

  // Globe
  glow(v, [ox, oy], r * 1.75, c, pal.dark ? 0.42 : 0.26); const g = ctx.createRadialGradient(ox - r * 0.4, oy - r * 0.5, 0, ox, oy, r); g.addColorStop(0, css(mix(deep, mix(c, pal.violet, 0.6), 0.55))); g.addColorStop(0.7, css(deep)); g.addColorStop(1, css(mix(deep, c, 0.42))); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, r, 0, TAU); ctx.fill();
  const face = (p: V3) => { const s = spin(p); return s[2] * Math.cos(0.2) + s[1] * Math.sin(0.2); }; // above 0 on the visible side
  const grid = (pts: V3[]) => { for (let i = 0; i < pts.length - 1; i++) if (face(pts[i]) > 0 && face(pts[i + 1]) > 0) stroke(v, [at(pts[i]), at(pts[i + 1])], css(mix(c, WHITE, 0.25), 0.2), 1); };
  for (let i = -2; i <= 2; i++) grid(sample(48, k => on(i * 30 * rad, k * TAU))); for (let i = 0; i < 12; i++) grid(sample(24, k => on((k - 0.5) * Math.PI, (i / 12) * TAU)));
  for (const [lat, lon] of DOTS) { const p = on(lat, lon), d = face(p) / R; if (d < 0.04) continue; const [X, Y] = at(p), s = u * 0.088 * (0.45 + d * 0.65); ctx.fillStyle = css(mix(mix(pal.violet, c, 0.25), pal.teal, clamp(d * 1.25 - 0.1, 0, 1)), 0.3 + d * 0.7); ctx.beginPath(); for (let i = 0; i < 6; i++) { const w = (i / 6) * TAU; ctx.lineTo(X + Math.cos(w) * s, Y + Math.sin(w) * s * (0.55 + d * 0.45)); } ctx.fill(); }
  ctx.beginPath(); ctx.arc(ox, oy, r, 0, TAU); ctx.strokeStyle = css(mix(c, WHITE, 0.3), 0.9); ctx.lineWidth = 1.8; ctx.stroke(); ctx.beginPath(); ctx.arc(ox, oy, r * 0.94, 3.5, 4.5); ctx.strokeStyle = css(WHITE, 0.3); ctx.lineWidth = u * 0.07; ctx.stroke();

  // The place under attack stands on the globe: up, and two directions along the ground
  const n = on(...HOME, 1), e: V3 = [Math.cos(HOME[1]), 0, -Math.sin(HOME[1])], f: V3 = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]], put = (a: number, b: number, h: number): P3 => at([0, 1, 2].map(i => n[i] * (R + h) + e[i] * a + f[i] * b) as V3);
  const path = (i: number) => { const A = on(...FROM[i], 1), w = Math.acos(clamp(A[0] * n[0] + A[1] * n[1] + A[2] * n[2], -1, 1)); return (k: number): V3 => { const a = Math.sin((1 - k) * w) / Math.sin(w), b = Math.sin(k * w) / Math.sin(w), h = R + Math.sin(k * Math.PI) * (0.5 + w * 0.5) + k * 0.35; return [0, 1, 2].map(j => (A[j] * a + n[j] * b) * h) as V3; }; };
  const calls = sample(N - 1, (_, i) => { const s = t / T + i / N, id = Math.floor(s) * N + i; return { k: s % 1, id, from: (id * 5) % FROM.length, ok: id % 4 === 0 }; });
  const hits = calls.filter(q => !q.ok && q.k > 0.68).map(q => ({ p: path(q.from)(0.9), s: (q.k - 0.68) / 0.32 }));
  calls.forEach(q => { // arcs over the surface
    const way = path(q.from), tone = q.ok ? pal.teal : pal.pink, seen = (k: number) => { const p = way(k), d = face(p), [X, Y] = at(p); return d > 0 || Math.hypot(X - ox, Y - oy) > r; }, a = clamp(q.k * 8, 0, 1) * clamp((1 - q.k) * 5, 0, 1), head = clamp(q.k / 0.68, 0, 1) * (q.ok ? 1 : 0.9);
    const base = on(...FROM[q.from], R), d = face(base); if (d > 0) { const p = at(base); ctx.beginPath(); ctx.ellipse(p[0], p[1], u * (0.14 + q.k * 0.3), u * (0.14 + q.k * 0.3) * (0.4 + (d / R) * 0.6), 0, 0, TAU); ctx.strokeStyle = css(tone, a * (1 - q.k)); ctx.lineWidth = 1.8; ctx.stroke(); ball(v, p, u * 0.1, tone, a); }
    for (let i = 0; i < 30; i++) { const k = (i / 30) * head, m = k + head / 30; if (seen(k) && seen(m)) stroke(v, [at(way(k)), at(way(m))], css(tone, a * (0.2 + 0.6 * (i / 30))), 1.8); }
    if (q.k < 0.68 && seen(head)) comet(v, k => at(way(k)), head, 0.12, u * 0.11, tone, a);
  });

  // Dome: hexagonal panes that flash where something lands
  const post = (a: number, b: number, s: number, h: number, tone: RGB, sides: number) => { const ringAt = (z: number) => sample(sides, k => put(a + Math.cos(k * TAU + 0.6) * s, b + Math.sin(k * TAU + 0.6) * s, z)), A = ringAt(0), B = ringAt(h); for (let i = 0; i < sides; i++) fill(v, [A[i], A[i + 1], B[i + 1], B[i]], css(mix(tone, pal.shade, 0.2 + 0.35 * (i / sides)))); fill(v, B, css(mix(tone, WHITE, 0.3))); stroke(v, B, css(WHITE, 0.5), 1, true); };
  fill(v, sample(40, k => put(Math.cos(k * TAU) * DOME, Math.sin(k * TAU) * DOME, 0.02)), css(mix(deep, pal.teal, 0.35))); post(-0.34, 0.1, 0.24, 0.42, pal.violet, 4); post(0.34, 0.12, 0.24, 0.55, pal.teal, 20); post(0, -0.36, 0.24, 0.36, mix(pal.teal, WHITE, 0.3), 6);
  const ringAt = (e: number, m: number) => sample(m, k => { const w = (k + (e > 0.3 && e < 1 ? 0.5 / m : 0)) * TAU; return { p: put(Math.cos(w) * Math.cos(e) * DOME, Math.sin(w) * Math.cos(e) * DOME, Math.sin(e) * DOME * 1.05), w }; }), A = ringAt(0, 10), B = ringAt(0.62, 10), C = ringAt(1.12, 10), flash = (p: P3) => Math.max(0, ...hits.map(h => { const q = at(h.p); return clamp(1.25 - Math.hypot(p[0] - q[0], p[1] - q[1]) / (u * 0.95), 0, 1) * (1 - h.s); }));
  const pane = (pts: P3[]) => { const m: P3 = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length, 0], w = flash(m); fill(v, pts, css(mix(pal.teal, pal.pink, clamp(w * 2, 0, 1)), 0.09 + w * 0.6)); stroke(v, pts, css(mix(mix(pal.teal, WHITE, 0.35), pal.pink, clamp(w * 2, 0, 1)), 0.6 + w * 0.4), 1.2 + w, true); };
  for (let i = 0; i < 10; i++) { pane([A[i].p, A[i + 1].p, B[i].p]); pane([B[i].p, B[i + 1].p, A[i + 1].p]); pane([B[i].p, B[i + 1].p, C[i + 1].p, C[i].p]); } pane(C.map(q => q.p));
  hits.forEach((h, j) => { const p = at(h.p); glow(v, p, u * (0.7 + h.s * 1.3), pal.pink, 0.9 * (1 - h.s)); for (let i = 0; i < 7; i++) { const w = (i / 7) * TAU + j, d = u * h.s * (0.9 + seeded(i + j * 5) * 0.9), s = u * 0.085 * (1 - h.s * 0.5), X = p[0] + Math.cos(w) * d, Y = p[1] + Math.sin(w) * d; fill(v, [[X - s, Y - s], [X + s, Y - s], [X + s, Y + s], [X - s, Y + s]] as Point[], css(pal.pink, 1 - h.s)); } });
  orbit(true);
};
export default draw;
