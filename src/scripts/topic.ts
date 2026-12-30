// Topic page header: a figure for that topic. Each one is a file in figures/,
// loaded only on its own page.
import type { TopicId } from "../data/topics";
import { stage, css, prism, TAU, type RGB, type View } from "./scene";
import { PLANETS, drawStars } from "./planets";

/** Where the figure goes: it should fit in about 11u by 11u around (x, y). */
export interface Frame { x: number; y: number; u: number; c: RGB; wide: boolean }
export type Figure = (v: View, f: Frame) => void;

const files = import.meta.glob<{ default: Figure }>("./figures/*.ts");
const topic = document.querySelector<HTMLElement>('[data-scene="topic"]')?.dataset.topic as TopicId | undefined;
const load = topic && files[`./figures/${topic}.ts`];
if (topic && load) load().then(({ default: draw }) => {
  stage("topic", v => {
    const { ctx, W, H, pal } = v, wide = W > 1000, room = Math.min(W * 0.84, 432);
    const f: Frame = {
      wide, c: prism(pal, PLANETS[topic].k),
      u: (wide ? Math.min(W * 0.4, H * 0.92) : Math.min(W * 0.92, room * 0.94)) / 11,
      x: wide ? W * 0.72 : W * 0.5, y: wide ? H * 0.5 : H - 40 - room * 0.5 /* above the pause button */,
    };
    if (topic !== "kubernetes") { // the ship has its own sea
      drawStars(v, 0.5);
      const r = Math.min(f.u * 7.5, H - f.y), g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      g.addColorStop(0, css(f.c, pal.dark ? 0.24 : 0.16)); g.addColorStop(1, css(f.c, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
    }
    draw(v, f);
  });
});
