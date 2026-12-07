import React, { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, useLoader } from '@react-three/fiber'
import { Sky, Html } from '@react-three/drei'
import { loadTerrain, buildTerrainGeometry, heightAt } from '../terrain'
import { addLava, moltenMaterial } from '../shaders'
import { S, asset, smooth, range, lerp, clamp } from '../store'
import { VOLCANO_PARTS, ERUPTION_STAGES } from '../../data/content'

const W = 10, EX = 1.3, DEPTH = 6

// ---------- smoke / ash plume ----------
let _smokeTex
function smokeTex() {
  if (_smokeTex) return _smokeTex
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')
  for (let i = 0; i < 60; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.random() * 70
    const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = 30 + Math.random() * 50
    const grd = g.createRadialGradient(x, y, 0, x, y, s)
    grd.addColorStop(0, 'rgba(255,255,255,.22)'); grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill()
  }
  const id = g.getImageData(0, 0, 256, 256)
  for (let i = 0; i < 256 * 256; i++) {
    const x = i % 256 - 128, y = Math.floor(i / 256) - 128
    const f = Math.max(0, 1 - Math.hypot(x, y) / 128)
    id.data[i * 4 + 3] *= Math.pow(f, 0.8)
  }
  g.putImageData(id, 0, 0)
  _smokeTex = new THREE.CanvasTexture(c)
  return _smokeTex
}

function Plume({ origin, power }) {
  const N = 110
  const refs = useRef([])
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({ o: i / N, r: Math.random(), a: Math.random() * 6.28, rot: Math.random() * 6.28, sh: 0.55 + Math.random() * 0.35 })), [])
  const tex = smokeTex()
  const col = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.05
    const pw = power.current
    refs.current.forEach((s, i) => {
      if (!s) return
      const sd = seeds[i]
      const life = (t + sd.o) % 1
      const rise = Math.pow(life, 0.75) * (1.6 + 4.6 * pw)
      const spread = 0.08 + life * (0.4 + 1.3 * pw) * sd.r
      s.position.set(origin.x + Math.cos(sd.a) * spread + life * life * 2.2 * (0.4 + pw), origin.y + 0.1 + rise, origin.z + Math.sin(sd.a) * spread - life * 0.6)
      const sc = (0.25 + life * (1.2 + 2.6 * pw)) * (0.8 + sd.r * 0.5)
      s.scale.set(sc, sc, 1)
      // ash: dark near vent, warm underside lit by lava, lighter at the top
      const g = lerp(0.18, sd.sh, smooth(0, 0.7, life)) * lerp(0.75, 1, 1 - pw * 0.6)
      col.setRGB(g * 1.05, g, g * 0.97)
      if (life < 0.12 && pw > 0.2) col.lerp(new THREE.Color(1, 0.45, 0.2), (0.12 - life) * 6 * pw)
      s.material.color.copy(col)
      s.material.opacity = Math.sin(Math.PI * Math.min(1, life * 1.15)) * (0.35 + 0.5 * pw)
      s.material.rotation = sd.rot + life * 0.6
    })
  })
  return seeds.map((_, i) => (
    <sprite key={i} ref={(el) => (refs.current[i] = el)} renderOrder={10}>
      <spriteMaterial map={tex} transparent depthWrite={false} opacity={0} fog />
    </sprite>
  ))
}

function Fountain({ origin, power }) {
  const N = 260
  const { geo, ps } = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3))
    return { geo: g, ps: Array.from({ length: N }, () => ({ v: new THREE.Vector3(), age: 9, life: 1 })) }
  }, [])
  const mat = useRef()
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05), pw = power.current
    const a = geo.attributes.position.array
    ps.forEach((p, i) => {
      p.age += d
      if (p.age > p.life) {
        p.age = 0; p.life = 0.6 + Math.random() * 1.1
        a[i * 3] = origin.x + (Math.random() - 0.5) * 0.06; a[i * 3 + 1] = origin.y; a[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 0.06
        p.v.set((Math.random() - 0.5) * 0.9, (0.8 + Math.random() * 1.6) * (0.3 + pw), (Math.random() - 0.5) * 0.9)
      }
      p.v.y -= 2.4 * d
      a[i * 3] += p.v.x * d; a[i * 3 + 1] += p.v.y * d; a[i * 3 + 2] += p.v.z * d
    })
    geo.attributes.position.needsUpdate = true
    if (mat.current) mat.current.opacity = Math.min(1, pw * 1.4)
  })
  return (
    <points geometry={geo} renderOrder={11}>
      <pointsMaterial ref={mat} size={0.035} color={new THREE.Color(3, 1.3, 0.45)} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} sizeAttenuation />
    </points>
  )
}

