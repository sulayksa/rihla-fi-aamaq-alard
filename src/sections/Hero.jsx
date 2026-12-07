import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Compass, ArrowDown, MousePointer2, Sparkles } from 'lucide-react'
import LazyCanvas from '../components/LazyCanvas'
import HeroVolcano from '../three/HeroVolcano'
import { scrollToId } from '../hooks/useSmoothScroll'
import s from './Hero.module.css'

const ease = [0.22, 1, 0.36, 1]
const up = (d) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { duration: 1.1, delay: d, ease } })

export default function Hero() {
  const ref = useRef()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yText = useTransform(scrollYProgress, [0, 1], [0, 120])
  const yArt = useTransform(scrollYProgress, [0, 1], [0, -60])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section id="home" ref={ref} className={s.hero}>
      <div className={s.bg} aria-hidden="true">
        <span className={`${s.blob} ${s.b1}`} />
        <span className={`${s.blob} ${s.b2}`} />
        <span className={`${s.blob} ${s.b3}`} />
        <svg className={s.contours} viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse key={i} cx="400" cy="470" rx={90 + i * 52} ry={50 + i * 30} fill="none" stroke="#e9b8cc" strokeWidth="1" opacity={0.55 - i * 0.05} />
          ))}
        </svg>
      </div>

      <div className={`container ${s.grid}`}>
        <motion.div className={s.copy} style={{ y: yText, opacity: fade }}>
          <motion.div {...up(0.1)} className={s.badge}>
            <Sparkles size={15} /> رحلة في أعماق الأرض
          </motion.div>
          <motion.h1 {...up(0.2)} className={s.title}>
            رحلة إلى <span className={s.accent}>أعماق</span> الأرض
          </motion.h1>
          <motion.p {...up(0.3)} className={s.sub}>اكتشفي عالم البراكين والزلازل وأسرار كوكبنا</motion.p>
          <motion.p {...up(0.38)} className={s.desc}>
            من قلب الأرض المشتعل إلى اهتزاز سطحها… اكتشفي أسرار الظواهر الطبيعية التي تشكل عالمنا.
          </motion.p>
          <motion.div {...up(0.48)} className={s.actions}>
            <button className="btn" onClick={() => scrollToId('earth')}><Compass /> ابدئي رحلة الاستكشاف</button>
            <button className="btn ghost" onClick={() => scrollToId('volcanoes')}>اكتشفي المزيد</button>
          </motion.div>
          <motion.div {...up(0.6)} className={s.credit}>
            <span className={s.creditLine} />
            <div>
              <div className={s.creditName}>عمل الطالبة رزان إلياس</div>
              <div className={s.creditGrade}>الصف الثاني المتوسط</div>
            </div>
          </motion.div>
        </motion.div>

        <motion.div className={s.art} style={{ y: yArt }} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, delay: 0.15, ease }}>
          <div className={s.halo} />
          <LazyCanvas className={`${s.canvas} fade-edges`} camera={{ position: [0, 2.3, 8], fov: 38 }} label="مجسم ثلاثي الأبعاد لبركان ثائر تتدفق منه الحمم ويتصاعد منه الدخان">
            <HeroVolcano />
          </LazyCanvas>
          <div className={s.hint}><MousePointer2 size={15} /> حرّكي المؤشر أو المسي المجسم لتحريك البركان</div>
        </motion.div>
      </div>

      <button className={s.scroll} onClick={() => scrollToId('earth')} aria-label="انتقلي إلى القسم التالي">
        <ArrowDown size={18} />
      </button>
    </section>
  )
}
