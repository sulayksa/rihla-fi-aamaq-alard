import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, ChevronRight, ChevronLeft, Gauge } from 'lucide-react'
import { ERUPTION_STAGES } from '../../data/content'
import { useInView } from '../../hooks/useInView'
import s from './Volcano.module.css'

const PRESSURE = [22, 62, 88, 100, 18]
const T = { duration: 1.1, ease: [0.22, 1, 0.36, 1] }

function Scene({ st }) {
  const magmaRy = [26, 40, 44, 34, 24][st]
  const conduitTop = [440, 440, 250, 150, 440][st]
  const erupt = st === 3
  const cooled = st === 4
  return (
    <svg viewBox="0 0 800 520" className={s.stageSvg} role="img" aria-label={`المرحلة ${st + 1}: ${ERUPTION_STAGES[st].title}`}>
      <defs>
        <radialGradient id="es-mag" cx="50%" cy="45%" r="60%"><stop offset="0" stopColor="#ffe08a" /><stop offset=".5" stopColor="#ff8a6a" /><stop offset="1" stopColor="#e04f72" /></radialGradient>
        <linearGradient id="es-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b383ad" /><stop offset="1" stopColor="#ecc8d9" /></linearGradient>
        <linearGradient id="es-lava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd27a" /><stop offset="1" stopColor="#f2546f" /></linearGradient>
        <filter id="es-blur"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      <rect x="0" y="330" width="800" height="190" fill="#f3d3e0" />
      <path d="M0 360 C 250 352, 550 372, 800 358" stroke="#fff" strokeOpacity=".6" fill="none" />
      <path d="M0 400 C 250 410, 550 392, 800 404" stroke="#fff" strokeOpacity=".6" fill="none" />

      {/* new land layer after eruption */}
      <motion.path d="M70 332 C 200 300, 300 210, 360 150 L 440 150 C 500 210, 600 300, 730 332 Z" fill="#9a6a92" initial={false} animate={{ opacity: cooled ? 1 : 0 }} transition={T} />
      <path d="M110 332 C 220 300, 310 220, 368 160 L 432 160 C 490 220, 580 300, 690 332 Z" fill="url(#es-cone)" />

      {/* cracks */}
      <motion.g initial={false} animate={{ opacity: st === 2 ? 1 : 0 }} transition={T} stroke="#7a4c70" strokeWidth="2.2" fill="none" strokeLinecap="round">
        <path d="M330 250 l-14 18 l8 10 l-12 16" /><path d="M478 240 l12 16 l-6 12 l14 18" />
        <path d="M250 330 q -20 -6 -40 0" stroke="#d8608f" /><path d="M570 330 q 20 -6 40 0" stroke="#d8608f" />
      </motion.g>

      {/* conduit + side cracks filled with magma */}
      <motion.rect x="392" width="16" rx="4" fill="url(#es-lava)" initial={false} animate={{ y: conduitTop, height: 452 - conduitTop, opacity: cooled ? 0.25 : 1 }} transition={T} />

      {/* chamber */}
      <motion.ellipse cx="400" cy="460" rx="150" fill="#ff8a6a" filter="url(#es-blur)" initial={false} animate={{ ry: magmaRy + 10, opacity: st === 1 ? 0.9 : 0.5 }} transition={T} />
      <motion.ellipse cx="400" cy="460" rx="130" fill="url(#es-mag)" initial={false} animate={{ ry: magmaRy }} transition={T} />
      {/* rising blobs of magma from below */}
      <motion.g initial={false} animate={{ opacity: st === 0 ? 1 : 0 }} transition={T}>
        {[340, 400, 460].map((x, i) => <circle key={x} cx={x} cy="505" r="9" fill="#ff9a7a" className={s.rise} style={{ animationDelay: `${i * -0.8}s` }} />)}
      </motion.g>
      {/* gas bubbles */}
      <motion.g initial={false} animate={{ opacity: st === 1 || st === 2 ? 1 : 0 }} transition={T}>
        {[[350, 470], [380, 448], [420, 474], [450, 452], [400, 462], [365, 482], [438, 486]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={4 + (i % 3) * 2} fill="#fff" fillOpacity=".75" className={s.bubble} style={{ animationDelay: `${i * -0.35}s` }} />
        ))}
      </motion.g>

      {/* eruption */}
      <motion.g initial={false} animate={{ opacity: erupt ? 1 : 0 }} transition={{ duration: .6 }}>
        <ellipse cx="400" cy="150" rx="60" ry="22" fill="#ffb27a" filter="url(#es-blur)" />
        <path d="M370 150 Q 330 210 300 260 Q 280 290 262 322" stroke="url(#es-lava)" strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M430 150 Q 470 210 500 260 Q 520 292 536 322" stroke="url(#es-lava)" strokeWidth="9" fill="none" strokeLinecap="round" />
        {[[400, 96, 38], [440, 64, 44], [360, 70, 32], [400, 34, 34], [482, 40, 28], [330, 36, 24]].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#d9ccd7' : '#ebdfe7'} className={s.puff} style={{ animationDelay: `${i * -0.6}s` }} />
        ))}
        {[[380, 120], [420, 112], [450, 128], [350, 128], [470, 100]].map(([x, y], i) => <circle key={'e' + i} cx={x} cy={y} r="4.5" fill="#ff8a6a" className={s.spark} style={{ animationDelay: `${i * -0.3}s` }} />)}
      </motion.g>

      {/* cooled lava = new rock */}
      <motion.g initial={false} animate={{ opacity: cooled ? 1 : 0 }} transition={T}>
        <path d="M370 152 Q 330 210 300 260 Q 280 290 262 322" stroke="#6f4569" strokeWidth="11" fill="none" strokeLinecap="round" />
        <path d="M430 152 Q 470 210 500 260 Q 520 292 536 322" stroke="#6f4569" strokeWidth="9" fill="none" strokeLinecap="round" />
        <text x="600" y="250" className={s.svgNote}>طبقة صخرية جديدة</text>
        <path d="M596 244 L 560 266" stroke="#b9446f" strokeWidth="1.5" />
      </motion.g>
    </svg>
  )
}

