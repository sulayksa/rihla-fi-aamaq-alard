import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useInView, prefersReducedMotion } from '../../hooks/useInView'
import s from './Quake.module.css'

// Elastic rebound: a road crossing a fault bends slowly, then snaps.
export function Rebound() {
  const [ref, inView] = useInView({ rootMargin: '0px' })
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    if (!inView) return
    const id = setInterval(() => setPhase((p) => (p + 1) % 3), 2200)
    return () => clearInterval(id)
  }, [inView])
  const bend = phase === 0 ? 0 : phase === 1 ? 26 : 0
  const slip = phase === 2 ? 26 : 0
  const labels = ['الصخور ثابتة', 'تتراكم الطاقة وتنثني الصخور', 'تنكسر الصخور وتتحرر الطاقة']
  return (
    <figure ref={ref} className={s.rebound}>
      <svg viewBox="0 0 400 220" role="img" aria-label="رسم يوضح تراكم الطاقة في الصخور ثم تحررها فجأة">
        <rect x="0" y="0" width="400" height="108" rx="16" fill="#fbe7ef" />
        <rect x="0" y="112" width="400" height="108" rx="16" fill="#efe8fb" />
        <line x1="0" y1="110" x2="400" y2="110" stroke="#b9446f" strokeWidth="2" strokeDasharray="6 6" />
        <motion.path initial={false} animate={{ d: `M200 0 C 200 50, ${200 + bend} 80, ${200 + bend + slip} 108` }} transition={{ duration: phase === 2 ? 0.25 : 1.6, ease: phase === 2 ? 'easeOut' : 'easeInOut' }} stroke="#37313b" strokeWidth="10" fill="none" strokeLinecap="round" />
        <motion.path initial={false} animate={{ d: `M${200 - bend - slip} 112 C ${200 - bend} 140, 200 170, 200 220` }} transition={{ duration: phase === 2 ? 0.25 : 1.6, ease: phase === 2 ? 'easeOut' : 'easeInOut' }} stroke="#37313b" strokeWidth="10" fill="none" strokeLinecap="round" />
        <motion.g initial={false} animate={{ opacity: phase === 2 ? 1 : 0, scale: phase === 2 ? 1 : 0.5 }} style={{ transformOrigin: '200px 110px' }} transition={{ duration: .3 }}>
          {[24, 44, 64].map((r) => <circle key={r} cx="200" cy="110" r={r} fill="none" stroke="#d8608f" strokeWidth="2" opacity={1 - r / 80} />)}
        </motion.g>
        <text x="16" y="30" className={s.svgSmall}>الكتلة الصخرية الأولى</text>
        <text x="16" y="205" className={s.svgSmall}>الكتلة الصخرية الثانية</text>
      </svg>
      <figcaption>
        {labels.map((l, i) => <span key={i} className={phase === i ? s.capOn : ''}>{l}</span>)}
      </figcaption>
    </figure>
  )
}

// Earthquake anatomy: focus, epicenter, fault and expanding waves.
export function QuakeAnatomy({ active, setActive }) {
  const F = [330, 300], E = [282, 120]
  const hl = (k) => (active === k ? s.hl : active ? s.dim : '')
  return (
    <svg viewBox="0 0 640 400" className={s.anatomy} role="img" aria-label="رسم يوضح بؤرة الزلزال ومركزه السطحي والصدع والموجات الزلزالية">
      <defs>
        <linearGradient id="qa-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7d5e2" /><stop offset="1" stopColor="#e9c7dc" /></linearGradient>
        <linearGradient id="qa-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6defa" /><stop offset="1" stopColor="#d6c8f2" /></linearGradient>
        <clipPath id="qa-clip"><rect x="20" y="120" width="600" height="270" rx="6" /></clipPath>
      </defs>
      {/* surface (perspective top) */}
      <path d="M20 120 L 120 50 L 640 50 L 620 120 Z" fill="#fdf0f5" stroke="#f1dfe7" />
      <path d="M620 120 L 640 50 L 640 320 L 620 390 Z" fill="#e7d3e3" />
      {/* two blocks split by inclined fault */}
      <path d="M20 120 L 260 120 L 400 390 L 20 390 Z" fill="url(#qa-a)" />
      <path d="M260 120 L 620 120 L 620 390 L 400 390 Z" fill="url(#qa-b)" />
      <g className={hl('fault')}>
        <path d="M260 120 L 400 390" stroke="#b9446f" strokeWidth="4" />
        <path d="M260 120 L 330 50" stroke="#b9446f" strokeWidth="3" strokeDasharray="5 5" />
      </g>
      {/* waves */}
      <g clipPath="url(#qa-clip)" className={hl('waves')}>
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={F[0]} cy={F[1]} r="10" fill="none" stroke="#d8608f" strokeWidth="2.2" className={s.wave} style={{ animationDelay: `${i * 0.75}s` }} />
        ))}
      </g>
      {/* epicenter */}
      <g className={hl('epicenter')}>
        <line x1={E[0]} y1={E[1]} x2={F[0]} y2={F[1]} stroke="#8a8190" strokeDasharray="4 6" />
        <ellipse cx={E[0]} cy={E[1] - 20} rx="30" ry="9" fill="none" stroke="#9a83d9" strokeWidth="2" className={s.epiRing} />
        <circle cx={E[0]} cy={E[1] - 20} r="7" fill="#9a83d9" />
      </g>
      {/* focus */}
      <g className={hl('focus')}>
        <circle cx={F[0]} cy={F[1]} r="18" fill="#ff8a6a" opacity=".3" className={s.focusGlow} />
        <path d={`M${F[0]} ${F[1] - 12} l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1z`} fill="#f2546f" />
      </g>
      <text x="48" y="160" className={s.svgSmall}>كتلة صخرية</text>
      <text x="500" y="160" className={s.svgSmall}>كتلة صخرية</text>
    </svg>
  )
}

