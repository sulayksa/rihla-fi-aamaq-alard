import React, { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, useLoader } from '@react-three/fiber'
import { Html, Sky } from '@react-three/drei'
import { S, asset, smooth, range, lerp, clamp } from '../store'

// A block of real-looking crust split by a fault. Everything is driven by scroll.
const BX = 3.6, BY = 1.6, BZ = 2.2 // half sizes
const SEG = 80

function useRock() {
  const t = useLoader(THREE.TextureLoader, [
    asset('tex/cliff_side_diff.jpg'), asset('tex/cliff_side_nor_gl.jpg'),
    asset('tex/aerial_rocks_02_diff.jpg'), asset('tex/aerial_rocks_02_nor_gl.jpg'),
    asset('tex/dark_rock_02_diff.jpg'), asset('tex/dark_rock_02_nor_gl.jpg'),
  ])
  useMemo(() => t.forEach((x, i) => { x.wrapS = x.wrapT = THREE.RepeatWrapping; if (i % 2 === 0) x.colorSpace = THREE.SRGBColorSpace }), [t])
  return t
}

// wave uniforms shared by both halves: surface ripple + front-face rings
const U = { uTime: { value: 0 }, uFocus: { value: new THREE.Vector3() }, uWave: { value: 0 }, uKind: { value: 0 }, uAmp: { value: 0 } }

function patch(m, top) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      uniform float uTime, uWave, uKind, uAmp; uniform vec3 uFocus; varying vec3 vWP;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp0 = modelMatrix * vec4(transformed,1.);
      float dd = distance(wp0.xz, uFocus.xz);
      float front = uWave * 9.;
      float env = smoothstep(front, front-.6, dd) * exp(-max(front-dd,0.)*.55);
      ${top ? 'transformed.y += (uKind > 3.5 ? sin(dd*5. - uTime*7.) * .09 : 0.) * env * uAmp * smoothstep(-.2,.0,position.y - 0.);' : ''}
      vWP = (modelMatrix * vec4(transformed,1.)).xyz;`)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uTime, uWave, uKind, uAmp; uniform vec3 uFocus; varying vec3 vWP;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        float d = distance(vWP, uFocus);
        float front = uWave * 9.;
        float ring = 0.;
        if (uKind < .5) ring = smoothstep(.08,0.,abs(d-front)) ;
        else if (uKind < 1.5) { float x = d - front; ring = (x<0. && x>-1.2) ? (.5+.5*cos(x*26.)) * smoothstep(-1.2,-.2,x) : 0.; }
        else if (uKind < 2.5) { float x = d - front; ring = (x<0. && x>-1.6) ? smoothstep(.6,1.,sin(x*9.)) * smoothstep(-1.6,-.3,x) : 0.; }
        else if (uKind < 3.5) ring = smoothstep(.12,0.,abs(d-front)) * .8;
        else ring = smoothstep(.1,0.,abs(d-front)) * .35;
        vec3 wc = uKind < .5 ? vec3(1.6,.6,.25) : uKind < 1.5 ? vec3(1.8,.7,.3) : uKind < 2.5 ? vec3(.5,.9,1.8) : vec3(1.8,1.3,.4);
        totalEmissiveRadiance += wc * ring * uAmp;
      }`)
  }
  m.customProgramCacheKey = () => 'quake' + top
}

function Half({ side, tex, offset, planeRef, mode }) {
  const [sd, sn, td, tn] = tex
  const mats = useMemo(() => {
    const s = new THREE.MeshStandardMaterial({ map: sd, normalMap: sn, roughness: 0.95, side: THREE.DoubleSide })
    const t = new THREE.MeshStandardMaterial({ map: td, normalMap: tn, roughness: 0.95, side: THREE.DoubleSide })
    patch(s, false); patch(t, true)
    // [+x,-x,+y,-y,+z,-z]
    return [s, s, t, s, s, s]
  }, [sd, sn, td, tn])
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(BX * 2, BY * 2, BZ * 2, SEG, 8, SEG)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2.2, uv.getY(i) * 1.1)
    return g
  }, [])
  const plane = useMemo(() => new THREE.Plane(), [])
  useFrame(() => {
    const n = planeRef.current.n
    plane.normal.copy(n).multiplyScalar(side)
    plane.constant = -plane.normal.dot(offset.current)
    mats.forEach((m) => { m.clippingPlanes = [plane] })
  })
  const mesh = useRef()
  useFrame(() => { if (mesh.current) mesh.current.position.copy(offset.current) })
  return <mesh ref={mesh} geometry={geo} material={mats} />
}

