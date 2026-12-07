import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, useLoader } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import { loadTerrain, buildTerrainGeometry, heightAt } from '../terrain'
import { S, asset, lerp, clamp } from '../store'

// Real volcanoes for each shape: Mauna Loa (shield), SP Crater (cinder cone), Mount Fuji (composite).
const LIST = [
  { name: 'maunaloa', ex: 2.2, dist: 9.5, el: 0.42 },
  { name: 'spcrater', ex: 1.6, dist: 6.2, el: 0.5 },
  { name: 'fuji', ex: 1.35, dist: 7.6, el: 0.36 },
]

function Terrain({ cfg, visible }) {
  const [data, setData] = useState(null)
  useEffect(() => { loadTerrain(cfg.name).then(setData) }, [cfg.name])
  const map = useLoader(THREE.TextureLoader, asset(`terrain/${cfg.name}.jpg`))
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
  const geo = useMemo(() => data && buildTerrainGeometry(data, { worldWidth: 10, exaggeration: cfg.ex, step: S.mobile ? 2 : 1 }), [data, cfg.ex])
  if (!geo) return null
  return (
    <group visible={visible}>
      <mesh geometry={geo}>
        <meshStandardMaterial map={map} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <ringGeometry args={[4.9, 60, 64]} />
        <meshStandardMaterial color={cfg.name === 'spcrater' ? '#8f7b5f' : cfg.name === 'maunaloa' ? '#18324a' : '#33422d'} roughness={1} />
      </mesh>
    </group>
  )
}

export default function Types() {
  const { camera } = useThree()
  const [idx, setIdx] = useState(0)
  const look = useMemo(() => new THREE.Vector3(0, 0.3, 0), [])
  const target = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }, dt) => {
    const p = S.sp
    const i = Math.min(2, Math.floor(p * 3))
    if (i !== idx) setIdx(i)
    // dip to dark between the three volcanoes
    const local = (p * 3) % 1
    S.localFade = i < 2 ? clamp((local - 0.9) / 0.1) : 0
    if (i > 0) S.localFade = Math.max(S.localFade, 1 - clamp(local / 0.08))
    const c = LIST[i]
    const az = 0.7 + local * 1.4 + S.yaw + clock.elapsedTime * 0.02
    target.set(Math.cos(az) * Math.cos(c.el) * c.dist, Math.sin(c.el) * c.dist, Math.sin(az) * Math.cos(c.el) * c.dist)
    camera.position.lerp(target, 1 - Math.exp(-dt * 3))
    camera.lookAt(look)
  })
  useEffect(() => () => { S.localFade = 0 }, [])
  return (
    <>
      <Sky distance={4500} sunPosition={[50, 25, -40]} turbidity={5} rayleigh={1.2} />
      <fog attach="fog" args={['#cfd6dc', 9, 26]} />
      <hemisphereLight args={['#e6edf5', '#3b3328', 0.7]} />
      <directionalLight position={[6, 7, -5]} intensity={2.4} color="#fff1df" />
      {LIST.map((c, i) => <Terrain key={c.name} cfg={c} visible={i === idx} />)}
    </>
  )
}
