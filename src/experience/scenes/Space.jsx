import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import Globe from './Globe'
import { latLonToVec3 } from '../assets'
import { S, smooth, lerp } from '../store'

const MAYON = latLonToVec3(13.2572, 123.6856).normalize()
const ARABIA = latLonToVec3(24, 45).normalize()

// Hero (slow orbit in space) and the dive toward the Philippines before the volcano chapter.
export default function Space() {
  const g = useRef()
  const { camera } = useThree()
  const qTarget = useMemo(() => new THREE.Quaternion(), [])
  const q1 = useMemo(() => new THREE.Quaternion().setFromUnitVectors(ARABIA, new THREE.Vector3(0.25, 0.2, 1).normalize()), [])
  const q2 = useMemo(() => new THREE.Quaternion().setFromUnitVectors(MAYON, new THREE.Vector3(0, 0, 1)), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }, dt) => {
    const p = S.sp
    const t = clock.elapsedTime
    let dist, ox, oy
    if (S.chapter === 'dive') {
      const k = smooth(0, 1, p)
      qTarget.copy(q1).slerp(q2, smooth(0, 0.55, p))
      dist = lerp(3.6, 1.08, Math.pow(k, 1.4))
      ox = lerp(-0.9, 0, k); oy = 0
    } else {
      // hero: earth drifting, user drag spins it
      qTarget.copy(q1)
      const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), t * 0.03 + S.yaw)
      qTarget.premultiply(spin)
      dist = lerp(3.3, 2.7, p)
      ox = S.mobile ? 0 : 0.95; oy = S.mobile ? -0.55 : 0
    }
    if (g.current) g.current.quaternion.slerp(qTarget, 1 - Math.exp(-dt * 3))
    camera.position.x = THREE.MathUtils.damp(camera.position.x, ox + S.pointer.x * 0.08, 3, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, oy + S.pointer.y * 0.06, 3, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, dist, 3, dt)
    look.set(camera.position.x * (S.chapter === 'dive' ? 1 : 0.0) + (S.chapter === 'dive' ? 0 : ox), oy, 0)
    camera.lookAt(look)
  })
  return (
    <>
      <color attach="background" args={['#050506']} />
      <Stars radius={60} depth={40} count={4000} factor={2.2} saturation={0} fade speed={0.3} />
      <Globe globeRef={g} />
    </>
  )
}
