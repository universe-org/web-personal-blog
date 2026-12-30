// A container ship on a wireframe sea: "Kubernetes" is Greek for helmsman. It has a
// small projection of its own, with the camera low over the water.
import type { Figure } from "../topic";
import { clamp, css, mix, type RGB } from "../scene";

type V3 = [number, number, number];

// Ship, in world units. l runs stern to bow, u across, v up.
const HALF = 8, BEAM = 1.4, SPEED = 1.5;
const YAW = 0.56;                                   // bow turned toward the visitor
const F: V3 = [-Math.cos(YAW), 0, -Math.sin(YAW)];  // forward
const U: V3 = [Math.sin(YAW), 0, -Math.cos(YAW)];   // starboard, the near side
const CAM_Y = 3.1, CAM_D = 21;
const STACKS = [[4, 4, 3], [4, 5, 5], [5, 5, 4], [5, 5, 5], [4, 5, 4], [4, 4, 4], [3, 4, 3], [2, 3, 2]];

let ctx: CanvasRenderingContext2D, W = 0, H = 0, f = 0, horizon = 0, shipX = 0, time = 0, camX = 0;
let ink: Record<"a" | "b" | "hull" | "edge" | "house" | "shade" | "foam", RGB>;

// The water moves past the ship, so the sea scrolls along the heading.
const sea = (x: number, z: number, fine = 1) => {
  const X = x + F[0] * SPEED * time, Z = z + F[2] * SPEED * time;
  return 0.34 * Math.sin(0.33 * X + 0.28 * Z + time * 0.7)
    + 0.25 * Math.sin(-0.24 * X + 0.52 * Z + time * 0.95)
    + fine * (0.13 * Math.sin(0.92 * X + 0.34 * Z - time * 1.3) + 0.05 * Math.sin(1.7 * X - 1.2 * Z + time * 1.7));
};
const project = (p: V3): [number, number] => {
  const d = Math.max(p[2] + CAM_D, 0.5);
  return [W / 2 + (f * (p[0] - camX)) / d, horizon + (f * (CAM_Y - p[1])) / d];
};
const path = (pts: V3[]) => {
  ctx.beginPath();
  pts.forEach((p, i) => { const [x, y] = project(p); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
};

function drawSea() {
  const g = ctx.createLinearGradient(0, 0, W, 0);
  g.addColorStop(0.05, css(ink.a)); g.addColorStop(0.5, css(mix(ink.a, ink.b, 0.5))); g.addColorStop(0.95, css(ink.b));
  const step = W > 860 ? 13 : 9;
  for (let d = 130; d > 5.2; d *= 0.944) {
    const z = d - CAM_D, fine = clamp(1.4 - d / 60, 0, 1);
    const pts: [number, number][] = [];
    for (let sx = -step; sx <= W + step; sx += step) {
      const x = ((sx - W / 2) * d) / f + camX;
      pts.push([sx, horizon + (f * (CAM_Y - sea(x, z, fine))) / d]);
    }
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineTo(W + step, H + 40); ctx.lineTo(-step, H + 40); ctx.closePath();
    // Each wave hides the ones behind it by erasing, so the page shows through.
    ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "#000"; ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.strokeStyle = g; ctx.lineWidth = clamp(16 / d, 0.6, 1.5);
    ctx.globalAlpha = clamp((130 - d) / 80, 0, 1) * clamp((d - 4) / 10, 0.12, 1) * 0.5;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawShip() {
  const cx = shipX, cz = 0;
  const at = (l: number, u: number): [number, number] => [cx + F[0] * l + U[0] * u, cz + F[2] * l + U[2] * u];
  const h = (l: number, u: number) => sea(...at(l, u));
  const bow = (h(6, 0) + h(3, 0)) / 2, stern = (h(-6, 0) + h(-3, 0)) / 2;
  const heave = (bow + stern) / 2, pitch = ((bow - stern) / 9) * 0.85;
  const roll = ((h(0, 2.5) - h(0, -2.5)) / 5) * 0.55;
  const world = (l: number, u: number, v: number): V3 => {
    const [x, z] = at(l + v * -pitch, u - v * roll);
    return [x, heave + v + l * pitch + u * roll, z];
  };

  // Wake: two lines of foam opening behind the stern.
  ctx.lineWidth = 1.4;
  for (const side of [-1, 1]) for (let k = 0; k < 26; k++) {
    const p = (k: number): V3 => {
      const u = side * (0.9 + k * 0.2) + Math.sin(k * 1.7 + time * 2) * 0.08;
      const [x, z] = at(-HALF - k * 0.75, u);
      return [x, sea(x, z) + 0.05, z];
    };
    path([p(k), p(k + 0.7)]);
    ctx.strokeStyle = css(ink.foam, 0.5 * (1 - k / 26)); ctx.stroke();
  }

  const bowWave = (side: number) => {
    for (let r = 0; r < 3; r++) {
      const pts: V3[] = [];
      for (let k = 0; k <= 12; k++) {
        const [x, z] = at(7.5 - k * (0.62 - r * 0.05), side * (0.1 + k * (0.17 + r * 0.075)));
        pts.push([x, sea(x, z) + 0.14 * Math.max(0, 1 - k / 6) + 0.02, z]);
      }
      path(pts); ctx.strokeStyle = css(ink.foam, 0.6 - r * 0.15); ctx.lineWidth = 1.6 - r * 0.3; ctx.stroke();
    }
  };
  bowWave(-1);

  // Hull: deck edge on top, cut at the water below.
  const N = 26;
  const edge = (side: number) => {
    const top: V3[] = [], bottom: V3[] = [], paint: V3[] = [];
    for (let i = 0; i <= N; i++) {
      const t = -1 + (2 * i) / N;
      const w = BEAM * (1 - clamp((t - 0.6) / 0.4, 0, 1) ** 2.4) * (1 - 0.2 * clamp((-t - 0.82) / 0.18, 0, 1));
      const wb = BEAM * (1 - clamp((t - 0.42) / 0.58, 0, 1) ** 1.7);
      const deck = 1.55 + 0.75 * clamp((t - 0.62) / 0.38, 0, 1) ** 1.8;
      const p = world(t * HALF, side * w, deck);
      const q = world(t * HALF * (t > 0 ? 0.93 : 0.98), side * wb, -0.9);
      const level = sea((p[0] + q[0]) / 2, (p[2] + q[2]) / 2);
      const k = clamp((p[1] - level) / (p[1] - q[1]), 0.05, 1);
      top.push(p);
      const at = (k: number): V3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
      bottom.push(at(k));
      paint.push(at(Math.min(k, (deck - 0.42) / (deck + 0.9))));
    }
    return { top, bottom, paint };
  };
  const far = edge(-1), near = edge(1);
  const fill = (pts: V3[], c: RGB) => {
    path(pts); ctx.closePath();
    ctx.fillStyle = css(c); ctx.fill();
    ctx.strokeStyle = css(ink.edge, 0.7); ctx.lineWidth = 1; ctx.stroke();
  };
  const foam = (e: typeof near, from: number) => {
    for (let i = from; i < N; i++) {
      const k = i / N, y = 0.03 + 0.03 * Math.sin(i * 2.1 + time * 5), a = e.bottom[i], b = e.bottom[i + 1];
      path([[a[0], a[1] + y, a[2]], [b[0], b[1] + y, b[2]]]);
      ctx.strokeStyle = css(ink.foam, 0.35 + 0.6 * k ** 3); ctx.lineWidth = 1.2 + 2.4 * k ** 5; ctx.stroke();
    }
  };
  // Only the bow of the far side can be seen; the rest is behind the hull.
  const BOW = N - 7;
  fill([...far.top.slice(BOW), ...far.bottom.slice(BOW).reverse()], mix(ink.hull, ink.edge, 0.35));
  foam(far, N - 3);
  fill([...near.top, ...[...far.top].reverse()], mix(ink.hull, ink.edge, 0.2));
  fill([...near.top, ...[...near.bottom].reverse()], ink.hull);
  // Painted band, fixed on the hull: the waves cover more or less of it.
  path([...near.paint, ...[...near.bottom].reverse()]); ctx.closePath();
  ctx.fillStyle = css(mix(ink.a, ink.shade, 0.25)); ctx.fill();

  const box = (l0: number, l1: number, u0: number, u1: number, v0: number, v1: number, c: RGB, ribs = 0) => {
    const P = (l: number, u: number, v: number) => world(l, u, v);
    const face = (pts: V3[], c: RGB) => {
      path(pts); ctx.closePath(); ctx.fillStyle = css(c); ctx.fill();
      ctx.strokeStyle = css(ink.shade, 0.55); ctx.lineWidth = 0.8; ctx.stroke();
    };
    if (P(l0, u0, v1)[1] < CAM_Y) face([P(l0, u0, v1), P(l1, u0, v1), P(l1, u1, v1), P(l0, u1, v1)], mix(c, [255, 255, 255], 0.22));
    face([P(l1, u0, v0), P(l1, u1, v0), P(l1, u1, v1), P(l1, u0, v1)], mix(c, ink.shade, 0.42));
    face([P(l0, u1, v0), P(l1, u1, v0), P(l1, u1, v1), P(l0, u1, v1)], c);
    if (ribs) {
      ctx.beginPath();
      for (let i = 1; i < ribs; i++) {
        const l = l0 + ((l1 - l0) * i) / ribs;
        const [ax, ay] = project(P(l, u1, v0 + 0.08)), [bx, by] = project(P(l, u1, v1 - 0.08));
        ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
      }
      ctx.strokeStyle = css(ink.shade, 0.22); ctx.lineWidth = 0.7; ctx.stroke();
    }
  };

  // Bridge first: it stands at the stern, behind the cargo.
  box(-7.3, -6.9, -0.45, 0.45, 1.5, 5.6, mix(ink.b, ink.shade, 0.35));
  box(-6.7, -5.75, -1.25, 1.25, 1.5, 5.7, ink.house);
  box(-6.6, -5.65, -1.6, 1.6, 5.7, 6.3, ink.house);
  for (const v of [2.7, 3.5, 4.3, 5.1]) {
    path([world(-6.5, 1.26, v), world(-5.95, 1.26, v)]); ctx.strokeStyle = css(ink.b, 0.9); ctx.lineWidth = 1.6; ctx.stroke();
  }
  path([world(-5.64, -1.5, 6.02), world(-5.64, 1.6, 6.02), world(-6.55, 1.61, 6.02)]);
  ctx.strokeStyle = css(ink.b); ctx.lineWidth = 2.2; ctx.stroke();
  path([world(-6.2, 0, 6.3), world(-6.2, 0, 7.2)]); ctx.strokeStyle = css(ink.edge); ctx.lineWidth = 1.4; ctx.stroke();
  const [mx, my] = project(world(-6.2, 0, 7.25));
  ctx.fillStyle = css(ink.a, 0.55 + 0.45 * Math.sin(time * 2.4)); ctx.beginPath(); ctx.arc(mx, my, 2.4, 0, 7); ctx.fill();

  // Cargo: the gradient runs along the ship, far to near so each box covers the next.
  const LEN = 1.24, WID = 0.84, TALL = 0.72;
  STACKS.forEach((cols, b) => cols.forEach((n, c) => {
    for (let k = 0; k < n; k++) {
      const l = -5.35 + b * (LEN + 0.09), u = (c - 1.5) * (WID + 0.05), v = 1.62 + k * TALL;
      const seed = (b * 7 + c * 5 + k * 11) % 10;
      let color = mix(ink.b, ink.a, clamp((b + (seed - 4.5) * 0.28) / 7, 0, 1));
      if (seed === 3) color = ink.house;
      else color = mix(color, ink.shade, [0, 0.12, 0.24, 0.06][seed % 4]);
      box(l, l + LEN, u, u + WID, v, v + TALL - 0.03, color, W > 860 ? 8 : 0);
    }
  }));

  // Foam where the hull meets the water, stronger at the bow.
  foam(near, 0);
  bowWave(1);
}

const draw: Figure = v => {
  ({ ctx, W, H, t: time } = v); camX = v.mx * 1.6;
  const wide = W > 1000, { pal } = v;
  f = wide ? clamp(W * 0.8, 760, 1180) : clamp(W * 1.12, 340, 780);
  horizon = H - (wide ? f * 0.25 : f * 0.4); shipX = wide ? 4.9 : 0.2;
  ink = pal.dark
    ? { a: pal.pink, b: pal.teal, hull: [26, 26, 40], edge: [86, 86, 122], house: pal.ink, shade: pal.shade, foam: [244, 244, 248] }
    : { a: pal.pink, b: pal.teal, hull: [43, 41, 64], edge: [109, 106, 140], house: [255, 255, 255], shade: pal.shade, foam: [127, 122, 166] };
  drawSea();
  // The sea fades around the pause button, so no wave crosses its text.
  const b = v.pause, r = b.width * 0.85;
  ctx.save(); ctx.globalCompositeOperation = "destination-out";
  ctx.translate(b.x + b.width / 2, b.y + b.height / 2); ctx.scale(1, 0.42);
  const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
  drawShip();
};
export default draw;
