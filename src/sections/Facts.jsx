import React, { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import SectionHeader from '../components/SectionHeader'
import { FACTS } from '../data/content'
import s from './Facts.module.css'

function Fact({ f, i }) {
  const ref = useRef()
  const mx = useMotionValue(0), my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), { stiffness: 200, damping: 20 })
  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width - 0.5); my.set((e.clientY - r.top) / r.height - 0.5)
  }
  const leave = () => { mx.set(0); my.set(0) }
  return (
    <motion.article
      ref={ref}
      className={`${s.fact} ${s['v' + (i % 4)]}`}
      style={{ rotateX: rx, rotateY: ry }}
      onPointerMove={move}
      onPointerLeave={leave}
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.8, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className={s.big}>{f.big}</span>
      <h3>{f.title}</h3>
      <p>{f.text}</p>
      <span className={s.src}>المصدر: {f.src}</span>
    </motion.article>
  )
}

export default function Facts() {
  return (
    <section id="facts" className={`band ${s.section}`}>
      <div className={s.glow} aria-hidden="true" />
      <div className="container">
        <SectionHeader kicker="حقائق مذهلة" title="هل تعلمين؟" lead="حقائق علمية موثوقة عن كوكبنا تكشف كم هو حيّ ومدهش." align="center" />
        <div className={s.grid}>
          {FACTS.map((f, i) => <Fact key={f.title} f={f} i={i} />)}
        </div>
      </div>
    </section>
  )
}
