// The middle of the universe is the blog: a galaxy where every star is something
// published, in the colour of its topic.
import { clamp, css, mix, prism, seeded, TAU, type Palette, type RGB, type View } from "./scene";

export interface Galaxy { x: number; y: number; r: number; tilt: number; flat: number; glow: number; /** Colour of each piece, along the gradient. */ pieces: number[] }

const WHITE: RGB = [255, 255, 255], ARM = 5.1 /* how far an arm winds, in radians */, TURN = 0.05;

// The dust is drawn once per size and theme, and then only turned.
let made = "", dust: HTMLCanvasElement;
function paint(r: number, pal: Palette) {
  const el = document.createElement("canvas"), dpr = Math.min(devicePixelRatio || 1, 2), fine = clamp(r / 130, 0.55, 1.1);
  el.width = el.height = Math.ceil(r * 2 * dpr);
  const c = el.getContext("2d")!; c.scale(dpr, dpr); c.translate(r, r);
  if (pal.dark) c.globalCompositeOperation = "lighter";
  const puff = (d: number, colour: RGB, a: number) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, d); g.addColorStop(0, css(colour, a)); g.addColorStop(1, css(colour, 0));
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, d, 0, TAU); c.fill();
  };
  puff(r * 0.95, pal.violet, pal.dark ? 0.42 : 0.26); puff(r * 0.3, pal.dark ? mix(pal.pink, WHITE, 0.5) : pal.pink, 0.75);
  for (let i = 0; i < 5200; i++) {
    const arm = i % 2, k = seeded(i * 1.3) ** 0.75, a = arm * Math.PI + k * ARM + (seeded(i * 2.9) - 0.5) * (1.15 - 0.5 * k), d = (0.07 + k * 0.9 + (seeded(i * 4.7) - 0.5) * 0.07) * r;
    const tone = prism(pal, clamp(arm * 0.55 + k * 0.45, 0, 1));
    c.fillStyle = css(pal.dark ? mix(tone, WHITE, 0.5 * (1 - k)) : tone, (0.9 - 0.5 * k) * (0.4 + 0.6 * seeded(i * 5.1)));
    c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, (0.45 + 1.1 * seeded(i + 7) ** 3) * fine, 0, TAU); c.fill();
  }
  return el;
}

export function drawGalaxy({ ctx, t, pal }: View, { x, y, r, tilt, flat, glow, pieces }: Galaxy) {
  const key = `${Math.round(r)} ${pal.dark}`, squash = clamp(flat * 0.72, 0.5, 0.7);
  if (key !== made) { made = key; dust = paint(r, pal); }
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 1.25);
  halo.addColorStop(0, css(pal.violet, (pal.dark ? 0.26 : 0.18) + 0.2 * glow)); halo.addColorStop(0.5, css(pal.pink, (pal.dark ? 0.1 : 0.07) + 0.1 * glow)); halo.addColorStop(1, css(pal.violet, 0));
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(x, y, r * 1.25, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(1, squash); ctx.rotate(-t * TURN); ctx.drawImage(dust, -r, -r, r * 2, r * 2); ctx.restore();

  pieces.forEach((k, i) => { // spread along both arms
    const p = (i + 1) / (pieces.length + 0.5), a = (i % 2) * Math.PI + p * ARM - t * TURN, d = (0.07 + p * 0.88) * r, u = Math.cos(a) * d, v = Math.sin(a) * d * squash;
    const px = x + u * Math.cos(tilt) - v * Math.sin(tilt), py = y + u * Math.sin(tilt) + v * Math.cos(tilt), c = prism(pal, k);
    const s = clamp(r * 0.075, 4, 11) * clamp(Math.sqrt(12 / pieces.length), 0.5, 1) * (0.8 + 0.25 * Math.sin(t * 1.5 + i * 2.1)) * (1 + 0.35 * glow);
    const g = ctx.createRadialGradient(px, py, 0, px, py, s * 2); g.addColorStop(0, css(c, 0.75)); g.addColorStop(1, css(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, s * 2, 0, TAU); ctx.fill();
    ctx.beginPath(); for (let n = 0; n < 8; n++) { const b = (n / 8) * TAU, e = n % 2 ? s * 0.24 : s; ctx.lineTo(px + Math.cos(b) * e, py + Math.sin(b) * e); }
    ctx.closePath(); ctx.fillStyle = css(pal.dark ? WHITE : mix(c, pal.shade, 0.35)); ctx.fill();
  });
}
