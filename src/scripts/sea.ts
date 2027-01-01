// The wireframe sea: a low camera over moving water. Draw the far rows, then whatever
// floats, then the near rows, which cover the part that is under water.
import { clamp, css, mix, type Point, type View } from "./scene";
import type { P3, V3 } from "./flow";

const CAM_Y = 3.1, CAM_D = 21, YAW = 0.56, SPEED = 1.5;
/** Which way the water is crossed: to the left and toward the visitor. */
export const AHEAD: V3 = [-Math.cos(YAW), 0, -Math.sin(YAW)];

export function sea(v: View) {
  const { ctx, W, H, t, pal } = v, wide = W > 1000, camX = v.mx * 1.6;
  const f = wide ? clamp(W * 0.8, 760, 1180) : clamp(W * 1.12, 340, 780), horizon = H - (wide ? f * 0.25 : f * 0.4);
  const height = (x: number, z: number, fine = 1) => {
    const X = x + AHEAD[0] * SPEED * t, Z = z + AHEAD[2] * SPEED * t;
    return 0.34 * Math.sin(0.33 * X + 0.28 * Z + t * 0.7) + 0.25 * Math.sin(-0.24 * X + 0.52 * Z + t * 0.95)
      + fine * (0.13 * Math.sin(0.92 * X + 0.34 * Z - t * 1.3) + 0.05 * Math.sin(1.7 * X - 1.2 * Z + t * 1.7));
  };
  const at = ([x, y, z]: V3): P3 => { const d = Math.max(z + CAM_D, 0.5); return [W / 2 + (f * (x - camX)) / d, horizon + (f * (CAM_Y - y)) / d, -z]; };
  const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0.05, css(pal.pink)); g.addColorStop(0.5, css(mix(pal.pink, pal.teal, 0.5))); g.addColorStop(0.95, css(pal.teal));
  /** Rows from one depth to another, far to near. lift adds to the height of the water. */
  const rows = (from: number, to: number, lift?: (x: number, z: number) => number) => {
    const step = wide ? 13 : 9;
    for (let d = 130; d > 5.2; d *= 0.944) {
      const z = d - CAM_D; if (z > from || z <= to) continue;
      const fine = clamp(1.4 - d / 60, 0, 1), pts: Point[] = [];
      for (let sx = -step; sx <= W + step; sx += step) { const x = ((sx - W / 2) * d) / f + camX; pts.push([sx, horizon + (f * (CAM_Y - height(x, z, fine) - (lift?.(x, z) ?? 0))) / d]); }
      const line = () => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); };
      // Each wave hides the ones behind it by erasing, so the page shows through.
      line(); ctx.lineTo(W + step, H + 40); ctx.lineTo(-step, H + 40); ctx.closePath();
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "#000"; ctx.fill(); ctx.globalCompositeOperation = "source-over";
      line(); ctx.strokeStyle = g; ctx.lineWidth = clamp(16 / d, 0.6, 1.5); ctx.globalAlpha = clamp((130 - d) / 80, 0, 1) * clamp((d - 4) / 10, 0.12, 1) * 0.5; ctx.stroke(); ctx.globalAlpha = 1;
    }
  };
  /** The sea fades around the pause button, so no wave crosses its text. */
  const quiet = () => {
    const b = v.pause, r = b.width * 0.85; if (!r) return;
    ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.translate(b.x + b.width / 2, b.y + b.height / 2); ctx.scale(1, 0.42);
    const q = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r); q.addColorStop(0, "rgba(0,0,0,1)"); q.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = q; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
  };
  return { at, height, rows, quiet, wide, /** Pixels per unit at z = 0. */ unit: f / CAM_D, x: wide ? 5.1 : 0.1, size: wide ? 1 : 1.45 };
}
