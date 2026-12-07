// Shared, mutable scroll/scene state read every frame by the 3D stage (no React re-render per frame).
export const S = {
  scene: 'space',
  chapter: 'home',
  p: 0,          // progress (0..1) through the current chapter
  sp: 0,         // smoothed progress
  fade: 0,       // 0..1 dip-to-dark between scenes
  localFade: 0,
  yaw: 0,        // user drag rotation (radians)
  yawV: 0,
  pointer: { x: 0, y: 0 },
  mobile: false,
}
export const BASE = import.meta.env.BASE_URL
export const asset = (p) => `${BASE}${p}`
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
export const lerp = (a, b, t) => a + (b - a) * t
// progress of sub-range [a,b] inside p
export const range = (p, a, b) => clamp((p - a) / (b - a))
