import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, useLoader } from '@react-three/fiber'
import { Stars, Html } from '@react-three/drei'
import Globe from './Globe'
import { moltenMaterial } from '../shaders'
import { S, asset, smooth, lerp } from '../store'
import { LAYERS } from '../../data/content'

// Radii relative to Earth = 1 (real proportions; the crust is thickened so it can be seen).
const R = [1, 0.955, 0.546, 0.192]
const PHI = Math.PI * 1.5

function Faces({ active }) {
  const [rock, rockN] = useLoader(THREE.TextureLoader, [asset('tex/dark_rock_02_diff.jpg'), asset('tex/dark_rock_02_nor_gl.jpg')])
  rock.colorSpace = THREE.SRGBColorSpace
  const mats = useMemo(() => [null, moltenMaterial(0), moltenMaterial(1), moltenMaterial(2)], [])
  const crustMat = useMemo(() => new THREE.MeshStandardMaterial({ map: rock, normalMap: rockN, roughness: 0.9, side: THREE.DoubleSide, emissive: new THREE.Color('#ff8a4a'), emissiveIntensity: 0 }), [rock, rockN])
  useFrame(({ clock }, dt) => {
    const a = active.current
    mats.forEach((m, i) => {
      if (!m) return
      m.uniforms.uTime.value = clock.elapsedTime
      const on = LAYERS[i].key === a
      m.uniforms.uGlow.value = THREE.MathUtils.damp(m.uniforms.uGlow.value, on ? 1.15 : 0.5, 4, dt)
    })
    crustMat.emissiveIntensity = THREE.MathUtils.damp(crustMat.emissiveIntensity, a === 'crust' ? 0.25 : 0, 4, dt)
  })
  return [0, PHI].map((phi) => (
    <group key={phi} rotation={[0, Math.PI + phi, 0]}>
      {R.map((r, i) => (
        <mesh key={i} material={i === 0 ? crustMat : mats[i]}>
          <ringGeometry args={[R[i + 1] || 0, r, 128, 1, -Math.PI / 2, Math.PI]} />
        </mesh>
      ))}
    </group>
  ))
}

export default function Layers() {
  const { camera } = useThree()
  const g = useRef(), active = useRef('crust'), labels = useRef([])
  const look = useMemo(() => new THREE.Vector3(), [])
  const cur = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }, dt) => {
    const p = S.sp
    const i = Math.min(3, Math.floor(p * 4))
    active.current = LAYERS[i].key
    const open = smooth(0, 0.12, p)
    if (g.current) {
      g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, Math.PI * 0.75 + 0.55 + S.yaw, 3, dt)
      g.current.rotation.x = 0.22
    }
    // camera pushes deeper as we go inward
    const mid = (R[i] + (R[i + 1] || 0)) / 2
    const dist = lerp(5.2, [4.3, 3.9, 3.3, 2.7][i], open)
    look.set(S.mobile ? 0 : 0.7, S.mobile ? -0.45 : 0, 0)
    camera.position.lerp(new THREE.Vector3((S.mobile ? 0 : 0.7) + S.pointer.x * 0.05, 0.25 + S.pointer.y * 0.05 + (S.mobile ? -0.35 : 0), dist), 1 - Math.exp(-dt * 2.5))
    cur.lerp(look, 1 - Math.exp(-dt * 2.5))
    camera.lookAt(cur)
    labels.current.forEach((el, k) => { if (el) el.style.opacity = k === i ? 1 : 0.35 })
  })
  return (
    <>
      <color attach="background" args={['#070606']} />
      <Stars radius={60} depth={40} count={3000} factor={2} saturation={0} fade speed={0.2} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 2, 4]} intensity={2} />
      <group ref={g}>
        <Globe phiLength={PHI} />
        <Faces active={active} />
        {LAYERS.map((L, k) => {
          const mid = (R[k] + (R[k + 1] || 0)) / 2
          const a = [0.95, 0.45, -0.25, -0.9][k]
          return (
            <Html key={L.key} position={[-Math.cos(a) * mid, Math.sin(a) * mid, 0.01]} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
              <span ref={(el) => (labels.current[k] = el)} className="scene-label">{L.name}</span>
            </Html>
          )
        })}
      </group>
    </>
  )
}
