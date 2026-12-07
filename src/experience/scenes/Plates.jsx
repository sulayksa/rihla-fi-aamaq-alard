import React, { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Stars, Html } from '@react-three/drei'
import Globe from './Globe'
import { latLonToVec3 } from '../assets'
import steps from '../../data/plateSteps.json'
import { S, lerp } from '../store'

export const BCOL = ['#ff6a3d', '#ffd166', '#7fd1ff']
// Each step looks at a real place: overview, Arabian plate, Red Sea / Mid-Atlantic, Andes, San Andreas.
const VIEWS = [
  { lat: 10, lon: 20, d: 3.1, only: -1 },
  { lat: 0, lon: -150, d: 3.0, only: -1 },
  { lat: 22, lon: 44, d: 2.2, only: -1, label: 'arabia' },
  { lat: 18, lon: 38, d: 1.9, only: 0 },
  { lat: -18, lon: -72, d: 2.0, only: 1 },
  { lat: 36, lon: -121, d: 1.75, only: 2 },
]
const PLACES = [
  { k: 'arabia', name: 'الصفيحة العربية', lat: 23, lon: 46 },
  { k: 'red', name: 'البحر الأحمر — حدود متباعدة', lat: 20, lon: 38.5 },
  { k: 'andes', name: 'جبال الأنديز — حدود متقاربة', lat: -18, lon: -70 },
  { k: 'sa', name: 'صدع سان أندرياس — حدود انزلاقية', lat: 36, lon: -120.5 },
]

function Boundaries({ only }) {
  const lines = useMemo(() => steps.map((arr, cls) => {
    const pts = []
    for (let i = 0; i < arr.length; i += 4) {
      if (Math.abs(arr[i] - arr[i + 2]) > 180) continue
      pts.push(latLonToVec3(arr[i + 1], arr[i], 1.004), latLonToVec3(arr[i + 3], arr[i + 2], 1.004))
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts)
    const m = new THREE.LineBasicMaterial({ color: new THREE.Color(BCOL[cls]).multiplyScalar(1.6), transparent: true, toneMapped: false })
    return new THREE.LineSegments(g, m)
  }), [])
  useFrame((_, dt) => {
    lines.forEach((l, i) => { l.material.opacity = THREE.MathUtils.damp(l.material.opacity, only.current < 0 || only.current === i ? 1 : 0.12, 4, dt) })
  })
  return lines.map((l, i) => <primitive key={i} object={l} />)
}

export default function Plates() {
  const { camera } = useThree()
  const g = useRef(), only = useRef(-1), labels = useRef({})
  const q = useMemo(() => new THREE.Quaternion(), [])
  const z = useMemo(() => new THREE.Vector3(0, 0, 1), [])
  useFrame(({ clock }, dt) => {
    const i = Math.min(VIEWS.length - 1, Math.floor(S.sp * VIEWS.length))
    const v = VIEWS[i]
    only.current = v.only
    q.setFromUnitVectors(latLonToVec3(v.lat, v.lon).normalize(), z)
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), S.yaw + (i < 2 ? Math.sin(clock.elapsedTime * 0.1) * 0.15 : 0)))
    if (g.current) g.current.quaternion.slerp(q, 1 - Math.exp(-dt * 2.2))
    const off = S.mobile ? 0 : 0.6 * (v.d / 3)
    camera.position.lerp(new THREE.Vector3(off, S.mobile ? -0.35 : 0, v.d), 1 - Math.exp(-dt * 2.5))
    camera.lookAt(off, S.mobile ? -0.35 : 0, 0)
    const show = { 2: 'arabia', 3: 'red', 4: 'andes', 5: 'sa' }[i]
    for (const k in labels.current) if (labels.current[k]) labels.current[k].style.opacity = k === show ? 1 : 0
  })
  return (
    <>
      <color attach="background" args={['#050506']} />
      <Stars radius={60} depth={40} count={4000} factor={2.2} saturation={0} fade speed={0.3} />
      <Globe globeRef={g} dim={0.92}>
        <Boundaries only={only} />
        {PLACES.map((p) => (
          <Html key={p.k} position={latLonToVec3(p.lat, p.lon, 1.01)} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <span ref={(el) => (labels.current[p.k] = el)} className="scene-label">{p.name}</span>
          </Html>
        ))}
      </Globe>
    </>
  )
}
