import * as THREE from 'three'
import { useLoader } from '@react-three/fiber'
import { asset } from './store'

const tl = () => new THREE.TextureLoader()
export const EARTH = ['tex/earth_atmos_2048.jpg', 'tex/earth_lights_2048.png', 'tex/earth_specular_2048.jpg', 'tex/earth_clouds.jpg'].map(asset)

export function useEarthTextures() {
  const [day, night, spec, clouds] = useLoader(THREE.TextureLoader, EARTH)
  day.colorSpace = THREE.SRGBColorSpace
  night.colorSpace = THREE.SRGBColorSpace
  for (const t of [day, night, spec, clouds]) t.anisotropy = 8
  return { day, night, spec, clouds }
}

export function latLonToVec3(lat, lon, r = 1) {
  const phi = (lon + 180) * Math.PI / 180
  const theta = (90 - lat) * Math.PI / 180
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(theta), r * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta))
}

export function preloadAll() {
  useLoader.preload(THREE.TextureLoader, EARTH)
}
export { tl }
