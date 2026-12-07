import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useEarthTextures } from '../assets'
import { earthMaterial, atmosphereMaterial } from '../shaders'

// Photoreal Earth (NASA Blue Marble + city lights + clouds) used by several chapters.
export default function Globe({ globeRef, phiLength = Math.PI * 2, children, dim = 1 }) {
  const tex = useEarthTextures()
  const mat = useMemo(() => earthMaterial(tex), [tex])
  const atm = useMemo(() => atmosphereMaterial(), [])
  useFrame(({ clock }) => { mat.uniforms.uTime.value = clock.elapsedTime; mat.uniforms.uDim.value = dim })
  return (
    <group ref={globeRef}>
      <mesh material={mat}>
        <sphereGeometry args={[1, 160, 120, 0, phiLength]} />
      </mesh>
      {phiLength >= Math.PI * 2 && (
        <mesh material={atm} scale={1.045}>
          <sphereGeometry args={[1, 96, 64]} />
        </mesh>
      )}
      {children}
    </group>
  )
}
