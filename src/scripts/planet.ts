// Topic page header: that topic's planet up close, with a moon for each thing the
// page lists.
import type { TopicId } from "../data/topics";
import { stage, css, mix, prism, TAU } from "./scene";
import { PLANETS, drawPlanet, drawStars } from "./planets";

const data = document.querySelector<HTMLElement>('[data-scene="planet"]')?.dataset;
if (data) {
  const p = PLANETS[data.topic as TopicId], moons = Number(data.moons);
  stage("planet", view => {
    const { ctx, W, H, t, mx, pal, age } = view, wide = W > 1000;
    const grow = 1 - 0.35 * (1 - Math.min(age / 0.7, 1)) ** 3; // arrives as if still approaching
    const rad = (wide ? Math.min(W * 0.17, H * 0.33) : Math.min(W * 0.25, 130)) * (p.ring ? 0.84 : 1) * grow;
    const x = wide ? W * 0.72 : W * 0.5, y = wide ? H * 0.5 : H - Math.min(W * 0.25, 130) * 1.55;
    const c = prism(pal, p.k), tilt = -0.3 + mx * 0.1;
    drawStars(view, 0.6);
    const reach = Math.min(rad * 2.1, H - y); // fades out before the header ends
    const g = ctx.createRadialGradient(x, y, rad * 0.8, x, y, reach);
    g.addColorStop(0, css(c, pal.dark ? 0.32 : 0.22)); g.addColorStop(1, css(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, reach, 0, TAU); ctx.fill();

    const orbit = (near: boolean) => () => {
      for (let i = 0; i < moons; i++) {
        const a = t * (0.34 - i * 0.035) + (i * TAU) / moons, z = Math.sin(a); if (z > 0 !== near) continue;
        const k = rad * (1.42 + i * 0.13), u = Math.cos(a) * k, v = z * k * 0.3, r = rad * (0.05 + 0.012 * (i % 3)) * (1 + z * 0.2);
        const mxx = x + u * Math.cos(tilt) - v * Math.sin(tilt), my = y + u * Math.sin(tilt) + v * Math.cos(tilt);
        const m = ctx.createRadialGradient(mxx - r * 0.4, my - r * 0.5, r * 0.1, mxx, my, r * 1.2);
        m.addColorStop(0, css([255, 255, 255])); m.addColorStop(1, css(mix(c, pal.shade, 0.45)));
        ctx.fillStyle = m; ctx.beginPath(); ctx.arc(mxx, my, r, 0, TAU); ctx.fill();
      }
    };
    drawPlanet(view, { x, y, rad, c, skin: p.skin, ring: p.ring, tilt, spin: t * 0.16, light: [-0.62, -0.62] }, orbit(false), orbit(true));
  });
}