// ---------- cut-away wall with volcanic strata ----------
function buildWall(geo, cx, z0, z1, groundY) {
  const cols = 220, rows = 70
  const pos = [], col = [], uv = [], idx = []
  const c = new THREE.Color()
  const ash = new THREE.Color('#e2cfb6'), lava = new THREE.Color('#6b5649'), bed = new THREE.Color('#a08670'), deep = new THREE.Color('#5c4434')
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const z = lerp(z0, z1, i / cols), x = z
      const top = heightAt(geo, cx, z)
      const y = lerp(top, -DEPTH, j / rows)
      pos.push(cx, y, z); uv.push((z - z0) * 0.6, y * 0.6)
      const below = top - y
      if (y > groundY) {
        // layered cone: bands parallel to the surface (alternating ash and lava)
        const b = Math.sin(below * 34 + Math.sin(x * 3) * 0.6)
        c.copy(b > 0.25 ? ash : lava).lerp(bed, 0.15)
      } else {
        const b = Math.sin(y * 9 + Math.sin(x * 1.7) * 0.8)
        c.copy(bed).lerp(deep, smooth(groundY, -DEPTH, y)).offsetHSL(0, 0, b * 0.025)
      }
      col.push(c.r, c.g, c.b)
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * (cols + 1) + i, b = a + cols + 1
    idx.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx); g.computeVertexNormals()
  return g
}

function Interior({ geo, summit, show, stage, active }) {
  const { x: sx, z: cz, y: sy } = summit
  const groundY = 0.12
  const [rockMap, rockNor] = useLoader(THREE.TextureLoader, [asset('tex/dark_rock_02_diff.jpg'), asset('tex/dark_rock_02_nor_gl.jpg')])
  useMemo(() => { for (const t of [rockMap, rockNor]) { t.wrapS = t.wrapT = THREE.RepeatWrapping } rockMap.colorSpace = THREE.SRGBColorSpace }, [rockMap, rockNor])
  const wall = useMemo(() => buildWall(geo, sx, -W / 2 + 0.02, W / 2 - 0.02, groundY), [geo, sx])
  const chamberMat = useMemo(() => moltenMaterial(1), [])
  const conduitMat = useMemo(() => {
    const m = moltenMaterial(1)
    m.uniforms.uFill = { value: 0 }
    m.vertexShader = m.vertexShader.replace('varying vec3 vP;', 'varying vec3 vP; varying float vY;').replace('vP=position;', 'vP=position; vY=position.y;')
    m.fragmentShader = m.fragmentShader.replace('uniform float uTime, uGlow;', 'uniform float uTime, uGlow, uFill; varying float vY;').replace('gl_FragColor=', 'if (vY > uFill) discard; gl_FragColor=')
    return m
  }, [])
  const chamber = useRef(), grp = useRef()
  const chamberY = -1.55
  const conduitGeo = useMemo(() => {
    const h = sy - chamberY - 0.2
    const g = new THREE.PlaneGeometry(0.08, h, 1, 60)
    g.translate(0, h / 2, 0)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + Math.sin(p.getY(i) * 2.2) * 0.04)
    return g
  }, [sy])
  const dikeGeo = useMemo(() => { const g = new THREE.PlaneGeometry(1.1, 0.05); g.rotateZ(0.55); return g }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    chamberMat.uniforms.uTime.value = t; conduitMat.uniforms.uTime.value = t
    const st = stage.current
    const grow = 0.75 + 0.25 * smooth(0, 1, st)
    if (chamber.current) chamber.current.scale.set(1.15 * grow, 0.42 * grow * (1 + (st > 1 && st < 3 ? Math.sin(t * 6) * 0.03 : 0)), 1)
    chamberMat.uniforms.uGlow.value = 0.8 + 0.5 * smooth(0.6, 2, st) + (active.current === 'chamber' ? 0.6 + Math.sin(t * 4) * 0.25 : 0)
    // conduit fill height (local y inside conduit group)
    const full = sy - chamberY
    conduitMat.uniforms.uFill.value = full * (st < 1.5 ? 0.08 : st < 3 ? lerp(0.08, 1, smooth(1.5, 2.8, st)) : st < 4 ? 1 : lerp(1, 0.25, smooth(4, 4.8, st)))
    conduitMat.uniforms.uGlow.value = active.current === 'conduit' ? 1.6 : 1
    if (grp.current) grp.current.visible = show.current > 0.01
  })
  return (
    <group ref={grp}>
      <mesh geometry={wall}>
        <meshStandardMaterial vertexColors map={rockMap} normalMap={rockNor} normalScale={new THREE.Vector2(1.2, 1.2)} roughness={0.95} side={THREE.DoubleSide} emissive="#6a5040" emissiveIntensity={0.45} />
      </mesh>
      <group position={[sx + 0.004, chamberY, cz]} rotation={[0, Math.PI / 2, 0]}>
        <mesh ref={chamber} material={chamberMat}>
          <circleGeometry args={[1, 64]} />
        </mesh>
      </group>
      <group position={[sx + 0.006, chamberY, cz]} rotation={[0, Math.PI / 2, 0]}>
        <mesh geometry={conduitGeo} material={conduitMat} />
      </group>
      <pointLight position={[sx + 0.6, chamberY, cz]} color="#ff7a3a" intensity={6} distance={4} decay={2} />
    </group>
  )
}