export default function EruptionStages() {
  const [st, setSt] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [ref, inView] = useInView({ rootMargin: '0px' })
  useEffect(() => {
    if (!playing || !inView) return
    const id = setTimeout(() => setSt((v) => (v + 1) % ERUPTION_STAGES.length), 5200)
    return () => clearTimeout(id)
  }, [st, playing, inView])
  const go = (i) => { setSt(i); setPlaying(false) }
  const cur = ERUPTION_STAGES[st]
  return (
    <div ref={ref} className={s.erupt}>
      <div className={s.eruptFig}>
        <Scene st={st} />
        <div className={s.gauge} aria-label={`ضغط الغازات ${PRESSURE[st]}%`}>
          <Gauge size={16} /><span>ضغط الغازات</span>
          <div className={s.gaugeBar}><motion.i initial={false} animate={{ height: PRESSURE[st] + '%' }} transition={T} /></div>
        </div>
      </div>
      <div className={s.eruptSide}>
        <ol className={s.steps}>
          {ERUPTION_STAGES.map((e, i) => (
            <li key={i}>
              <button className={`${s.step} ${i === st ? s.stepOn : ''} ${i < st ? s.stepDone : ''}`} onClick={() => go(i)} aria-current={i === st ? 'step' : undefined}>
                <span className={s.stepDot}>{i + 1}</span><span>{e.title}</span>
                {i === st && playing && <motion.span key={st} className={s.stepTimer} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 5.2, ease: 'linear' }} />}
              </button>
            </li>
          ))}
        </ol>
        <AnimatePresence mode="wait">
          <motion.p key={st} className={s.stepText} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .4 }}>{cur.text}</motion.p>
        </AnimatePresence>
        <div className={s.controls}>
          <button className={s.ctrl} onClick={() => go((st + ERUPTION_STAGES.length - 1) % ERUPTION_STAGES.length)} aria-label="المرحلة السابقة"><ChevronRight /></button>
          <button className={`${s.ctrl} ${s.play}`} onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'إيقاف مؤقت' : 'تشغيل'}>{playing ? <Pause /> : <Play />}{playing ? 'إيقاف' : 'تشغيل تلقائي'}</button>
          <button className={s.ctrl} onClick={() => go((st + 1) % ERUPTION_STAGES.length)} aria-label="المرحلة التالية"><ChevronLeft /></button>
        </div>
      </div>
    </div>
  )
}
