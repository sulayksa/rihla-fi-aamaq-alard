import React, { useEffect, useRef, useState } from 'react'
import { Activity } from 'lucide-react'
import { useInView } from '../../hooks/useInView'
import s from './Quake.module.css'

// Simulated seismogram: P, then S, then surface waves.
function signal(t, start) {
  let v = Math.sin(t * 37) * 0.012 + Math.sin(t * 23.3) * 0.01
  if (start == null) return v
  const dt = t - start
  const env = (a, d, k) => (dt > a ? Math.exp(-(dt - a) / d) * Math.min(1, (dt - a) * k) : 0)
  v += Math.sin(dt * 55) * 0.16 * env(0, 1.3, 8)
  v += Math.sin(dt * 30 + 1) * 0.42 * env(1.6, 1.6, 4)
  v += Math.sin(dt * 13 + 2) * 0.85 * env(3.2, 2.2, 2.5)
  return v
}

export default function Seismograph() {
  const cv = useRef()
  const quakeAt = useRef(null)
  const pending = useRef(false)
  const [wrap, inView] = useInView({ rootMargin: '0px' })
  const [phase, setPhase] = useState('')
  useEffect(() => {
    const c = cv.current
    if (!c || !inView) return
    const g = c.getContext('2d')
    const hist = []
    let raf, last = performance.now(), clock = 0
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt
      const W = c.clientWidth, H = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1)
      if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr) }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (pending.current) { quakeAt.current = clock; pending.current = false }
      const v = signal(clock, quakeAt.current)
      hist.push(v)
      const penX = W - Math.min(170, W * 0.3)
      const pxPerFrame = 2.2
      const maxLen = Math.ceil(penX / pxPerFrame) + 2
      if (hist.length > maxLen) hist.splice(0, hist.length - maxLen)
      if (quakeAt.current != null) {
        const e = clock - quakeAt.current
        const p = e < 1.6 ? 'p' : e < 3.2 ? 's' : e < 8 ? 'surface' : ''
        setPhase((old) => (old === p ? old : p))
        if (e > 11) { quakeAt.current = null; setPhase('') }
      }
      // paper
      g.clearRect(0, 0, W, H)
      g.fillStyle = '#fffafc'; g.fillRect(0, 0, penX, H)
      g.strokeStyle = 'rgba(216,96,143,.12)'; g.lineWidth = 1
      const shift = (clock * 60 * pxPerFrame) % 24
      for (let x = penX - shift; x > 0; x -= 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
      for (let y = H / 2 % 24; y < H; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(penX, y); g.stroke() }
      // trace
      const mid = H / 2, amp = H * 0.42
      g.strokeStyle = '#37313b'; g.lineWidth = 1.6; g.beginPath()
      for (let i = 0; i < hist.length; i++) {
        const x = penX - (hist.length - 1 - i) * pxPerFrame
        const y = mid - hist[i] * amp
        i ? g.lineTo(x, y) : g.moveTo(x, y)
      }
      g.stroke()
      // instrument: frame shakes with the ground, the heavy mass stays still
      const shake = v * 14
      const fx = penX + 24
      g.save(); g.translate(0, shake)
      g.fillStyle = '#ead3e8'; g.fillRect(fx, H - 22, W - fx - 12, 14)
      g.fillRect(W - 40, 18, 12, H - 30)
      g.fillRect(fx + 40, 18, W - fx - 68, 10)
      g.restore()
      // spring
      g.strokeStyle = '#a77aa8'; g.lineWidth = 2; g.beginPath()
      const sx = fx + 70
      g.moveTo(sx, 28 + shake)
      for (let i = 0; i <= 10; i++) g.lineTo(sx + (i % 2 ? 9 : -9), 28 + shake + ((mid - 28 - shake - 18) * i) / 10)
      g.lineTo(sx, mid - 18); g.stroke()
      // mass + pen arm
      g.fillStyle = '#d8608f'; g.beginPath(); g.roundRect(sx - 20, mid - 18, 40, 36, 8); g.fill()
      g.strokeStyle = '#37313b'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx - 20, mid); g.lineTo(penX, mid - v * amp); g.stroke()
      g.fillStyle = '#37313b'; g.beginPath(); g.arc(penX, mid - v * amp, 4, 0, Math.PI * 2); g.fill()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [inView])

  const trigger = () => { pending.current = true }
  const auto = useRef(false)
  useEffect(() => {
    if (!inView || auto.current) return
    const id = setTimeout(() => { auto.current = true; pending.current = true }, 1200)
    return () => clearTimeout(id)
  }, [inView])
  return (
    <div ref={wrap} className={s.seis}>
      <canvas ref={cv} className={s.seisCanvas} role="img" aria-label="محاكاة لجهاز رصد الزلازل يرسم مخطط الموجات" />
      <div className={s.seisBar}>
        <button className="btn" onClick={trigger}><Activity /> أحدثي زلزالاً</button>
        <div className={s.legend}>
          <span className={phase === 'p' ? s.lOn : ''}><i style={{ background: '#d8608f' }} />الموجات الأولية P تصل أولاً</span>
          <span className={phase === 's' ? s.lOn : ''}><i style={{ background: '#9a83d9' }} />ثم الثانوية S</span>
          <span className={phase === 'surface' ? s.lOn : ''}><i style={{ background: '#e39a2d' }} />ثم السطحية — الأكبر</span>
        </div>
      </div>
    </div>
  )
}
