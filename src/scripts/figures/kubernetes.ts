// A sailing ship loaded with containers: "Kubernetes" is Greek for helmsman. Curved sails,
// straight cargo.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, TAU, type RGB } from "../scene";
import { WHITE, ball, fill, glow, sample, stroke, type P3, type V3 } from "../flow";
import { AHEAD, sea } from "../sea";

const HALF = 5.2, BEAM = 1.25, BRACE = 0.62; // how far the yards are turned to show the sails
const SIDE: V3 = [-AHEAD[2], 0, AHEAD[0]];   // starboard, the near side
// Masts from stern to bow: place, and for each sail its foot, head, and half width
const MASTS = [{ l: -2.9, top: 6.6, sails: [[2.75, 4.3, 1.5], [4.3, 5.9, 1.1]] }, { l: -0.1, top: 8, sails: [[2.85, 4.6, 1.95], [4.7, 6.4, 1.5], [6.5, 7.5, 1]] }, { l: 2.7, top: 7, sails: [[2.9, 4.5, 1.65], [4.6, 6.2, 1.2]] }];

// Containers, from stern to bow: place along the deck, and how high each side is stacked
const LONG = 1.12, WIDE = 0.62, TALL = 0.46, CARGO = [[-4.2, 2, 1], [-2.6, 2, 2], [-1.42, 3, 2], [0.2, 3, 3], [1.38, 2, 3]];

