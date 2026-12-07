import React, { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import VolcanoBody, { Ground } from './VolcanoBody'

// Hero scene: the volcano turns gently toward the mouse/finger.
function Rig({ children }) {
  const g = useRef()
  useFrame(({ pointer, clock, camera }, dt) => {
    if (!g.current) return
    const t = clock.elapsedTime
    const ty = pointer.x * 0.55 + t * 0.06
    const tx = -pointer.y * 0.12
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, ty, 2.2, dt)
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, tx, 2.2, dt)
    g.current.position.y = Math.sin(t * 0.6) * 0.04 - 0.9
    camera.lookAt(0, 0.35, 0)
  })
  return <group ref={g}>{children}</group>
}

export default function HeroVolcano() {
  return (
    <>
      <fog attach="fog" args={['#fff4f8', 9, 18]} />
      <hemisphereLight args={['#ffffff', '#f2c9da', 1.1]} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} color="#fff6f2" />
      <directionalLight position={[-5, 3, -4]} intensity={0.7} color="#cbbcf1" />
      <Rig>
        <VolcanoBody type="hero" />
        <Ground radius={4.6} color="#fbe4ee" />
      </Rig>
    </>
  )
}