function FaultFace({ tex, planeRef, offA, offB }) {
  const dd = tex[4], dn = tex[5]
  const ref = useRef()
  const m = useMemo(() => new THREE.Matrix4(), [])
  const d = useMemo(() => new THREE.Vector3(), [])
  const zAx = useMemo(() => new THREE.Vector3(0, 0, 1), [])
  useFrame(() => {
    const { a, n } = planeRef.current
    if (!ref.current) return
    d.set(-Math.cos(a), Math.sin(a), 0)
    m.makeBasis(d, zAx, n)
    ref.current.quaternion.setFromRotationMatrix(m)
    ref.current.position.copy(offA.current).add(offB.current).multiplyScalar(0.5)
    ref.current.scale.set((BY * 2) / Math.sin(a) - 0.02, BZ * 2 - 0.02, 1)
  })
  return (
    <mesh ref={ref}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial map={dd} normalMap={dn} roughness={0.9} side={THREE.DoubleSide} color="#7c7067" />
    </mesh>
  )
}

function Fence({ slipRef, bendRef }) {
  const N = 26
  const refs = useRef([])
  useFrame(() => {
    const slip = slipRef.current, bend = bendRef.current
    refs.current.forEach((m, i) => {
      if (!m) return
      const x = lerp(-BX + 0.25, BX - 0.25, i / (N - 1))
      const z = 0.0 + bend * Math.tanh(x * 1.2) * 0.35 + (x > 0 ? 1 : -1) * slip
      m.position.set(x, BY + 0.11, z)
    })
  })
  return Array.from({ length: N }, (_, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)}>
      <boxGeometry args={[0.05, 0.22, 0.05]} />
      <meshStandardMaterial color="#efe6d6" roughness={0.6} />
    </mesh>
  ))
}

