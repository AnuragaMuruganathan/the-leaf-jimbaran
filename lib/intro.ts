/* Lets the hero wait for the intro, and tells it where the logo leaf is on screen. */
export type Box = { x: number; y: number; w: number; h: number };
let opened = false;
let box: Box | null = null;
const waiting = new Set<(b: Box | null) => void>();

export function onOpen(fn: (b: Box | null) => void) {
  if (opened) { fn(null); return () => {}; }
  waiting.add(fn);
  return () => { waiting.delete(fn); };
}
export function open(b: Box | null) {
  if (opened) return;
  opened = true; box = b;
  waiting.forEach((f) => f(box));
  waiting.clear();
}
