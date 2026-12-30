// Gears that turn each other. One moves and the rest follow.
import type { Figure } from "../topic";
import { css, mix, TAU, type Point, type RGB } from "../scene";
import { WHITE, faces, iso, plate, poly, dot, type Project } from "../iso";

const M = 0.158; // tooth size: radius per tooth, equal for all so they mesh
const SET = [ // from: which gear drives it, dir: where it sits around that gear
  { n: 18, z: 0, tone: 0 }, { n: 11, from: 0, dir: -0.95, tone: 0.55 }, { n: 9, from: 0, dir: 0.72, tone: 1 }, { n: 12, from: 0, dir: 2.62, tone: 0.3 },
];

const draw: Figure = (v, { x, y, u: unit }) => {
  const { t, mx, pal } = v, u = unit * 0.74, P = iso(x + mx * 20, y + u * 0.75, u);
  plate(v, P, 4.5, 4.5, -0.3, pal.violet);
  const at: { x: number; y: number; a: number; n: number; c: RGB }[] = [];
  SET.forEach(g => {
    const c = g.tone < 0.5 ? mix(pal.pink, pal.violet, g.tone * 2) : mix(pal.violet, pal.teal, g.tone * 2 - 1);
    if (g.from === undefined) { at.push({ x: -0.2, y: -0.2, a: t * 0.45, n: g.n, c }); return; }
    const p = at[g.from], d = (p.n + g.n) * M;
    // Turned so that a tooth of one meets a gap of the other.
    at.push({ x: p.x + Math.cos(g.dir) * d, y: p.y + Math.sin(g.dir) * d, n: g.n, c, a: g.dir + Math.PI - (Math.PI - p.n * (g.dir - p.a)) / g.n });
  });
  at.sort((a, b) => a.x + a.y - b.x - b.y).forEach(g => gear(v, P, g));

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
