import * as THREE from 'three'
import { feature } from 'topojson-client'
import land110 from 'world-atlas/land-110m.json'
import steps from '../data/plateSteps.json'

let landGeo
const getLand = () => (landGeo ||= feature(land110, land110.objects.land))

function drawRings(g, W, H, geom) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
  g.beginPath()
  for (const poly of polys) for (const ring of poly) {
    let prevX = null
    ring.forEach(([lon, lat], i) => {
      const x = ((lon + 180) / 360) * W, y = ((90 - lat) / 180) * H
      if (i === 0 || (prevX !== null && Math.abs(x - prevX) > W / 2)) g.moveTo(x, y)
      else g.lineTo(x, y)
      prevX = x
    })
    g.closePath()
  }
}

export const BOUNDARY_COLORS = ['#d8608f', '#8f73d6', '#e39a2d']

// Equirectangular texture: pastel ocean, pink continents, optional plate boundaries.
export function makeEarthTexture({ w = 2048, ocean = '#e7defa', land = '#f6c3d6', coast = '#e59ab9', boundaries = false, only = -1 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = w / 2
  const g = c.getContext('2d')
  const W = c.width, H = c.height
  const grd = g.createLinearGradient(0, 0, 0, H)
  grd.addColorStop(0, '#f3eefd'); grd.addColorStop(0.5, ocean); grd.addColorStop(1, '#f3eefd')
  g.fillStyle = grd; g.fillRect(0, 0, W, H)
  // graticule
  g.strokeStyle = 'rgba(154,131,217,.18)'; g.lineWidth = 1
  for (let lon = -180; lon <= 180; lon += 30) { const x = ((lon + 180) / 360) * W; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
  for (let lat = -60; lat <= 60; lat += 30) { const y = ((90 - lat) / 180) * H; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }
  const fc = getLand()
  g.fillStyle = land; g.strokeStyle = coast; g.lineWidth = W / 1400
  for (const f of fc.features) { drawRings(g, W, H, f.geometry); g.fill('evenodd'); g.stroke() }
  if (boundaries) {
    g.lineCap = 'round'
    steps.forEach((arr, cls) => {
      if (only >= 0 && only !== cls) { g.globalAlpha = 0.25 } else g.globalAlpha = 1
      g.strokeStyle = BOUNDARY_COLORS[cls]; g.lineWidth = W / (only === cls ? 420 : 620)
      g.beginPath()
      for (let i = 0; i < arr.length; i += 4) {
        const x1 = ((arr[i] + 180) / 360) * W, y1 = ((90 - arr[i + 1]) / 180) * H
        const x2 = ((arr[i + 2] + 180) / 360) * W, y2 = ((90 - arr[i + 3]) / 180) * H
        if (Math.abs(x1 - x2) > W / 2) continue
        g.moveTo(x1, y1); g.lineTo(x2, y2)
      }
      g.stroke()
    })
    g.globalAlpha = 1
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

// lat/lon -> point on a sphere matching three's SphereGeometry UV mapping
export function latLonToVec3(lat, lon, r) {
  const phi = (lon + 180) * Math.PI / 180
  const theta = (90 - lat) * Math.PI / 180
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(theta), r * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta))
}
