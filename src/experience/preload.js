import * as THREE from 'three'
import { asset } from './store'
import { loadTerrain } from './terrain'

// Every image loaded once stays in memory, so scenes open instantly later.
THREE.Cache.enabled = true

const FIRST = ['tex/earth_atmos_2048.jpg', 'tex/earth_lights.jpg', 'tex/earth_specular_2048.jpg', 'tex/earth_clouds.jpg']
const NEXT = [
  'tex/dark_rock_02_diff.jpg', 'tex/dark_rock_02_nor_gl.jpg', 'terrain/mayon.jpg', 'terrain/mayon_lava.png',
  'terrain/maunaloa.jpg', 'terrain/spcrater.jpg', 'terrain/fuji.jpg',
  'tex/cliff_side_diff.jpg', 'tex/cliff_side_nor_gl.jpg', 'tex/aerial_rocks_02_diff.jpg', 'tex/aerial_rocks_02_nor_gl.jpg',
]
const loader = new THREE.ImageLoader()
const listeners = new Set()
export const progress = { done: 0, total: FIRST.length, ready: false }
const emit = () => listeners.forEach((f) => f({ ...progress }))
export const onProgress = (f) => { listeners.add(f); f({ ...progress }); return () => listeners.delete(f) }

const load = (p) => new Promise((res) => loader.load(asset(p), res, undefined, res))

let started = false
export function startPreload() {
  if (started) return; started = true
  Promise.all(FIRST.map((p) => load(p).then(() => { progress.done++; emit() }))).then(() => {
    progress.ready = true; emit()
    // the rest streams in the background, a few at a time, in the order the story needs them
    loadTerrain('mayon')
    let i = 0
    const next = () => { if (i >= NEXT.length) return; const p = NEXT[i++]; load(p).then(next) }
    for (let k = 0; k < 4; k++) next()
    setTimeout(() => ['maunaloa', 'spcrater', 'fuji'].forEach(loadTerrain), 800)
  })
  setTimeout(() => { if (!progress.ready) { progress.ready = true; emit() } }, 9000) // never block forever
}
