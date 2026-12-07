import * as THREE from 'three'
import { fbm, smoothstep, lerp } from './noise'

// smooth bell-shaped profile that reaches 0 at rMax
function bell(w, k, rMax) {
  const f = (r) => 1 / (1 + Math.pow(r / w, k))
  const f0 = f(0), fm = f(rMax)
  return (r) => Math.max(0, (f(r) - fm) / (f0 - fm))
}

const PROFILES = {
  // graceful stratovolcano used in the hero
  hero: { R: 3.4, H: 2.2, crater: 0.34, depth: 0.3, rough: 0.06, h: bell(1.25, 2.3, 4.0) },
  shield: { R: 3.4, H: 0.85, crater: 0.32, depth: 0.08, rough: 0.035,
    h: (r) => Math.pow(Math.max(0, 1 - Math.pow(r / 3.4, 1.6)), 1.1) },
  cinder: { R: 2.2, H: 1.25, crater: 0.55, depth: 0.42, rough: 0.05,
    h: (r) => r < 2.0 ? 1 - r / 2.0 * 0.96 : Math.max(0, 0.04 * (1 - (r - 2.0) / 0.2)) },
  composite: { R: 3.2, H: 2.3, crater: 0.24, depth: 0.18, rough: 0.05, h: bell(1.05, 2.1, 3.78) },
}

const PALETTES = {
  hero: ['#f7e1ea', '#dca2bd', '#9c6590', '#6e4268'],
  shield: ['#f6e3ec', '#d9a9c2', '#a8789e', '#7a5379'],
  cinder: ['#efdce6', '#a98aa3', '#6d556b', '#4e3d4f'],
  composite: ['#f6e2eb', '#d8a4bf', '#a06a95', '#6f4569'],
}

export function surfaceHeight(type, r, a) {
  const p = PROFILES[type]
  let base = p.h(Math.max(r, p.crater)) * p.H
  if (r < p.crater) {
    const t = r / p.crater
    base -= p.depth * (1 - t * t)
  }
  // radial gullies + texture, fading toward the summit and edge
  const gully = fbm(Math.cos(a) * 3 + r * 0.6, Math.sin(a) * 3 + r * 0.6, 4)
  const ridges = Math.abs(fbm(a * 4.0, r * 1.4, 3))
  const w = smoothstep(p.crater * 0.9, p.crater * 1.6, r) * (1 - smoothstep(p.R * 0.8, p.R, r))
  return base + (gully * 0.6 + ridges * 0.8) * p.rough * w * (1 + base * 0.4)
}

export function buildVolcano(type = 'hero', rings = 90, segs = 160) {
  const p = PROFILES[type]
  const pal = PALETTES[type].map((c) => new THREE.Color(c))
  const positions = [], colors = [], indices = []
  const c = new THREE.Color()
  for (let i = 0; i <= rings; i++) {
    const t = i / rings
    const r = Math.pow(t, 1.35) * p.R * 1.18
    for (let j = 0; j <= segs; j++) {
      const a = (j / segs) * Math.PI * 2
      const y = surfaceHeight(type, r, a)
      positions.push(Math.cos(a) * r, y, Math.sin(a) * r)
      const hn = Math.min(1, Math.max(0, y / p.H))
      if (hn < 0.35) c.copy(pal[0]).lerp(pal[1], hn / 0.35)
      else if (hn < 0.75) c.copy(pal[1]).lerp(pal[2], (hn - 0.35) / 0.4)
      else c.copy(pal[2]).lerp(pal[3], (hn - 0.75) / 0.25)
      if (type === 'composite') {
        // visible strata bands of ash and lava layers
        const band = Math.sin(y * 22 + fbm(a * 3, r, 2) * 2) > 0.55 ? 0.1 : 0
        c.offsetHSL(0, -0.05, band)
      }
      const shade = fbm(a * 6, r * 3, 3) * 0.06
      c.offsetHSL(0, 0, shade)
      if (r < p.crater) c.lerp(new THREE.Color('#5a3355'), 0.55)
      colors.push(c.r, c.g, c.b)
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * (segs + 1) + j, b = a + segs + 1
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// Lava stream that follows the slope downhill from the crater rim.
export function lavaPath(type, angle, length = 0.75, seed = 0) {
  const p = PROFILES[type]
  const pts = []
  const n = 40
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const r = lerp(p.crater * 0.95, p.R * length, Math.pow(t, 0.9))
    const a = angle + Math.sin(t * 5 + seed) * 0.08 + fbm(t * 3, seed, 2) * 0.12
    pts.push(new THREE.Vector3(Math.cos(a) * r, surfaceHeight(type, r, a) + 0.012, Math.sin(a) * r))
  }
  return new THREE.CatmullRomCurve3(pts)
}

export const profile = (type) => PROFILES[type]
