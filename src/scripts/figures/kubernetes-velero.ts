// A sailing ship made of curved lines: "Kubernetes" is Greek for helmsman. The lights on
// deck are what it carries.
import type { Figure } from "../topic";
import { clamp, css, mix, prism, TAU, type RGB } from "../scene";
import { WHITE, ball, fill, glow, sample, stroke, type P3, type V3 } from "../flow";
import { AHEAD, sea } from "../sea";

const HALF = 5.2, BEAM = 1.25, BRACE = 0.62; // how far the yards are turned to show the sails
const SIDE: V3 = [-AHEAD[2], 0, AHEAD[0]];   // starboard, the near side
// Masts from stern to bow: place, and for each sail its foot, head, and half width
const MASTS = [{ l: -2.9, top: 6.6, sails: [[2.1, 4.2, 1.5], [4.3, 5.9, 1.1]] }, { l: -0.1, top: 8, sails: [[2.1, 4.5, 1.95], [4.6, 6.4, 1.5], [6.5, 7.5, 1]] }, { l: 2.7, top: 7, sails: [[2.2, 4.4, 1.65], [4.5, 6.2, 1.2]] }];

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
  const shell = (side: number) => { fill(v, [...plank(0, side), ...plank(1, side).reverse()], dim(0.35)); for (let j = 0; j <= 9; j++) { const pts = plank(j / 9, side); for (let i = 0; i < 40; i += 4) stroke(v, pts.slice(i, i + 5), css(tone(1 - i / 40), j ? 0.68 : 1), j ? 1.2 : 2.4); } };
  shell(-1); fill(v, [...plank(0, -1), ...plank(0, 1).reverse()], dim(0.5)); stroke(v, plank(0, -1), css(tone(0.5), 0.9), 1.6);

  const spar = P(HALF + 2, 0, 3.1); stroke(v, [P(HALF - 0.4, 0, 2), spar], css(tone(0)), 2.4);
  const cargo = (side: number) => { for (let i = 0; i < 9; i++) { const l = -3.9 + i * 0.95, p = P(l, side * 0.55, deck(l / HALF) + 0.22 + 0.05 * Math.sin(t * 2 + i)), c = i % 3 ? pal.teal : pal.pink; glow(v, p, S.unit * 0.55 * k, c, 0.45); ball(v, p, S.unit * 0.2 * k, c); } };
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
