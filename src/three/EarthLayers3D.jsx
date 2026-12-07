import React, { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import { LAYERS } from '../data/content'
import { makeEarthTexture } from './earthTexture'

// radii (Earth radius = 2). Real proportions except the crust, which is thickened so it can be seen.
const RADII = [2.0, 1.86, 1.09, 0.38]
const PHI_LEN = Math.PI * 1.5
const ANG = [0.95, 0.45, -0.35, -0.9]

function Layer({ i, active, setActive }) {
  const L = LAYERS[i]
  const outer = RADII[i], inner = RADII[i + 1] || 0
  const mat = useRef()
  const faceMat = useRef()
  const base = useMemo(() => new THREE.Color(L.color), [L.color])
  const tex = useMemo(() => (i === 0 ? makeEarthTexture({ w: 2048 }) : null), [i])
  useEffect(() => () => tex?.dispose(), [tex])
  useFrame((_, dt) => {
    const on = active === L.key, any = active != null
    const target = on ? 0.55 : 0
    for (const m of [mat.current, faceMat.current]) {
      if (!m) continue
      m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, target, 5, dt)
      const dim = any && !on ? 0.55 : 1
      m.opacity = THREE.MathUtils.damp(m.opacity, dim, 5, dt)
    }
  })
  const select = (e) => { e.stopPropagation(); setActive(L.key) }
  const over = (e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }
  const out = () => { document.body.style.cursor = '' }
  const mid = (outer + inner) / 2
  return (
    <group>
      <mesh onClick={select} onPointerOver={over} onPointerOut={out}>
        <sphereGeometry args={[outer, 96, 64, 0, PHI_LEN]} />
        <meshStandardMaterial ref={mat} map={tex} color={tex ? '#ffffff' : base} emissive={base} emissiveIntensity={0} roughness={0.75} transparent side={THREE.FrontSide} />
      </mesh>
      {[0, PHI_LEN].map((phi, k) => (
        <mesh key={k} rotation={[0, Math.PI + phi, 0]} onClick={select} onPointerOver={over} onPointerOut={out}>
          <ringGeometry args={[inner, outer, 96, 1, -Math.PI / 2, Math.PI]} />
          <meshStandardMaterial ref={k === 0 ? faceMat : undefined} color={base} emissive={base} emissiveIntensity={0} roughness={0.6} side={THREE.DoubleSide} transparent />
        </mesh>
      ))}
      <Html position={[-Math.cos(ANG[i]) * mid, Math.sin(ANG[i]) * mid, 0.02]} center zIndexRange={[20, 0]}>
        <button className={`layer-tag ${active === L.key ? 'on' : ''}`} onClick={() => setActive(L.key)}>{L.name}</button>
      </Html>
    </group>
  )
}

export default function EarthLayers3D({ active, setActive }) {
  const g = useRef()
  useFrame(({ clock }) => { if (g.current) g.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.04 })
  return (
    <>
      <ambientLight intensity={0.75} color="#fff4f8" />
      <directionalLight position={[3, 4, 5]} intensity={1.5} />
      <directionalLight position={[-4, -2, -3]} intensity={0.5} color="#cbbcf1" />
      <pointLight position={[0, 0, 0.6]} intensity={active === 'inner' || active === 'outer' ? 3 : 1.2} color="#ffb48a" distance={3} />
      <group ref={g} rotation={[0.28, Math.PI * 0.75 + 0.35, 0]}>
        {LAYERS.map((_, i) => <Layer key={i} i={i} active={active} setActive={setActive} />)}
      </group>
      <OrbitControls enablePan={false} minDistance={3.6} maxDistance={9} rotateSpeed={0.6} enableDamping />
    </>
  )
}
