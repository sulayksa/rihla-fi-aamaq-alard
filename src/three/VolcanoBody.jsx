import React, { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { buildVolcano, lavaPath, profile, surfaceHeight } from './volcanoGeometry'
import { makeLavaMaterial, makePoolMaterial, softTexture, smokeTexture } from './materials'

function Smoke({ y, count = 26, spread = 0.25, height = 3.2, color = '#f3e3ec', scale = 1 }) {
  const tex = smokeTexture()
  const refs = useRef([])
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ({ o: i / count, dx: (Math.random() - .5) * spread, dz: (Math.random() - .5) * spread, rot: Math.random() * 6 })), [count, spread])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.075
    refs.current.forEach((s, i) => {
      if (!s) return
      const sd = seeds[i]
      const life = (t + sd.o) % 1
      s.position.set(sd.dx + life * 0.9 * scale, y + life * height * scale, sd.dz - life * 0.3 * scale)
      const sc = (0.35 + life * 1.9) * scale
      s.scale.set(sc, sc, sc)
      s.material.opacity = Math.sin(life * Math.PI) * 0.55
      s.material.rotation = sd.rot + life * 0.8
    })
  })
  return seeds.map((_, i) => (
    <sprite key={i} ref={(el) => (refs.current[i] = el)} renderOrder={3}>
      <spriteMaterial map={tex} color={color} transparent depthWrite={false} opacity={0} />
    </sprite>
  ))
}

function Embers({ y, count = 140, power = 1 }) {
  const ref = useRef()
  const { geo, vel } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = Array.from({ length: count }, () => ({ v: new THREE.Vector3(), age: Math.random() * 2, life: 1 + Math.random() * 1.4 }))
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return { geo: g, vel }
  }, [count])
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05)
    const pos = geo.attributes.position.array
    vel.forEach((p, i) => {
      p.age += d
      if (p.age > p.life) {
        p.age = 0
        pos[i * 3] = (Math.random() - .5) * 0.2
        pos[i * 3 + 1] = y
        pos[i * 3 + 2] = (Math.random() - .5) * 0.2
        p.v.set((Math.random() - .5) * 1.1, (1.6 + Math.random() * 1.6) * power, (Math.random() - .5) * 1.1)
      }
      p.v.y -= 2.6 * d
      pos[i * 3] += p.v.x * d; pos[i * 3 + 1] += p.v.y * d; pos[i * 3 + 2] += p.v.z * d
    })
    geo.attributes.position.needsUpdate = true
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.05} color="#ffb27a" map={softTexture()} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  )
}

export default function VolcanoBody({ type = 'hero', lava = true, streams = [0.6, 2.3, 4.1], smoke = true, embers = true, glow = 1, segs = 160 }) {
  const p = profile(type)
  const geo = useMemo(() => buildVolcano(type, type === 'hero' ? 96 : 70, segs), [type, segs])
  const lavaMat = useMemo(() => makeLavaMaterial(), [])
  const poolMat = useMemo(() => makePoolMaterial(), [])
  const tubes = useMemo(() => streams.map((a, i) => new THREE.TubeGeometry(lavaPath(type, a, 0.5 + (i % 2) * 0.12, i * 3.1), 80, 0.03 + (i === 0 ? 0.01 : 0), 8, false)), [type, streams])
  const craterY = surfaceHeight(type, 0, 0) + 0.06
  const light = useRef()
  useEffect(() => () => { geo.dispose(); tubes.forEach((t) => t.dispose()) }, [geo, tubes])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    lavaMat.uniforms.uTime.value = t
    poolMat.uniforms.uTime.value = t
    if (light.current) light.current.intensity = (2.4 + Math.sin(t * 7) * 0.3 + Math.sin(t * 13.3) * 0.2) * glow
  })
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.88} metalness={0.02} flatShading={false} />
      </mesh>
      {lava && (
        <>
          <mesh position={[0, craterY, 0]} rotation={[-Math.PI / 2, 0, 0]} material={poolMat}>
            <circleGeometry args={[p.crater * 0.82, 48]} />
          </mesh>
          {tubes.map((g, i) => <mesh key={i} geometry={g} material={lavaMat} />)}
          <pointLight ref={light} position={[0, craterY + 0.35, 0]} color="#ff8a6a" distance={6} decay={1.6} />
          <sprite position={[0, craterY + 0.2, 0]} scale={[1.9 * glow, 1.9 * glow, 1]}>
            <spriteMaterial map={softTexture()} color="#ff9a7a" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </sprite>
        </>
      )}
      {smoke && <Smoke y={craterY + 0.1} scale={type === 'hero' ? 1 : 0.6} />}
      {embers && <Embers y={craterY} power={type === 'hero' ? 1 : 0.6} />}
    </group>
  )
}

export function Ground({ radius = 6, y = -0.01, color = '#fbe9f0' }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uColor: { value: new THREE.Color(color) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 uColor; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; gl_FragColor=vec4(uColor, (1.-smoothstep(.25,1.,d))*.9); }`,
  }), [color])
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} material={mat}>
      <circleGeometry args={[radius, 64]} />
    </mesh>
  )
}
