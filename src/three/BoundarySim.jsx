import React, { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Html } from '@react-three/drei'
import { softTexture } from './materials'

// Striped texture: the stripes slide to show which way each plate moves.
function stripeTex(a, b) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64
  const g = c.getContext('2d')
  g.fillStyle = a; g.fillRect(0, 0, 256, 64)
  g.fillStyle = b
  for (let x = 0; x < 256; x += 64) { g.beginPath(); g.moveTo(x + 10, 6); g.lineTo(x + 40, 32); g.lineTo(x + 10, 58); g.lineTo(x + 22, 58); g.lineTo(x + 52, 32); g.lineTo(x + 22, 6); g.fill() }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Plate({ size, position, rotation, a, b, speed = 0, repeat = [3, 1], drive }) {
  const tex = useMemo(() => { const t = stripeTex(a, b); t.repeat.set(...repeat); return t }, [a, b, repeat[0], repeat[1]])
  useEffect(() => () => tex.dispose(), [tex])
  useFrame(({ clock }, dt) => { if (drive) tex.offset.x = drive(clock.elapsedTime); else tex.offset.x -= speed * dt })
  const mats = useMemo(() => {
    const plain = new THREE.MeshStandardMaterial({ color: b, roughness: 0.8 })
    const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })
    return [plain, plain, top, plain, plain, plain]
  }, [tex, b])
  return (
    <mesh position={position} rotation={rotation} material={mats}>
      <boxGeometry args={size} />
    </mesh>
  )
}

function QuakeRings({ position, every = 2.4, color = '#d8608f', jitter = true }) {
  const refs = useRef([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const t = ((clock.elapsedTime + i * (every / 3)) % every) / every
      const s = 0.1 + t * 1.6
      m.scale.set(s, s, s)
      m.material.opacity = (1 - t) * 0.8
    })
  })
  return (
    <group position={position} rotation={[-Math.PI / 2, 0, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)}>
          <ringGeometry args={[0.9, 1, 64]} />
          <meshBasicMaterial color={color} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function Magma({ position, size }) {
  const m = useRef()
  useFrame(({ clock }) => { if (m.current) m.current.emissiveIntensity = 1.1 + Math.sin(clock.elapsedTime * 3) * 0.25 })
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial ref={m} color="#ff8a6a" emissive="#ff6a5a" emissiveIntensity={1.2} toneMapped={false} />
    </mesh>
  )
}

function Glow({ position, scale = 1.4 }) {
  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial map={softTexture()} color="#ff9a7a" transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </sprite>
  )
}

function Tag({ position, children }) {
  return <Html position={position} center zIndexRange={[10, 0]}><span className="sim-tag">{children}</span></Html>
}

const OCEAN = ['#d9cdf6', '#bba8ee']
const CONT = ['#f7c8d9', '#e79bb8']

function Divergent() {
  return (
    <group>
      <Plate size={[4.4, 0.45, 3]} position={[-2.35, 0, 0]} rotation={[0, Math.PI, 0]} a={OCEAN[0]} b={OCEAN[1]} speed={0.25} />
      <Plate size={[4.4, 0.45, 3]} position={[2.35, 0, 0]} a={OCEAN[0]} b={OCEAN[1]} speed={0.25} />
      <Magma position={[0, -0.05, 0]} size={[0.3, 0.5, 3]} />
      <Magma position={[0, -0.75, 0]} size={[1.6, 0.9, 3]} />
      <Glow position={[0, 0.35, 0]} />
      <QuakeRings position={[0, 0.26, 0.6]} every={3} color="#d8608f" />
      <Tag position={[-2.3, 0.75, 0]}>← تتباعد</Tag>
      <Tag position={[2.3, 0.75, 0]}>تتباعد →</Tag>
      <Tag position={[0, 1.15, 0]}>صهارة تصعد فتكوّن قشرة جديدة</Tag>
    </group>
  )
}