const SPOTS = { focus: [330, 300], epicenter: [282, 100], fault: [372, 340], waves: [440, 230] }
export const ANATOMY_SPOTS = SPOTS

// Particle motion of the three wave types.
export function WaveMotion({ type }) {
  const ref = useRef()
  const [wrap, inView] = useInView({ rootMargin: '0px' })
  useEffect(() => {
    const c = ref.current
    if (!c || !inView) return
    const g = c.getContext('2d')
    let raf, t0 = performance.now()
    const still = prefersReducedMotion()
    const draw = (now) => {
      const W = c.clientWidth, H = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1)
      if (c.width !== W * dpr) { c.width = W * dpr; c.height = H * dpr }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      const t = still ? 0 : (now - t0) / 1000
      const k = (Math.PI * 2) / Math.max(180, W * 0.42)
      const speed = 2.2
      if (type === 'p') {
        // compression: vertical lines bunch together and spread apart
        for (let x0 = 10; x0 < W + 20; x0 += 13) {
          const x = x0 + Math.sin(k * x0 + t * speed) * 7
          const comp = Math.cos(k * x0 + t * speed)
          g.strokeStyle = comp < 0 ? '#d8608f' : '#e9b2c8'
          g.lineWidth = 2.2
          g.beginPath(); g.moveTo(x, H * 0.22); g.lineTo(x, H * 0.78); g.stroke()
        }
      } else if (type === 's') {
        for (let x0 = 10; x0 < W + 20; x0 += 13) {
          const y = Math.sin(k * x0 + t * speed) * H * 0.2
          g.strokeStyle = '#9a83d9'; g.lineWidth = 2.2
          g.beginPath(); g.moveTo(x0, H * 0.3 + y); g.lineTo(x0, H * 0.7 + y); g.stroke()
        }
      } else {
        // surface waves: rolling ground with houses
        g.fillStyle = '#f6d6e2'
        g.beginPath(); g.moveTo(0, H)
        for (let x = 0; x <= W; x += 4) g.lineTo(x, H * 0.55 + Math.sin(k * x + t * speed) * H * 0.12 * Math.min(1, x / 60))
        g.lineTo(W, H); g.closePath(); g.fill()
        for (let x0 = 30; x0 < W; x0 += 34) {
          const amp = Math.min(1, x0 / 60)
          const y = H * 0.55 + Math.sin(k * x0 + t * speed) * H * 0.12 * amp
          const ox = Math.cos(k * x0 + t * speed) * 6 * amp
          g.fillStyle = '#e39a2d'; g.beginPath(); g.arc(x0 + ox, y - 6, 5, 0, Math.PI * 2); g.fill()
        }
        g.strokeStyle = '#d8608f'; g.lineWidth = 2
        g.beginPath()
        for (let x = 0; x <= W; x += 4) { const y = H * 0.55 + Math.sin(k * x + t * speed) * H * 0.12 * Math.min(1, x / 60); x ? g.lineTo(x, y) : g.moveTo(x, y) }
        g.stroke()
      }
      // direction arrow (wave travels left in RTL reading = from right to left)
      g.fillStyle = '#8a8190'; g.font = '13px "IBM Plex Sans Arabic"'; g.textAlign = 'left'
      g.fillText('اتجاه انتقال الموجة ←', 12, 18)
      if (!still) raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [type, inView])
  return <div ref={wrap} className={s.waveBox}><canvas ref={ref} className={s.waveCanvas} aria-hidden="true" /></div>
}
