// A portal. Each team arrives with its own odd shape and comes out with the same finished
// piece: that is what a template does.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, seeded, TAU } from "../scene";
import { WHITE, ball, camera, fill, glow, ribbon, sample, stroke, type V3 } from "../flow";

const R = 3.25, TUBE = 0.62, ITEMS = 7, T = 9;

const draw: Figure = (v, { x, y, u, c }) => {
  const { t, mx, pal } = v, yaw = 0.78 + 0.07 * Math.sin(t * 0.4) + mx * 0.4, P = camera(x, y, u, yaw, 0.16, 15);
  // The ring: lines that run around it and twist slowly.
  const lines = 15, ring = (back: boolean) => {
    for (let j = 0; j < lines; j++) {
      const pts = sample(96, k => { const a = k * TAU, b = (j / lines) * TAU + a * 2 + t * 0.35, r = R + Math.cos(b) * TUBE; return P([Math.cos(a) * r, Math.sin(a) * r, Math.sin(b) * TUBE]); });
      for (let i = 0; i < 96; i += 2) {
        const d = pts[i][2], k = i / 96, b = (j / lines) * TAU + k * TAU * 2 + t * 0.35; if (Math.sin(b) * Math.cos(yaw) - Math.cos(k * TAU) * Math.cos(b) * Math.sin(yaw) < 0 !== back) continue;
        stroke(v, pts.slice(i, i + 3), css(mix(prism(pal, 0.5 + 0.5 * Math.sin(k * TAU + t * 0.25)), WHITE, pal.dark && !back ? 0.15 : 0), (back ? 0.3 : 0.9) * clamp(0.75 + d * 0.09, 0.4, 1)), back ? 1 : 1.7);
      }
    }
  };
  const items = sample(ITEMS - 1, (_, i) => { const s = t / T + i / ITEMS, n = Math.floor(s) * ITEMS + i; return { k: s % 1, n, a: seeded(n) * TAU, far: 0.5 + seeded(n + 9) * 0.9 }; });
  const where = ({ a, far }: (typeof items)[number], k: number): V3 => { const z = -6.4 + k * 12.2, w = far * (0.35 + Math.abs(z) * 0.16); return [Math.cos(a) * w, Math.sin(a) * w * 0.8 + 0.15 * Math.sin(k * 12 + a), z]; };
  const trail = (it: (typeof items)[number], from: number, to: number, col: typeof c) => ribbon(v, sample(14, k => P(where(it, from + (to - from) * k))), k => css(col, 0.5 * k), 1.6, 2);
  const fade = (k: number) => clamp(k * 7, 0, 1) * clamp((1 - k) * 7, 0, 1), GATE = 6.4 / 12.2;

  glow(v, P([0, 0, 0]), u * 4.6, c, pal.dark ? 0.35 : 0.22);
  items.filter(i => i.k < GATE).forEach(it => { // every one different
    const p = P(where(it, it.k)), r = u * (0.36 + seeded(it.n + 5) * 0.22), a = fade(it.k), lobes = 2 + Math.floor(seeded(it.n + 2) * 4), col = prism(pal, seeded(it.n + 7));
    trail(it, Math.max(0, it.k - 0.12), it.k, col);
    const blob = sample(30, k => { const w = k * TAU, q = r * (1 + 0.3 * Math.sin(w * lobes + it.n) + 0.14 * Math.sin(w * (lobes + 1) - t)); return [p[0] + Math.cos(w + t * 0.5) * q, p[1] + Math.sin(w + t * 0.5) * q, 0] as [number, number, number]; });
    fill(v, blob, css(mix(col, pal.paper, 0.45), a)); for (const q of [1, 0.68, 0.36]) stroke(v, blob.map(([X, Y, Z]) => [p[0] + (X - p[0]) * q, p[1] + (Y - p[1]) * q, Z] as [number, number, number]), css(mix(col, WHITE, pal.dark ? 0.3 : 0), a * (q === 1 ? 1 : 0.6)), q === 1 ? 2 : 1.2, true);
  });
  ring(true);
  fill(v, sample(64, k => P([Math.cos(k * TAU) * (R - 0.45), Math.sin(k * TAU) * (R - 0.45), 0])), css(mix(pal.violet, pal.paper, pal.dark ? 0.72 : 0.7), 0.5));
  for (let j = 0; j < 9; j++) // the surface of the portal turns
    ribbon(v, sample(40, k => { const r = (R - 0.45) * (1 - k * 0.97), a = (j / 9) * TAU + k * 3.4 - t * 0.5; return P([Math.cos(a) * r, Math.sin(a) * r, -k * 0.5]); }), k => css(mix(pal.teal, pal.pink, k), 0.55 * (1 - k * 0.6)), 1.4, 4);
  items.forEach(it => { const s = Math.abs(it.k - GATE) * T; if (s < 1.1 && it.k > GATE) { const o = where(it, GATE); for (const q of [1, 0.6]) stroke(v, sample(40, k => P([o[0] + Math.cos(k * TAU) * s * 1.7 * q, o[1] + Math.sin(k * TAU) * s * 1.7 * q, 0])), css(pal.dark ? WHITE : pal.teal, 0.7 * (1 - s / 1.1)), 1.6); } });
  ring(false);
  items.filter(i => i.k >= GATE).sort((a, b) => a.k - b.k).forEach(it => { // every one the same
    const at = where(it, it.k), p = P(at), a = fade(it.k), size = 0.42 * clamp((it.k - GATE) * 14, 0, 1), halo = (from: number, to: number) => stroke(v, sample(20, k => { const w = (from + (to - from) * k) * TAU; return P([at[0] + Math.cos(w) * size * 1.9, at[1] + Math.sin(w) * size * 0.55 + Math.cos(w) * 0.16, at[2] + Math.sin(w) * size * 1.9]); }), css(pal.pink, a), 2);
    trail(it, Math.max(GATE, it.k - 0.16), it.k, pal.teal); glow(v, p, u * 1.3, pal.teal, 0.4 * a); halo(0.5, 1); ball(v, p, u * size * 1.15, pal.teal, a); halo(0, 0.5);
  });
};
export default draw;
