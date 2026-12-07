import * as THREE from 'three'
import { asset } from './store'

const cache = {}
// Loads a real DEM (16-bit heights) + metadata and builds a displaced plane.
export function loadTerrain(name) {
  if (cache[name]) return cache[name]
  const p = Promise.all([
    fetch(asset(`terrain/${name}.json`)).then((r) => r.json()),
    fetch(asset(`terrain/${name}.bin`)).then((r) => r.arrayBuffer()),
  ]).then(([meta, buf]) => ({ meta, h: new Uint16Array(buf) }))
  cache[name] = p
  return p
}

// worldWidth = scene units across the whole tile; exaggeration multiplies true height.
export function buildTerrainGeometry({ meta, h }, { worldWidth = 10, exaggeration = 1.2, step = 1 } = {}) {
  const N = meta.size
  const n = Math.floor((N - 1) / step) + 1
  const g = new THREE.PlaneGeometry(worldWidth, worldWidth, n - 1, n - 1)
  g.rotateX(-Math.PI / 2)
  const pos = g.attributes.position
  const metersPerUnit = meta.widthMeters / worldWidth
  const span = meta.maxElev - meta.minElev
  const base = Math.max(0, meta.minElev)
  const heights = new Float32Array(n * n)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const v = h[(j * step) * N + i * step] / 65535
    const elev = meta.minElev + v * span
    const y = (Math.max(elev - base, -30) / metersPerUnit) * exaggeration
    heights[j * n + i] = y
    pos.setY(j * n + i, y)
  }
  g.computeVertexNormals()
  g.userData = { n, heights, worldWidth, metersPerUnit, exaggeration, meta }
  return g
}

// height at world (x,z) by bilinear sampling of the built geometry
export function heightAt(g, x, z) {
  const { n, heights, worldWidth } = g.userData
  const fx = (x / worldWidth + 0.5) * (n - 1), fz = (z / worldWidth + 0.5) * (n - 1)
  const i = Math.max(0, Math.min(n - 2, Math.floor(fx))), j = Math.max(0, Math.min(n - 2, Math.floor(fz)))
  const u = fx - i, v = fz - j
  const a = heights[j * n + i], b = heights[j * n + i + 1], c = heights[(j + 1) * n + i], d = heights[(j + 1) * n + i + 1]
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
}
