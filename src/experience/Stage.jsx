import React, { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import Space from './scenes/Space'
import Layers from './scenes/Layers'
import Volcano from './scenes/Volcano'
import Types from './scenes/Types'
import Quake from './scenes/Quake'
import Plates from './scenes/Plates'
import { S, clamp, asset } from './store'
import './stage.css'

function Ticker() {
  // smooth scroll progress, decay drag inertia
  useFrame((_, dt) => {
    S.sp += (S.p - S.sp) * (1 - Math.exp(-dt * 6))
    S.yaw += S.yawV * dt
    S.yawV *= Math.exp(-dt * 3)
  })
  return null
}

const SCENES = { space: Space, layers: Layers, volcano: Volcano, types: Types, quake: Quake, plates: Plates }

import { startPreload } from './preload'

export default function Stage({ scene }) {
  startPreload()
  const veil = useRef()
  const wrap = useRef()
  useEffect(() => {
    let raf
    const loop = () => {
      if (veil.current) veil.current.style.opacity = Math.max(S.fade, S.localFade || 0)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    // drag to rotate (horizontal), pointer parallax
    let down = false, lx = 0, lt = 0
    const pd = (e) => { if (e.target.closest('a,button,input,.card,nav,.no-drag')) return; down = true; lx = e.clientX; lt = performance.now() }
    const pm = (e) => {
      S.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      S.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
      if (!down) return
      const dx = e.clientX - lx, now = performance.now()
      S.yaw += dx * 0.006
      S.yawV = (dx * 0.006) / Math.max(0.016, (now - lt) / 1000)
      lx = e.clientX; lt = now
    }
    const pu = () => { down = false }
    window.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu); window.addEventListener('pointercancel', pu)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointerdown', pd); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); window.removeEventListener('pointercancel', pu) }
  }, [])
  useEffect(() => { S.yaw = 0; S.yawV = 0 }, [scene])
  const Scene = SCENES[scene]
  return (
    <div ref={wrap} className={`stage ${scene === 'none' ? 'off' : ''}`} aria-hidden="true">
      <Canvas
        dpr={[1, S.mobile ? 1.4 : 1.75]}
        frameloop={scene === 'none' ? 'never' : 'always'}
        camera={{ position: [0, 0, 3.2], fov: 40, near: 0.01, far: 200 }}
        gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
      >
        <Ticker />
        <Suspense fallback={null}>
          {Scene && <Suspense key={scene} fallback={null}><Scene /></Suspense>}
          <EffectComposer multisampling={0} disableNormalPass>
            <Bloom mipmapBlur intensity={0.85} luminanceThreshold={1.05} luminanceSmoothing={0.15} radius={0.7} />
            <Vignette offset={0.35} darkness={0.22} />
          </EffectComposer>
        </Suspense>
      </Canvas>
      <div ref={veil} className="veil" />
    </div>
  )
}
