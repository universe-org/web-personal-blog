// Gears that turn each other and move a belt. Rough boxes go into the machine and come out
// finished.
import type { Figure } from "../topic";
import { clamp, css, mix, seeded, TAU, type Point, type RGB } from "../scene";
import { WHITE, block, dot, drum, faces, iso, line, poly, ring, type Project } from "../iso";

const M = 0.158; // tooth size: radius per tooth, equal for all so they mesh
const SET = [ // from: which gear drives it, dir: where it sits around that gear
  { n: 18, z: 0, tone: 0 }, { n: 11, from: 0, dir: -0.72, tone: 0.55 }, { n: 13, from: 0, dir: 2.75, tone: 0.3 },
];

const BELT = { from: -6.3, to: 5.6, y: 3.5, w: 1.9, h: 0.55, speed: 1.15, gap: 2.1 }, MACHINE = [-1.1, 1.7];

const draw: Figure = (v, { x, y, u: unit, wide }) => {
  const { t, mx, pal } = v, u = unit * (wide ? 0.7 : 0.64), P = iso(x + mx * 20 + u * 0.75, y + u * 0.15, u);
  const at: { x: number; y: number; a: number; n: number; c: RGB }[] = [];
  SET.forEach(g => {
    const c = g.tone < 0.5 ? mix(pal.pink, pal.violet, g.tone * 2) : mix(pal.violet, pal.teal, g.tone * 2 - 1);
    if (g.from === undefined) { at.push({ x: -0.1, y: -0.6, a: t * 0.45, n: g.n, c }); return; }
    const p = at[g.from], d = (p.n + g.n) * M;
    // Turned so that a tooth of one meets a gap of the other.
    at.push({ x: p.x + Math.cos(g.dir) * d, y: p.y + Math.sin(g.dir) * d, n: g.n, c, a: g.dir + Math.PI - (Math.PI - p.n * (g.dir - p.a)) / g.n });
  });
  at.sort((a, b) => a.x + a.y - b.x - b.y).forEach(g => gear(v, P, g));

  // The belt, with a round end on each side
  const { from, to, y: by, w, h, speed, gap } = BELT, r = w / 2, my = by + r, steel = pal.dark ? mix(pal.violet, pal.paper, 0.62) : mix(pal.violet, pal.shade, 0.35);
  const edge = (z: number, k = 1) => [...ring(P, to, my, z, r * k, -Math.PI / 2, Math.PI / 2, 16), ...ring(P, from, my, z, r * k, Math.PI / 2, Math.PI * 1.5, 16)];
  for (let i = 0; i <= 10; i++) poly(v, edge((h * i) / 10), css(mix(steel, pal.shade, 0.45)));
  poly(v, edge(h), css(steel), css(mix(pal.violet, WHITE, 0.35)), 1.6); poly(v, edge(h, 0.84), css(mix(steel, pal.shade, 0.5)));
  for (let q = (t * speed) % 0.7; q < to - from; q += 0.7) line(v, [P(from + q, my - r * 0.8, h), P(from + q, my + r * 0.8, h)], css(mix(pal.violet, WHITE, 0.3), 0.35), 1.2);
  for (let q = from + 0.3; q < to; q += 1.45) { const [a, b] = P(q + 0.4, by + w, h * 0.5); dot(v, [a, b], u * 0.13, css(mix(pal.violet, WHITE, 0.45))); }

  const first = Math.floor((t * speed) / gap), items = Array.from({ length: 7 }, (_, i) => { const id = first - i, at = from - 0.4 + t * speed - id * gap; return { id, at, a: clamp((at - from + 0.5) * 2, 0, 1) * clamp((to + 0.6 - at) * 2, 0, 1) }; }).filter(i => i.a > 0);
  const [m0, m1] = MACHINE, mid = (m0 + m1) / 2;
  items.filter(i => i.at < mid).reverse().forEach(({ id, at, a }) => { const s = 0.36 + seeded(id) * 0.16; block(v, P, at - s, my - s, h, s * 2, s * 2, s * (1.1 + seeded(id + 9)), mix(pal.ink, pal.paper, 0.45), a); }); // each one different
  // The machine: a box with a round chimney and a light that says it is working
  const busy = Math.max(0, ...items.map(i => 1 - Math.abs(i.at - mid) / 1)), body = mix(pal.pink, pal.violet, 0.35), high = 1.95;
  block(v, P, m0, by - 0.12, h, m1 - m0, w + 0.24, high, body);
  const hole = (z: number, k: number) => P(m1, my + k, h + z); // the way out, with a round top
  poly(v, [hole(0, 0.62), ...Array.from({ length: 13 }, (_, i) => { const q = (i / 12) * Math.PI; return hole(0.72 + Math.sin(q) * 0.5, Math.cos(q) * 0.62); }), hole(0, -0.62)], css(mix(pal.shade, pal.teal, 0.15 + busy * 0.5)));
  const panel = (k: number, z: number) => P(m0 + k, by + w + 0.12, h + z); poly(v, [panel(0.3, 0.55), panel(1.7, 0.55), panel(1.7, 1.55), panel(0.3, 1.55)], css(mix(pal.shade, pal.violet, 0.15)));
  for (let i = 0; i < 5; i++) { const z = 0.68 + (0.5 + 0.5 * Math.sin(t * 3 + i * 1.4)) * 0.7; poly(v, [panel(0.42 + i * 0.24, 0.64), panel(0.56 + i * 0.24, 0.64), panel(0.56 + i * 0.24, z), panel(0.42 + i * 0.24, z)], css(i % 2 ? pal.pink : pal.teal)); }
  dot(v, panel(2.2, 1.05), u * 0.24, css(mix(body, pal.shade, 0.5))); dot(v, panel(2.2, 1.05), u * 0.16, css(mix(pal.teal, WHITE, busy * 0.6)));
  drum(v, P, m0 + 0.8, my, h + high, 0.5, 0.55, mix(body, WHITE, 0.25)); drum(v, P, m0 + 2, my - 0.1, h + high, 0.3, 0.3, mix(pal.teal, WHITE, busy * 0.5));
  items.filter(i => i.at >= mid && i.at > m1 - 0.3).forEach(({ at, a }) => { // every one the same
    const X = P(at, my, h + 1.16); block(v, P, at - 0.48, my - 0.48, h, 0.96, 0.96, 0.62, pal.teal, a); drum(v, P, at, my, h + 0.62, 0.36, 0.2, mix(pal.teal, WHITE, 0.5), a);
    line(v, [[X[0] - u * 0.2, X[1] + u * 0.33], [X[0] - u * 0.04, X[1] + u * 0.44], [X[0] + u * 0.24, X[1] + u * 0.22]], css(mix(pal.teal, pal.shade, 0.7), a), u * 0.09);
  });

  function gear(v: Parameters<Figure>[0], P: Project, { x, y, a, n, c }: (typeof at)[number]) {
    const R = n * M, H = 0.85, f = faces(v, c), pts: [number, number][] = [];
    for (let i = 0; i < n; i++) for (const [o, r] of [[-0.29, -0.15], [-0.15, 0.15], [0.15, 0.15], [0.29, -0.15]]) {
      const w = a + ((i + o) / n) * TAU; pts.push([x + Math.cos(w) * (R + r), y + Math.sin(w) * (R + r)]);
    }
    const wall = (ring: [number, number][], z: number, h: number, inner: boolean) => ring.map((p, i) => [p, ring[(i + 1) % ring.length]])
      .filter(([p, q]) => { const nx = q[1] - p[1], ny = p[0] - q[0]; return nx + ny > 0 !== inner; })
      .sort(([p, q], [r, s]) => p[0] + p[1] + q[0] + q[1] - r[0] - r[1] - s[0] - s[1])
      .forEach(([p, q]) => { // shade by how much the side faces right
        const nx = q[1] - p[1], ny = p[0] - q[0], l = Math.hypot(nx, ny) || 1, k = inner ? 0.75 : 0.3 + 0.35 * Math.max(0, (nx - ny) / l);
        const col = css(mix(c, pal.shade, k * (pal.dark ? 1 : 0.6))); poly(v, [P(...p, z), P(...q, z), P(...q, z + h), P(...p, z + h)], col, col, 0.6);
      });
    const circle = (r: number, m = 40): [number, number][] => Array.from({ length: m }, (_, i) => [x + Math.cos((i / m) * TAU) * r, y + Math.sin((i / m) * TAU) * r]);
    const face = (ring: [number, number][], z: number, fill: string, stroke?: string, w = 1) => poly(v, ring.map((p): Point => P(...p, z)), fill, stroke, w);
    wall(pts, 0, H, false); face(pts, H, f.top, css(mix(c, WHITE, 0.45), 0.9), 1);
    face(circle(R * 0.74), H, css(mix(c, pal.shade, 0.22)), css(mix(c, WHITE, 0.3), 0.5)); // recess
    const holes = n > 10 ? 6 : 4;
    for (let i = 0; i < holes; i++) { const w = a + (i / holes) * TAU; face(circle(R * 0.13, 16).map(([p, q]) => [p + Math.cos(w) * R * 0.52, q + Math.sin(w) * R * 0.52]), H, css(mix(c, pal.shade, 0.72))); }
    wall(circle(R * 0.27, 28), H, 0.3, false); face(circle(R * 0.27, 28), H + 0.3, f.top, css(mix(c, WHITE, 0.45), 0.8)); // hub
    dot(v, P(x + Math.cos(a) * R * 0.14, y + Math.sin(a) * R * 0.14, H + 0.3), u * 0.09, css(WHITE));
  }
};
export default draw;
