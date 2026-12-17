/* The logo's leaf silhouette as a clip-path that can morph into a full rectangle. */
const N = 72;
type P = [number, number];

// Half-width of the leaf at height v (0 = tip, 1 = stem), shaped after the logo.
const half = (v: number) =>
  v < 0.62
    ? 43 * Math.pow(Math.sin((v / 0.62) * Math.PI * 0.5), 1.55)
    : 43 * Math.pow(Math.cos(((v - 0.62) / 0.38) * Math.PI * 0.5), 0.72);

const leaf: P[] = Array.from({ length: N }, (_, i) => {
  const k = i / N;
  const right = k <= 0.5;
  const v = right ? k * 2 : 2 - k * 2;
  return [50 + (right ? 1 : -1) * half(v), 2 + v * 96] as P;
});

const rect: P[] = leaf.map(([x, y]) => {
  const dx = x - 50 || 1e-4;
  const dy = y - 50 || 1e-4;
  const s = Math.min(50 / Math.abs(dx), 50 / Math.abs(dy));
  return [50 + dx * s, 50 + dy * s] as P;
});
// Make sure the four corners are real points so the final frame is a clean rectangle.
([[100, 0], [100, 100], [0, 100], [0, 0]] as P[]).forEach((c) => {
  let best = 0;
  let d = 1e9;
  rect.forEach((p, i) => {
    const q = Math.hypot(p[0] - c[0], p[1] - c[1]);
    if (q < d) { d = q; best = i; }
  });
  rect[best] = c;
});

export function leafClip(t: number) {
  if (t >= 0.999) return "none";
  return `polygon(${leaf
    .map(([x, y], i) => `${(x + (rect[i][0] - x) * t).toFixed(2)}% ${(y + (rect[i][1] - y) * t).toFixed(2)}%`)
    .join(",")})`;
}
