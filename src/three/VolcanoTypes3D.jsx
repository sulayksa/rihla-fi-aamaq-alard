import React from 'react'
import { OrbitControls } from '@react-three/drei'
import VolcanoBody, { Ground } from './VolcanoBody'

const STREAMS = { shield: [0.4, 1.9, 3.3, 4.9], cinder: [5.2], composite: [0.7, 3.9] }

export default function VolcanoTypes3D({ type }) {
  return (
    <>
      <fog attach="fog" args={['#fff4f8', 10, 20]} />
      <hemisphereLight args={['#ffffff', '#f2c9da', 1.1]} />
      <directionalLight position={[4, 6, 5]} intensity={1.6} />
      <directionalLight position={[-5, 3, -4]} intensity={0.6} color="#cbbcf1" />
      <group position={[0, -0.75, 0]} key={type}>
        <VolcanoBody type={type} streams={STREAMS[type]} segs={128} smoke={type !== 'shield'} />
        <Ground radius={5.5} />
      </group>
      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.7} minPolarAngle={0.6} maxPolarAngle={1.4} target={[0, 0.1, 0]} enableDamping />
    </>
  )
}