export default function Quake() {
  const tex = useRock()
  const { camera, gl } = useThree()
  useEffect(() => { gl.localClippingEnabled = true; return () => { gl.localClippingEnabled = false } }, [gl])
  const planeRef = useRef({ a: Math.PI / 3, n: new THREE.Vector3(Math.sin(Math.PI / 3), Math.cos(Math.PI / 3), 0) })
  const offA = useRef(new THREE.Vector3()), offB = useRef(new THREE.Vector3())
  const slip = useRef(0), bend = useRef(0)
  const focus = useRef(), epi = useRef(), labels = useRef({})
  const cam = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), cur: new THREE.Vector3() }), [])

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime, p = S.sp, ch = S.chapter
    U.uTime.value = t
    let a = Math.PI / 3, oA = new THREE.Vector3(), oB = new THREE.Vector3(), amp = 0, kind = 0, wave = 0, label = null
    let az = 0.55, el = 0.42, dist = 9.5, fence = false, shakeAmt = 0
    if (ch === 'quake-what') {
      // elastic rebound on a vertical strike-slip fault
      a = Math.PI / 2; fence = true
      const loadK = smooth(0.05, 0.6, p), snap = smooth(0.62, 0.7, p)
      bend.current = loadK * (1 - snap)
      slip.current = snap * 0.32
      oA.set(0, 0, -snap * 0.32); oB.set(0, 0, snap * 0.32)
      if (p > 0.62 && p < 0.9) { wave = (p - 0.62) / 0.28; amp = 1; kind = 3; shakeAmt = 0.03 * (1 - wave) }
      el = 0.75; dist = 9.5; az = 0.35
    } else if (ch === 'quake-parts') {
      const i = Math.min(3, Math.floor(p * 4))
      label = ['focus', 'epicenter', 'fault', 'waves'][i]
      if (i === 3) { wave = (t * 0.25) % 1; amp = 1; kind = 0 }
      el = 0.25; dist = 9; az = 1.25
    } else if (ch === 'quake-waves') {
      const i = Math.min(2, Math.floor(p * 3))
      kind = [1, 2, 4][i]
      wave = ((t * (i === 0 ? 0.32 : i === 1 ? 0.2 : 0.13)) % 1); amp = 1
      label = ['p', 's', 'surface'][i]
      el = i === 2 ? 0.55 : 0.3; dist = 9.2; az = 1.1
      shakeAmt = i === 2 ? 0.01 : 0
    } else if (ch === 'quake-faults') {
      const i = Math.min(2, Math.floor(p * 3))
      const cyc = (Math.sin(t * 1.1) * 0.5 + 0.5)
      if (i < 2) {
        a = Math.PI / 3
        const dir = new THREE.Vector3(-Math.cos(Math.PI / 3), Math.sin(Math.PI / 3), 0) // up-dip
        const s = (i === 0 ? -1 : 1) * cyc * 0.45
        oA.copy(dir).multiplyScalar(s)
      } else {
        a = Math.PI / 2
        oA.set(0, 0, cyc * 0.45); oB.set(0, 0, -cyc * 0.45)
      }
      label = ['normal', 'reverse', 'strike'][i]
      el = i === 2 ? 0.95 : 0.22; dist = 9.3; az = i === 2 ? 0.4 : 1.35
    }
    U.uKind.value = kind
    U.uAmp.value = THREE.MathUtils.damp(U.uAmp.value, amp, 6, dt)
    U.uWave.value = wave
    // plane normal from angle (angle = dip from horizontal)
    const pr = planeRef.current
    pr.a = THREE.MathUtils.damp(pr.a, a, 6, dt)
    pr.n.set(Math.sin(pr.a), Math.cos(pr.a), 0)
    offA.current.lerp(oA, 1 - Math.exp(-dt * 8)); offB.current.lerp(oB, 1 - Math.exp(-dt * 8))
    // focus on the fault plane, on the front face
    const fy = -0.75, fx = -fy / Math.tan(pr.a)
    U.uFocus.value.set(fx, fy, BZ)
    if (focus.current) { focus.current.position.set(fx, fy, BZ + 0.02); focus.current.scale.setScalar(label === 'focus' ? 1.6 + Math.sin(t * 6) * 0.3 : 1) }
    if (epi.current) { epi.current.position.set(fx, BY + 0.012, BZ - 0.35); epi.current.scale.setScalar(1 + ((t * 0.8) % 1) * 1.5); epi.current.material.opacity = (1 - ((t * 0.8) % 1)) * (label === 'epicenter' ? 1 : 0.35) }
    for (const k in labels.current) if (labels.current[k]) labels.current[k].style.opacity = k === label ? 1 : 0
    cam.pos.set(Math.sin(az + S.yaw) * Math.cos(el) * dist, Math.sin(el) * dist, Math.cos(az + S.yaw) * Math.cos(el) * dist)
    camera.position.lerp(cam.pos, 1 - Math.exp(-dt * 2.4))
    if (shakeAmt) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shakeAmt, (Math.random() - 0.5) * shakeAmt, 0))
    cam.cur.lerp(cam.look.set(S.mobile ? 0 : -1.2, -0.1, 0), 1 - Math.exp(-dt * 2.4))
    camera.lookAt(cam.cur)
    fenceRef.current && (fenceRef.current.visible = fence)
  })
  const fenceRef = useRef()
  const fx0 = 0.75 * Math.tan(Math.PI / 6)
  return (
    <>
      <Sky distance={4500} sunPosition={[30, 18, 40]} turbidity={4} rayleigh={0.9} />
      <hemisphereLight args={['#f1ece4', '#2c241d', 0.8]} />
      <directionalLight position={[5, 8, 6]} intensity={2.2} color="#fff3e2" />
      <directionalLight position={[-6, 2, 3]} intensity={0.5} color="#b8c6dc" />
      <Half side={1} tex={tex} offset={offA} planeRef={planeRef} />
      <Half side={-1} tex={tex} offset={offB} planeRef={planeRef} />
      <FaultFace tex={tex} planeRef={planeRef} offA={offA} offB={offB} />
      <group ref={fenceRef}><Fence slipRef={slip} bendRef={bend} /></group>
      <mesh ref={focus}>
        <sphereGeometry args={[0.09, 24, 16]} />
        <meshBasicMaterial color={new THREE.Color(3, 1.2, 0.4)} toneMapped={false} />
      </mesh>
      <mesh ref={epi} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.16, 0.2, 48]} />
        <meshBasicMaterial color={new THREE.Color(2.5, 1.2, 0.5)} transparent toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -BY - 0.02, 0]}>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial color="#cfc6b8" roughness={1} />
      </mesh>
      {[
        ['focus', 'بؤرة الزلزال', [fx0, -0.75 - 0.32, BZ]],
        ['epicenter', 'المركز السطحي', [fx0, BY + 0.35, BZ - 0.35]],
        ['fault', 'الصدع', [-0.55, 0.6, BZ + 0.02]],
        ['waves', 'الموجات الزلزالية', [1.6, -0.2, BZ]],
        ['p', 'موجات أولية P — تضاغط وتمدد', [1.8, 0.4, BZ]],
        ['s', 'موجات ثانوية S — حركة عمودية', [1.8, 0.4, BZ]],
        ['surface', 'موجات سطحية — تموّج السطح', [1.4, BY + 0.5, 0]],
        ['normal', 'الجانب العلوي ينزلق لأسفل', [-1.6, BY + 0.45, 0]],
        ['reverse', 'الجانب العلوي يُدفع لأعلى', [-1.6, BY + 0.45, 0]],
        ['strike', 'الكتلتان تنزلقان أفقياً', [0, BY + 0.45, 0]],
      ].map(([k, n, pos]) => (
        <Html key={k} position={pos} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
          <span ref={(el) => (labels.current[k] = el)} className="scene-label">{n}</span>
        </Html>
      ))}
    </>
  )
}