function Convergent() {
  return (
    <group>
      {/* oceanic plate moving right, bending down into the mantle */}
      <Plate size={[3.6, 0.35, 3]} position={[-2.4, -0.05, 0]} a={OCEAN[0]} b={OCEAN[1]} speed={0.3} />
      <Plate size={[2.6, 0.35, 3]} position={[0.45, -0.85, 0]} rotation={[0, 0, -0.55]} a={OCEAN[0]} b={OCEAN[1]} speed={0.3} />
      {/* continental plate */}
      <Plate size={[4.2, 0.7, 3]} position={[2.6, 0.12, 0]} a={CONT[0]} b={CONT[1]} speed={0} />
      <mesh position={[2.1, 0.82, 0]}>
        <coneGeometry args={[0.6, 0.8, 48]} />
        <meshStandardMaterial color="#c992b3" roughness={0.9} />
      </mesh>
      <Glow position={[2.1, 1.3, 0]} scale={1.1} />
      <Magma position={[1.85, -0.75, 0]} size={[0.5, 0.5, 1.2]} />
      <QuakeRings position={[0.4, 0.3, 0.7]} every={2.2} color="#9a83d9" />
      <Tag position={[-2.4, 0.6, 0]}>صفيحة محيطية →</Tag>
      <Tag position={[3.4, 0.95, 0]}>صفيحة قارية</Tag>
      <Tag position={[2.1, 1.75, 0]}>بركان</Tag>
      <Tag position={[0.2, -1.85, 0]}>اندساس: تغوص الصفيحة وتنصهر</Tag>
    </group>
  )
}

// stick–slip: the plates stay locked, then jump suddenly
const slip = (t) => { const c = Math.floor(t / 3), k = (t % 3) < 2.4 ? 0 : ((t % 3) - 2.4) / 0.6; return (c + (k > 0 ? 1 - Math.pow(1 - k, 3) : 0)) * 0.5 }

function Transform() {
  const rings = useRef()
  useFrame(({ clock }) => { if (rings.current) rings.current.visible = (clock.elapsedTime % 3) > 2.35 })
  return (
    <group>
      <Plate size={[9, 0.5, 1.6]} position={[0, 0, -0.82]} a={CONT[0]} b={CONT[1]} repeat={[6, 1]} drive={(t) => -slip(t) / 1.5} />
      <Plate size={[9, 0.5, 1.6]} position={[0, 0, 0.82]} rotation={[0, Math.PI, 0]} a={OCEAN[0]} b={OCEAN[1]} repeat={[6, 1]} drive={(t) => -slip(t) / 1.5} />
      <group ref={rings}><QuakeRings position={[0, 0.3, 0]} every={0.6} color="#e0a03c" /></group>
      <Tag position={[-2.6, 0.7, -0.82]}>→ تنزلق</Tag>
      <Tag position={[2.6, 0.7, 0.82]}>تنزلق ←</Tag>
      <Tag position={[0, 1.2, 0]}>تعلق الصخور ثم تنفلت فجأة = زلزال</Tag>
    </group>
  )
}

function FitCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    const a = size.width / size.height
    const k = a < 1.5 ? 1.5 / a : 1
    camera.position.set(0, 3.4 * k, 8.2 * k)
    camera.lookAt(0, 0, 0)
  }, [size, camera])
  return null
}

export default function BoundarySim({ mode }) {
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 6, 5]} intensity={1.4} />
      <directionalLight position={[-4, 2, -3]} intensity={0.4} color="#cbbcf1" />
      <FitCamera />
      {/* mantle */}
      <mesh position={[0, -1.35, 0]}>
        <boxGeometry args={[9.6, 1.8, 3.4]} />
        <meshStandardMaterial color="#f9c0a8" emissive="#f39a86" emissiveIntensity={0.25} roughness={1} transparent opacity={0.9} />
      </mesh>
      <Html position={[-4.1, -1.35, 1.75]} center zIndexRange={[10, 0]}><span className="sim-tag soft">الوشاح</span></Html>
      {mode === 'divergent' && <Divergent />}
      {mode === 'convergent' && <Convergent />}
      {mode === 'transform' && <Transform />}
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={0.5} maxPolarAngle={1.45} minAzimuthAngle={-0.9} maxAzimuthAngle={0.9} rotateSpeed={0.5} enableDamping />
    </>
  )
}
