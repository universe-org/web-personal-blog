// Home header: a star and the site's topics in orbit. Each planet is a real link,
// moved by this script to where its planet is drawn.
import type { TopicId } from "../data/topics";
import { stage, clamp, css, mix, prism, seeded, TAU, type Point, type RGB } from "./scene";
import { DOTS, PLANETS, drawPlanet, drawStars } from "./planets";

const WHITE: RGB = [255, 255, 255];
const worlds = [...document.querySelectorAll<HTMLAnchorElement>('[data-scene="universe"] a')].map(el => ({
  el, name: el.querySelector("span")!, half: 0, box: 0, glow: 0, ...PLANETS[el.dataset.topic as TopicId],
}));
let active: HTMLElement | null = null, sized = "";
const spot = new Map<HTMLElement, Point>();

const scene = stage("universe", view => {
  const { ctx, W, H, t, mx, pal, clear } = view, wide = W > 1000;
  const R = wide ? Math.min(W * 0.31, H * 0.6, 500) : Math.min(W * 0.43, 290);
  const cx = wide ? W * 0.68 : W * 0.5, cy = wide ? H * 0.55 : H - R * 1.3;
  const tilt = -0.3 + mx * 0.12, flat = 0.4 + mx * 0.08;
  const at = (r: number, a: number) => {
    const x = Math.cos(a) * r * R, y = Math.sin(a) * r * R * flat;
    return { x: cx + x * Math.cos(tilt) - y * Math.sin(tilt), y: cy + x * Math.sin(tilt) + y * Math.cos(tilt), z: Math.sin(a) };
  };
  const disc = (x: number, y: number, r: number, fill: string | CanvasGradient) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  };

  // The link covers its planet at its largest; at least 44px to tap.
  const key = `${W} ${R} ${document.fonts.status}`;
  if (key !== sized) {
    sized = key;
    for (const w of worlds) { w.box = Math.max(w.s * R * 1.22 * 2 + 8, 44); w.el.style.paddingTop = `${w.box}px`; w.half = w.name.offsetWidth / 2; }
  }

  drawStars(view);
  for (const r of new Set(worlds.map(w => w.r))) {
    let from = at(r, 0);
    for (let i = 1; i <= 90; i++) {
      const to = at(r, (i / 90) * TAU);
      ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y);
      ctx.strokeStyle = css(pal.ink, (pal.dark ? 0.1 : 0.16) * clear(to.x, to.y)); ctx.lineWidth = 1; ctx.stroke(); from = to;
    }
  }

  const list = worlds.map(w => {
    const now = w.a + t * w.v, q = at(w.r, now);
    w.glow += ((active === w.el ? 1 : 0) - w.glow) * (view.still ? 1 : 0.15);
    return { ...w, ...q, now, rad: w.s * R * (1 + q.z * 0.22) * (1 + w.glow * 0.18), c: prism(pal, w.k), open: clear(q.x, q.y) };
  });
  type World = (typeof list)[number];

  const planet = (p: World) => {
    if (p.open < 0.02) return;
    for (let i = 0; i < 34; i++) {
      const a = at(p.r, p.now - p.s - i * 0.024), b = at(p.r, p.now - p.s - (i + 1) * 0.024);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
      ctx.strokeStyle = css(p.c, 0.65 * (1 - i / 34) ** 1.5 * clear(b.x, b.y)); ctx.lineWidth = 2.4 * (1 - i / 34) + 0.4; ctx.stroke();
    }
    ctx.globalAlpha = p.open;
    if (p.glow > 0.01) {
      const g = ctx.createRadialGradient(p.x, p.y, p.rad * 0.8, p.x, p.y, p.rad * 2.4);
      g.addColorStop(0, css(p.c, 0.5 * p.glow)); g.addColorStop(1, css(p.c, 0)); disc(p.x, p.y, p.rad * 2.4, g);
    }
    const d = Math.hypot(cx - p.x, cy - p.y) || 1; // lit from the star
    drawPlanet(view, { ...p, tilt, spin: t * 0.4, light: [(cx - p.x) / d, (cy - p.y) / d] });
    ctx.globalAlpha = 1;
  };

  const depth = (a: World, b: World) => a.z - b.z;
  list.filter(p => p.z < 0).sort(depth).forEach(planet);

  const core = R * 0.2 * (1 + 0.015 * Math.sin(t * 1.6));
  const halo = ctx.createRadialGradient(cx, cy, core * 0.6, cx, cy, core * 3.4);
  halo.addColorStop(0, css(pal.pink, pal.dark ? 0.42 : 0.3)); halo.addColorStop(0.35, css(pal.violet, 0.16)); halo.addColorStop(1, css(pal.violet, 0));
  disc(cx, cy, core * 3.4, halo);
  const body = ctx.createLinearGradient(cx - core, cy - core * 0.6, cx + core, cy + core * 0.6);
  body.addColorStop(0.05, css(pal.pink)); body.addColorStop(0.95, css(pal.teal));
  disc(cx, cy, core, body);
  for (const [x, y, z] of DOTS) {
    const c = Math.cos(t * 0.25), s = Math.sin(t * 0.25), depth = z * c + x * s;
    if (depth > 0.02) disc(cx + (x * c - z * s) * core * 0.97, cy + y * core * 0.97, 0.7 + depth * 1.1, css(WHITE, 0.15 + 0.6 * depth));
  }

  list.filter(p => p.z >= 0).sort(depth).forEach(planet);

  for (const p of list) {
    const far = Math.hypot(p.x - cx, p.y - cy), hidden = p.z < 0 && far < core;
    const nameY = p.y + p.box / 2 + 9;
    const cover = p.z < 0 ? clamp((core * 1.25 - Math.hypot(p.x - cx, nameY - cy)) / (core * 0.4), 0, 1) : 0;
    const shift = clamp(p.x, p.half + 10, W - p.half - 10) - p.x;
    const open = Math.min(clear(p.x + shift - p.half, nameY), clear(p.x, nameY), clear(p.x + shift + p.half, nameY));
    p.el.style.transform = `translate(-50%) translate(${p.x.toFixed(1)}px, ${(p.y - p.box / 2).toFixed(1)}px)`;
    p.el.style.zIndex = String(10 + Math.round(p.z * 9));
    p.el.style.pointerEvents = hidden || p.open < 0.3 ? "none" : "";
    p.name.style.transform = `translateX(${shift.toFixed(1)}px)`;
    p.name.style.opacity = ((0.82 + p.z * 0.18) * (1 - cover) * open).toFixed(2);
    spot.set(p.el, [p.x, p.y]);
  }

  // Signals jump from one topic to another.
  for (let j = 0; j < 3; j++) {
    const n = Math.floor(t / 2.6 + j / 3), k = (t / 2.6 + j / 3) % 1;
    const a = list[Math.floor(seeded(n * 3 + j) * list.length)], b = list[Math.floor(seeded(n * 5 + j + 9) * list.length)];
    if (a === b) continue;
    const mid: Point = [(a.x + b.x) / 2, (a.y + b.y) / 2 - R * 0.35];
    for (let i = 0; i < 14; i++) {
      const u = k * 1.25 - i * 0.018; if (u < 0 || u > 1) continue;
      const x = (1 - u) ** 2 * a.x + 2 * u * (1 - u) * mid[0] + u * u * b.x, y = (1 - u) ** 2 * a.y + 2 * u * (1 - u) * mid[1] + u * u * b.y;
      disc(x, y, 2.3 * (1 - i / 16), css(pal.ink, 0.9 * (1 - i / 14) * clear(x, y)));
    }
  }
});

if (scene) {
  const { root, canvas, calm } = scene;
  // A planet under the pointer or in focus waits, so it can be clicked.
  const pick = (el: HTMLElement | null) => { active = el; scene.hold(!!el); };
  for (const { el } of worlds) {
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
