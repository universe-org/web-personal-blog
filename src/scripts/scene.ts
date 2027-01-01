// Shared by the animated headers: canvas size, palette per theme, pause button,
// and the rules that stop the motion (off screen, paused, reduced motion).
export type RGB = [number, number, number];
export type Point = [number, number];
export interface Palette { dark: boolean; pink: RGB; violet: RGB; teal: RGB; ink: RGB; paper: RGB; shade: RGB }
export interface View {
  ctx: CanvasRenderingContext2D; W: number; H: number; t: number;
  /** Pointer position, -0.5 to 0.5. */
  mx: number;
  pal: Palette; labels: string[];
  /** Where the header's text ends, from the left. */
  free: number;
  /** The pause button, to keep the drawing away from it. */
  pause: DOMRect;
  /** Not animating: each call draws the final state. */
  still: boolean;
  /** 1 in open space, down to 0 behind the header's text. */
  clear: (x: number, y: number) => number;
}

export const TAU = Math.PI * 2;
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
export const mix = (a: RGB, b: RGB, k: number) => a.map((n, i) => n + (b[i] - n) * k) as RGB;
export const css = (c: RGB, a = 1) => `rgba(${c.map(Math.round).join(",")},${a})`;
export const prism = (p: Palette, k: number) => (k < 0.5 ? mix(p.pink, p.violet, k * 2) : mix(p.violet, p.teal, k * 2 - 1));
export const seeded = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

const DARK: Palette = { dark: true, pink: [237, 43, 165], violet: [142, 95, 211], teal: [38, 215, 196], ink: [230, 230, 242], paper: [10, 10, 15], shade: [10, 10, 15] };
const LIGHT: Palette = { dark: false, pink: [237, 43, 165], violet: [142, 95, 211], teal: [18, 179, 163], ink: [43, 41, 64], paper: [247, 246, 251], shade: [28, 26, 46] };

export function label(v: View, text: string, x: number, y: number, o: { size?: number; alpha?: number; align?: CanvasTextAlign } = {}) {
  const { size = 14, alpha = 1, align = "left" } = o, { ctx, pal } = v;
  if (alpha <= 0.01) return;
  ctx.font = `500 ${size}px Sora, system-ui, sans-serif`; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.lineWidth = 5; ctx.strokeStyle = css(pal.paper, 0.75 * alpha); ctx.strokeText(text, x, y);
  ctx.fillStyle = css(pal.ink, alpha); ctx.fillText(text, x, y);
}

export function stage(name: string, paint: (v: View) => void) {
  const root = document.querySelector<HTMLElement>(`[data-scene="${name}"]`);
  const canvas = root?.querySelector("canvas"), button = root?.querySelector("button"), ctx = canvas?.getContext("2d");
  if (!root || !canvas || !button || !ctx) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const labels: string[] = JSON.parse(root.dataset.labels ?? "[]");
  let W = 0, H = 0, t = 20, last = 0, frame = 0, visible = false, paused = calm.matches, mx = 0, aim = 0;
  let text: DOMRect[] = [], free = 0, rate = 1, held = false, pause = new DOMRect();

  const clear = (x: number, y: number) => Math.min(1, ...text.map(r =>
    Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)) / 36));
  const draw = () => {
    ctx.clearRect(0, 0, W, H); ctx.lineJoin = ctx.lineCap = "round";
    paint({ ctx, W, H, t, mx, labels, pause, free, still: paused || !visible, clear, pal: document.documentElement.classList.contains("dark") ? DARK : LIGHT });
  };
  const resize = () => {
    const box = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    W = box.width; H = box.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const area = (e: Element | Range) => { const r = e.getBoundingClientRect(); return new DOMRect(r.x - box.x, r.y - box.y, r.width, r.height); };
    const words = (e: Element) => { const r = document.createRange(); r.selectNodeContents(e); return area(r); }; // the box of a block can be wider
    const all = (q: string) => [...root.parentElement!.querySelectorAll(q)];
    text = [...all("h1, .lede").map(words), ...all(".btn, .latest").map(area)]; free = Math.max(0, ...text.map(r => r.right));
    pause = area(button); text.push(pause, ...all(".hint, .back").map(area));
    draw();
  };
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    rate += ((held ? 0 : 1) - rate) * 0.2; t += dt * rate; if (!held) mx += (aim - mx) * 0.05;
    draw(); frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    button.textContent = (paused ? button.dataset.play : button.dataset.pause) ?? "";
    if (visible && !paused) { last = performance.now(); frame = requestAnimationFrame(tick); } else draw();
  };

  root.classList.add("is-live"); button.hidden = false;
  button.addEventListener("click", () => { paused = !paused; sync(); });
  calm.addEventListener("change", () => { paused = calm.matches; sync(); });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(root);
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ["class"] });
  document.fonts.ready.then(resize);
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", e => { aim = e.clientX / innerWidth - 0.5; }, { passive: true });
  return { root, canvas, calm, hold(on: boolean) { held = on; if (!visible || paused) draw(); } };
}
