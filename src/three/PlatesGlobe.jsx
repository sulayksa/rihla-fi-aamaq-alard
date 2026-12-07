import React, { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import { makeEarthTexture, latLonToVec3 } from './earthTexture'

export const PLATES = [
  { name: 'صفيحة المحيط الهادئ', lat: -5, lon: -150 },
  { name: 'صفيحة أمريكا الشمالية', lat: 48, lon: -100 },
  { name: 'صفيحة أمريكا الجنوبية', lat: -18, lon: -50 },
  { name: 'الصفيحة الأوراسية', lat: 52, lon: 85 },
  { name: 'الصفيحة الإفريقية', lat: 3, lon: 18 },
  { name: 'الصفيحة القطبية الجنوبية', lat: -78, lon: 40 },
  { name: 'الصفيحة الهندية-الأسترالية', lat: -24, lon: 125 },
  { name: 'الصفيحة العربية', lat: 23, lon: 46, star: true },
  { name: 'صفيحة نازكا', lat: -20, lon: -92 },
  { name: 'صفيحة الفلبين', lat: 18, lon: 133 },
  { name: 'صفيحة كوكوس', lat: 9, lon: -96 },
  { name: 'صفيحة الكاريبي', lat: 15, lon: -75 },
]

const R = 2

function Globe({ only }) {
  const g = useRef()
  const tex = useMemo(() => makeEarthTexture({ w: 2048, boundaries: true, only }), [only])
  useEffect(() => () => tex.dispose(), [tex])
  const labelRefs = useRef([])
  const positions = useMemo(() => PLATES.map((p) => latLonToVec3(p.lat, p.lon, R * 1.01)), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const camDir = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera }) => {
    if (!g.current) return
    camDir.copy(camera.position).normalize()
    positions.forEach((pp, i) => {
      const el = labelRefs.current[i]
      if (!el) return
      tmp.copy(pp).applyQuaternion(g.current.quaternion).normalize()
      const d = tmp.dot(camDir)
      el.style.opacity = d > 0.18 ? Math.min(1, (d - 0.18) * 4) : 0
    })
  })
  return (
    <group ref={g} rotation={[0.35, -0.9, 0]}>
      <mesh>
        <sphereGeometry args={[R, 128, 96]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      <mesh scale={1.06}>
        <sphereGeometry args={[R, 64, 48]} />
        <meshBasicMaterial color="#e9c6f0" transparent opacity={0.16} side={THREE.BackSide} />
      </mesh>
      {PLATES.map((p, i) => (
        <Html key={p.name} position={positions[i]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
          <span ref={(el) => (labelRefs.current[i] = el)} className={`plate-label ${p.star ? 'star' : ''}`}>{p.name}</span>
        </Html>
      ))}
    </group>
  )
}

export default function PlatesGlobe({ only = -1 }) {
  return (
    <>
      <ambientLight intensity={1.0} />
      <directionalLight position={[4, 3, 5]} intensity={1.4} />
      <directionalLight position={[-5, -2, -3]} intensity={0.45} color="#f2aac4" />
      <Globe only={only} />
      <OrbitControls enablePan={false} minDistance={3.4} maxDistance={8} autoRotate autoRotateSpeed={0.45} rotateSpeed={0.55} enableDamping />
    </>
  )
}