const PART_POS = (s, H) => ({
  chamber: [s.x, -1.55, s.z], conduit: [s.x, (s.y - 1.55) / 2, s.z], crater: [s.x, s.y + 0.05, s.z],
  cone: [s.x, H(s.z - 1.6) * 0.92, s.z - 1.6], lava: null, ash: [s.x + 0.5, s.y + 2.3, s.z],
})

export default function Volcano() {
  const [data, setData] = useState(null)
  useEffect(() => { loadTerrain('mayon').then(setData) }, [])
  const [map, lavaMap] = useLoader(THREE.TextureLoader, [asset('terrain/mayon.jpg'), asset('terrain/mayon_lava.png')])
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8
  if (!data) return null
  return <VolcanoInner data={data} map={map} lavaMap={lavaMap} />
}

function VolcanoInner({ data, map, lavaMap }) {
  const { camera, gl } = useThree()
  const geo = useMemo(() => buildTerrainGeometry(data, { worldWidth: W, exaggeration: EX, step: S.mobile ? 2 : 1 }), [data])
  const summit = useMemo(() => {
    const [u, v] = data.meta.summit
    const x = (u - 0.5) * W, z = (v - 0.5) * W
    return new THREE.Vector3(x, heightAt(geo, x, z), z)
  }, [geo, data])
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uLava: { value: 1 }, uCooled: { value: 0 } }), [])
  const clip = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), summit.x + 50), [summit])
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0, clippingPlanes: [clip] })
    addLava(m, lavaMap, uniforms)
    return m
  }, [map, lavaMap, uniforms, clip])
  const baseMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a2e26', roughness: 1, clippingPlanes: [clip], side: THREE.DoubleSide }), [clip])
  useEffect(() => { gl.localClippingEnabled = true; return () => { gl.localClippingEnabled = false } }, [gl])
  const power = useRef(0.7), show = useRef(0), stage = useRef(4), active = useRef(null)
  const craterLight = useRef()
  const labels = useRef({})
  const parts = useMemo(() => PART_POS(summit, (z) => heightAt(geo, summit.x, z)), [summit, geo])
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), cur: new THREE.Vector3(0, 0, 0) }), [])
  const shake = useRef(0)
  const fog = useRef(), fill = useRef()

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime, p = S.sp, ch = S.chapter
    uniforms.uTime.value = t
    let lava = 1, pw = 0.65, cooled = 0, cut = 0, st = 4, act = null
    let az, el, dist, look = tmp.look.set(summit.x, summit.y * 0.45, summit.z)
    if (ch === 'volcano-intro') {
      // from a satellite view straight down to an oblique view, then orbit
      const k = smooth(0, 0.55, p)
      az = 0.6 + p * 1.6 + S.yaw
      el = lerp(1.52, 0.42, k)
      dist = lerp(11.5, 6.4, k)
      lava = 1; pw = lerp(0.04, 0.7, smooth(0.25, 0.6, p))
    } else if (ch === 'volcano-inside') {
      cut = smooth(0, 0.12, p)
      const n = VOLCANO_PARTS.length, i = Math.min(n - 1, Math.floor(range(p, 0.12, 1) * n))
      act = VOLCANO_PARTS[i].key
      az = 0.12 + S.yaw * 0.6 + Math.sin(t * 0.1) * 0.05
      el = act === 'ash' ? 0.32 : act === 'chamber' ? 0.12 : 0.18
      dist = act === 'chamber' || act === 'conduit' ? 6.2 : act === 'ash' ? 8.5 : 6.8
      const tp = parts[act] || [summit.x, 0.8, summit.z + 1.3]
      look.set(summit.x, tp[1], tp[2])
      lava = 1; pw = 0.55
    } else if (ch === 'eruption') {
      cut = 1
      st = Math.min(4.999, p * 5)
      az = 0.4 + S.yaw * 0.6
      el = 0.18; dist = 7.6
      look.set(summit.x, 0.35, summit.z)
      lava = st < 3 ? 0 : smooth(3, 3.9, st)
      pw = st < 1 ? 0.12 : st < 2 ? 0.2 : st < 3 ? 0.32 : st < 4 ? 1 : lerp(1, 0.25, smooth(4, 4.7, st))
      cooled = smooth(4.1, 4.8, st)
      shake.current = st > 2 && st < 3.6 ? 0.012 * (st < 3 ? 0.5 : 1) : 0
    } else { az = 0.8 + t * 0.05 + S.yaw; el = 0.4; dist = 6.6 }
    if (ch !== 'eruption') shake.current = 0
    show.current = THREE.MathUtils.damp(show.current, cut, 4, dt)
    clip.constant = show.current > 0.02 ? summit.x : summit.x + 50
    uniforms.uLava.value = THREE.MathUtils.damp(uniforms.uLava.value, lava, ch === 'eruption' ? 1.2 : 3, dt)
    uniforms.uCooled.value = THREE.MathUtils.damp(uniforms.uCooled.value, cooled, 2, dt)
    power.current = THREE.MathUtils.damp(power.current, pw, 2, dt)
    stage.current = THREE.MathUtils.damp(stage.current, st, 3, dt)
    active.current = act
    // camera
    tmp.pos.set(look.x + Math.cos(az) * Math.cos(el) * dist, look.y + Math.sin(el) * dist, look.z + Math.sin(az) * Math.cos(el) * dist)
    camera.position.lerp(tmp.pos, 1 - Math.exp(-dt * 2.4))
    tmp.cur.lerp(look, 1 - Math.exp(-dt * 2.4))
    if (shake.current) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shake.current, (Math.random() - 0.5) * shake.current, 0))
    camera.lookAt(tmp.cur)
    if (fog.current) { const hi = ch === 'volcano-intro' ? 1 - smooth(0, 0.55, p) : 0; fog.current.near = lerp(9, 16, hi); fog.current.far = lerp(30, 60, hi) }
    if (fill.current) fill.current.intensity = show.current * 2.6
    if (craterLight.current) craterLight.current.intensity = (4 + Math.sin(t * 9) * 0.8 + Math.sin(t * 23) * 0.5) * (0.3 + power.current)
    for (const k in labels.current) {
      const el = labels.current[k]
      if (el) el.style.opacity = act === k && show.current > 0.5 ? 1 : 0
    }
  })

  return (
    <>
      <Sky distance={4500} sunPosition={[-40, 12, -60]} turbidity={4} rayleigh={2.4} mieCoefficient={0.005} mieDirectionalG={0.85} />
      <fog ref={fog} attach="fog" args={['#aeb8c0', 9, 30]} />
      <directionalLight ref={fill} position={[10, 3, 1]} intensity={0} color="#fff0e0" />
      <hemisphereLight args={['#dfe6f0', '#3a3026', 0.55]} />
      <directionalLight position={[-6, 5, -7]} intensity={2.2} color="#ffe2c4" />
      <directionalLight position={[6, 3, 6]} intensity={0.35} color="#9fb3d1" />
      <mesh geometry={geo} material={mat} />
      {/* surroundings so the tile edge melts into haze */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
        <ringGeometry args={[W * 0.49, 60, 64]} />
        <meshStandardMaterial color="#3d4a33" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]}>
        <planeGeometry args={[W, W]} />
        <meshStandardMaterial color="#1d3346" roughness={0.25} metalness={0.2} transparent opacity={0.0} />
      </mesh>
      <mesh position={[0, -DEPTH / 2 - 0.04, 0]} material={baseMat}>
        <boxGeometry args={[W - 0.02, DEPTH - 0.04, W - 0.02]} />
      </mesh>
      <pointLight ref={craterLight} position={[summit.x, summit.y + 0.3, summit.z]} color="#ff6a2a" distance={5} decay={1.5} />
      <Plume origin={summit} power={power} />
      <Fountain origin={summit} power={power} />
      <Interior geo={geo} summit={summit} show={show} stage={stage} active={active} />
      {VOLCANO_PARTS.map((pt) => {
        const pos = parts[pt.key] || [summit.x - 0.4, heightAt(geo, summit.x - 0.4, summit.z + 1.3) + 0.05, summit.z + 1.3]
        return (
          <Html key={pt.key} position={pos} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
            <span ref={(el) => (labels.current[pt.key] = el)} className="scene-label">{pt.name}</span>
          </Html>
        )
      })}
    </>
  )
}