const draw: Figure = v => {
  const { t, pal } = v, S = sea(v), X0 = S.x + (S.wide ? 0 : 1), k = S.size * (S.wide ? 1 : 0.8), H = (l: number, u: number) => S.height(X0 + (AHEAD[0] * l + SIDE[0] * u) * k, (AHEAD[2] * l + SIDE[2] * u) * k);
  const bow = (H(5, 0) + H(2.5, 0)) / 2, stern = (H(-5, 0) + H(-2.5, 0)) / 2, heave = (bow + stern) / 2, pitch = ((bow - stern) / 7.5) * 0.9, roll = (H(0, 2) - H(0, -2)) * 0.14 + 0.05 * Math.sin(t * 0.7);
  const P = (l: number, u: number, h: number): P3 => { const L = l - h * pitch, U = u - h * roll; return S.at([X0 + (AHEAD[0] * L + SIDE[0] * U) * k, heave + (h + l * pitch + u * roll) * k, (AHEAD[2] * L + SIDE[2] * U) * k]); };
  const tone = (q: number): RGB => mix(prism(pal, clamp(q, 0, 1)), WHITE, pal.dark ? 0.12 : 0), dim = (q: number, a = 0.96) => css(mix(prism(pal, clamp(q, 0, 1)), pal.paper, pal.dark ? 0.82 : 0.86), a);
  S.rows(200, 0);
  glow(v, P(0, 0, 4), S.unit * 6.5 * k, pal.violet, pal.dark ? 0.4 : 0.22);

  // Hull: b runs from the rail, 0, to the keel, 1.
  const deck = (q: number) => 1.15 + 0.95 * clamp(q, 0, 1) ** 2.4 + 0.75 * clamp(-q, 0, 1) ** 2.2;
  const plank = (b: number, side: number) => sample(40, a => { const q = a * 2 - 1, w = BEAM * (1 - clamp((q + 0.1) / 1.1, 0, 1) ** 2.6) * (1 - 0.3 * clamp(-q, 0, 1) ** 3) * Math.cos(b * 1.35) ** 0.6; return P(q * HALF * (1 - b * 0.16 * (q > 0 ? 1 : 0.5)), side * w, deck(q) - b * (deck(q) + 0.9)); });
  const hull: RGB = pal.dark ? [30, 29, 48] : [52, 49, 78];
  const shell = (side: number) => {
    fill(v, [...plank(0, side), ...plank(1, side).reverse()], css(side > 0 ? hull : mix(hull, pal.shade, 0.4)));
    fill(v, [...plank(0.52, side), ...plank(1, side).reverse()], css(mix(pal.pink, pal.shade, side > 0 ? 0.22 : 0.5)));
    for (const j of [0.13, 0.26, 0.39]) stroke(v, plank(j, side), css(mix(hull, WHITE, 0.3), 0.55), 1);
    const rail = plank(0, side); for (let i = 0; i < 40; i += 4) stroke(v, rail.slice(i, i + 5), css(tone(1 - i / 40)), 2.6);
  };
  shell(-1); fill(v, [...plank(0, -1), ...plank(0, 1).reverse()], css(mix(hull, WHITE, 0.14))); stroke(v, plank(0, -1), css(tone(0.5), 0.9), 1.6);

  const spar = P(HALF + 2, 0, 3.1); stroke(v, [P(HALF - 0.4, 0, 2), spar], css(tone(0)), 2.4);
  const box = (l: number, u: number, h: number, c: RGB) => {
    const L = l + LONG, U = u + WIDE, T = h + TALL - 0.03, face = (pts: P3[], k: RGB) => { fill(v, pts, css(k)); stroke(v, pts, css(pal.shade, 0.55), 0.8, true); };
    face([P(l, u, T), P(L, u, T), P(L, U, T), P(l, U, T)], mix(c, WHITE, 0.3)); face([P(L, u, h), P(L, U, h), P(L, U, T), P(L, u, T)], mix(c, pal.shade, 0.42)); face([P(l, U, h), P(L, U, h), P(L, U, T), P(l, U, T)], c);
    if (S.wide) for (let i = 1; i < 7; i++) { const q = l + (LONG * i) / 7; stroke(v, [P(q, U, h + 0.06), P(q, U, T - 0.06)], css(pal.shade, 0.25), 0.8); }
  };
  const cargo = (side: number) => CARGO.forEach(([l, far, near], i) => { for (let n = 0; n < (side > 0 ? near : far); n++) { const c = (i * 3 + n * 2 + (side > 0 ? 1 : 0)) % 7; box(l, side > 0 ? 0.06 : -0.68, deck((l + LONG / 2) / HALF) + 0.04 + n * TALL, c === 3 ? (pal.dark ? pal.ink : WHITE) : mix(prism(pal, [0, 0.9, 0.5, 0, 0.15, 1, 0.7][c]), pal.shade, 0.06)); } });
  cargo(-1);
  MASTS.forEach(({ l, top, sails }, m) => {
    stroke(v, [P(l, 0, 1.1), P(l, 0, top)], css(tone(0.6 - m * 0.25)), 2.4);
    sails.forEach(([foot, head, wide], n) => {
      const fillUp = 1 + 0.09 * Math.sin(t * 1.3 - m * 0.8 - n * 0.5), skin = (a: number, b: number): P3 => { // a across, b from foot to head
        const w = wide * (1 - 0.22 * b), belly = (1 - a * a * 0.85) * Math.sin(Math.PI * (0.12 + b * 0.8)) * 1.15 * fillUp + 0.035 * Math.sin(a * 5 + t * 3 + b * 4), c = a * w;
        return P(l + 0.12 + belly - c * Math.sin(BRACE), c * Math.cos(BRACE) + belly * 0.12, foot + (head - foot) * b + (1 - b) * 0.24 * (1 - a * a) ); };
      const edge = [...sample(16, q => skin(q * 2 - 1, 0)), ...sample(12, q => skin(1, q)), ...sample(16, q => skin(1 - q * 2, 1)), ...sample(12, q => skin(-1, 1 - q))], c = 0.78 - m * 0.33 + n * 0.06;
      fill(v, edge, dim(c, 0.9)); for (let j = 1; j < 12; j++) stroke(v, sample(20, q => skin(q * 2 - 1, j / 12)), css(tone(c + (j / 12 - 0.5) * 0.25), 0.7), 1.2); stroke(v, edge, css(tone(c)), 2, true);
    });
    const tip = P(l, 0, top), flag = sample(14, q => { const p = P(l + q * 1.1, 0, top - 0.16 + 0.14 * Math.sin(q * 6 - t * 5) * q); return p; }); stroke(v, flag, css(pal.pink), 2.6); ball(v, tip, 2.6, pal.pink);
  });
  // Jibs, from the bowsprit to the front mast
  for (const [foot, head] of [[HALF + 1.7, 6.6], [HALF + 0.5, 5.4]]) {
    const A = [foot, 2.95], B = [2.85, head], C = [3.3, 2.5], jib = (a: number, b: number) => { const q = [0, 1].map(i => A[i] * (1 - a) + (B[i] * b + C[i] * (1 - b)) * a); return P(q[0], Math.sin(a * Math.PI) * 0.5 + 0.25 * Math.sin(b * Math.PI) * a, q[1]); };
    fill(v, [...sample(14, a => jib(a, 0)), ...sample(10, b => jib(1, b)), ...sample(14, a => jib(1 - a, 1))], dim(0.05, 0.85)); for (let j = 0; j <= 7; j++) stroke(v, sample(14, a => jib(a, j / 7)), css(tone(0.05 + j * 0.03), j % 7 ? 0.65 : 1), j % 7 ? 1.1 : 1.7);
  }
  cargo(1); shell(1);
  S.rows(-BEAM * 0.9 * k, -200);
  // Foam opening from the bow
  for (const side of [-1, 1]) for (let r = 0; r < 4; r++) stroke(v, sample(20, q => { const l = HALF * 0.86 - q * (9 - r), u = side * (0.15 + q * (1.5 + r * 0.8)), x = X0 + (AHEAD[0] * l + SIDE[0] * u) * k, z = (AHEAD[2] * l + SIDE[2] * u) * k; return S.at([x, S.height(x, z) + 0.06, z]); }), css(pal.dark ? WHITE : pal.violet, 0.5 - r * 0.11), 1.5 - r * 0.2);
  S.quiet();
};
export default draw;
