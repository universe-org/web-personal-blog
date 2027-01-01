// Home header: the blog in the middle and its topics in orbit. Each planet is a real link,
// moved by this script to where its planet is drawn.
import type { TopicId } from "../data/topics";
import { stage, clamp, css, prism, TAU, type Palette, type Point } from "./scene";
import { drawGalaxy } from "./galaxy";
import { PLANETS, drawPlanet, drawStars } from "./planets";

const SPEED = 0.05;
const heart = document.querySelector<HTMLAnchorElement>('[data-scene="universe"] a[data-pieces]');
const core = heart && { el: heart, glow: 0, pieces: heart.dataset.pieces!.split(" ").map(id => PLANETS[id as TopicId].k) };
const worlds = [...document.querySelectorAll<HTMLAnchorElement>('[data-scene="universe"] a[data-topic]')].map(el => ({
  el, name: el.querySelector("span")!, half: 0, glow: 0, ...PLANETS[el.dataset.topic as TopicId],
}));
let active: HTMLElement | null = null, sized = "", tinted: Palette | null = null;
const spot = new Map<HTMLElement, Point>();

const scene = stage("universe", view => {
  const { ctx, W, H, t, mx, pal, free } = view, wide = W > 1160;
  // Wide: the orbits fit between the text and the edge. Small: below the text, as tall as they are wide.
  const left = free + 30, right = W - 20;
  const R = wide ? Math.min((right - left - 164) / 2, (H - 112) / 1.6, 430) : Math.min(W * 0.385, 215);
  const cx = wide ? (left + right) / 2 : W / 2, cy = wide ? (H - 80) / 2 : H - 122 - R * 1.27;
  const tilt = -0.2 + mx * 0.06, flat = wide ? clamp((H - 130) / 2.15 / R, 0.7, 0.9) : 1.13;
  const at = (r: number, a: number) => {
    const x = Math.cos(a) * r * R, y = Math.sin(a) * r * R * flat;
    return { x: cx + x * Math.cos(tilt) - y * Math.sin(tilt), y: cy + x * Math.sin(tilt) + y * Math.cos(tilt), z: Math.sin(a) };
  };
  const size = (s: number) => Math.max(s * R, 9);
  const disc = (x: number, y: number, r: number, fill: string | CanvasGradient) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  };

  // The link covers its planet and its name.
  const key = `${W} ${R} ${document.fonts.status}`;
  if (key !== sized) {
    sized = key;
    for (const w of worlds) { w.el.style.paddingTop = `${size(w.s) * 2.2 + 5}px`; w.half = w.name.offsetWidth / 2; }
  }
  if (pal !== tinted) { tinted = pal; for (const w of worlds) w.el.style.setProperty("--tint", css(prism(pal, w.k))); }

  drawStars(view);
  for (const r of new Set(worlds.map(w => (wide ? w.wide : w.small)[0]))) {
    ctx.beginPath(); ctx.ellipse(cx, cy, r * R, r * R * flat, tilt, 0, TAU);
    ctx.strokeStyle = css(pal.ink, pal.dark ? 0.16 : 0.2); ctx.lineWidth = 1; ctx.stroke();
  }

  if (core) {
    const r = R * clamp(R / 430, 0.3, 0.37), span = Math.max(r * 1.42, 44);
    core.glow += ((active === core.el ? 1 : 0) - core.glow) * (view.still ? 1 : 0.15);
    drawGalaxy(view, { x: cx, y: cy, r, tilt, flat, glow: core.glow, pieces: core.pieces });
    core.el.style.width = core.el.style.height = `${span}px`; core.el.style.transform = `translate(${cx - span / 2}px, ${cy - span / 2}px)`;
    spot.set(core.el, [cx, cy]);
  }

  for (const w of worlds) {
    const [r, a] = wide ? w.wide : w.small, now = a + t * SPEED, p = at(r, now), c = prism(pal, w.k);
    w.glow += ((active === w.el ? 1 : 0) - w.glow) * (view.still ? 1 : 0.15);
    const rad = size(w.s) * (1 + p.z * 0.1);
    for (let i = 0; i < 30; i++) { // trail
      const b = at(r, now - w.s / r - i * 0.02), e = at(r, now - w.s / r - (i + 1) * 0.02);
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(e.x, e.y);
      ctx.strokeStyle = css(c, 0.65 * (1 - i / 30) ** 1.5); ctx.lineWidth = 2.4 * (1 - i / 30) + 0.4; ctx.stroke();
    }
    if (w.glow > 0.01) {
      const g = ctx.createRadialGradient(p.x, p.y, rad * 0.8, p.x, p.y, rad * 2.6);
      g.addColorStop(0, css(c, 0.55 * w.glow)); g.addColorStop(1, css(c, 0)); disc(p.x, p.y, rad * 2.6, g);
    }
    const d = Math.hypot(cx - p.x, cy - p.y) || 1; // lit from the middle
    drawPlanet(view, { ...p, rad, c, skin: w.skin, ring: w.ring, tilt, spin: t * 0.4, light: [(cx - p.x) / d, (cy - p.y) / d] });

    // On the inner orbit the name leans outwards, away from the galaxy. None leaves the screen.
    const lean = r < 0.7 ? clamp((p.x - cx) / (r * R), -1, 1) * w.half * (R < 160 ? 0.45 : 0.6) : 0;
    const shift = clamp(p.x + lean, w.half + 4, W - w.half - 4) - p.x;
    w.el.style.transform = `translate(-50%) translate(${p.x.toFixed(1)}px, ${(p.y - size(w.s) * 1.1).toFixed(1)}px)`;
    w.name.style.transform = `translateX(${shift.toFixed(1)}px)`;
    spot.set(w.el, [p.x, p.y]);
  }
});

if (scene) {
  const { root, canvas, calm } = scene;
  // A planet under the pointer or in focus waits, so it can be clicked.
  const pick = (el: HTMLElement | null) => { active = el; scene.hold(!!el); };
  for (const el of [...worlds.map(w => w.el), ...(heart ? [heart] : [])]) {
    el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") pick(el); });
    el.addEventListener("pointerleave", () => pick(null));
    el.addEventListener("focus", () => { if (el.matches(":focus-visible")) pick(el); });
    el.addEventListener("blur", () => pick(null));
    // Fly into the planet, then open its page.
    el.addEventListener("click", e => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm.matches) return;
      e.preventDefault(); pick(el);
      const [x, y] = spot.get(el)!;
      canvas.style.transformOrigin = `${x}px ${y}px`;
      root.parentElement!.classList.add("is-leaving");
      canvas.animate({ transform: ["none", "scale(7)"], opacity: [1, 1, 0] }, { duration: 460, easing: "cubic-bezier(.6,0,.9,.5)", fill: "forwards" });
      setTimeout(() => { location.href = el.href; }, 430);
    });
  }
  // Coming back with the browser's Back button restores the page as it was left.
  addEventListener("pageshow", e => {
    if (!e.persisted) return;
    root.parentElement!.classList.remove("is-leaving"); canvas.getAnimations().forEach(a => a.cancel()); pick(null);
  });
}
