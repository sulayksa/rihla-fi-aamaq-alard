import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Rotate3d, MoveHorizontal, Flame, Star } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import SubHead from '../components/SubHead'
import Reveal from '../components/Reveal'
import LazyCanvas from '../components/LazyCanvas'
import PlatesGlobe from '../three/PlatesGlobe'
import BoundarySim from '../three/BoundarySim'
import { BOUNDARIES } from '../data/content'
import s from './Plates.module.css'

const FILTERS = [{ k: -1, name: 'كل الحدود' }, ...BOUNDARIES.map((b, i) => ({ k: i, name: b.name, color: b.color }))]

export default function Plates() {
  const [only, setOnly] = useState(-1)
  const [mode, setMode] = useState('divergent')
  const cur = BOUNDARIES.find((b) => b.key === mode)
  return (
    <section id="plates" className={`band ${s.section}`}>
      <div className="container">
        <SectionHeader kicker="الصفائح التكتونية" title="قطع أحجية عملاقة تتحرك" lead="سطح الأرض ليس قطعة واحدة، بل مقسّم إلى صفائح ضخمة تتحرك ببطء شديد. وعند حدودها تحدث معظم الزلازل وتنشأ معظم البراكين." />

        <div className={s.globeGrid}>
          <Reveal className={s.globeStage}>
            <LazyCanvas className={s.globeCanvas} camera={{ position: [0, 0, 5.6], fov: 42 }} label="مجسم ثلاثي الأبعاد للكرة الأرضية يوضح الصفائح التكتونية الرئيسية وحدودها">
              <PlatesGlobe only={only} />
            </LazyCanvas>
            <span className={`canvas-hint ${s.hint}`}><Rotate3d /> اسحبي لتدوير الكرة الأرضية</span>
          </Reveal>
          <div className={s.globeSide}>
            <Reveal>
              <h3 className={s.h3}>ما الصفائح التكتونية؟</h3>
              <p>هي قطع كبيرة من الغلاف الصخري (القشرة الأرضية والجزء العلوي الصلب من الوشاح)، تطفو فوق طبقة لدنة ساخنة من الوشاح. توجد سبع صفائح رئيسية وعدد من الصفائح الأصغر.</p>
            </Reveal>
            <Reveal delay={0.06}>
              <h3 className={s.h3}>كيف تتحرك؟</h3>
              <p>تسخن صخور الوشاح العميقة فترتفع ببطء، ثم تبرد فتهبط من جديد، مكوّنة <strong>تيارات حمل</strong> بطيئة جداً. هذه التيارات، مع ثقل الصفائح التي تغوص عند حدودها، تحرّك الصفائح بضعة سنتيمترات كل عام.</p>
            </Reveal>
            <Reveal delay={0.1} className={s.arabia}>
              <Star size={18} />
              <p>تقع المملكة العربية السعودية على <strong>الصفيحة العربية</strong>، التي تبتعد عن الصفيحة الإفريقية عند البحر الأحمر، وتتحرك نحو الصفيحة الأوراسية.</p>
            </Reveal>
            <div className={s.filters} role="group" aria-label="تمييز نوع الحدود على الكرة">
              {FILTERS.map((f) => (
                <button key={f.k} className="chip" aria-pressed={only === f.k} onClick={() => setOnly(f.k)}>
                  {f.color && <i className={s.sw} style={{ background: f.color }} />}{f.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={s.block}>
          <SubHead title="ماذا يحدث عند حدود الصفائح؟" text="محاكاة ثلاثية الأبعاد لكل نوع من الحدود. الأسهم على الصفائح تتحرك في اتجاه حركتها." />
          <div className={s.simGrid}>
            <div className={s.simTabs} role="tablist" aria-label="أنواع حدود الصفائح">
              {BOUNDARIES.map((b) => (
                <button key={b.key} role="tab" aria-selected={mode === b.key} className={`${s.simTab} ${mode === b.key ? s.on : ''}`} onClick={() => setMode(b.key)} style={{ '--c': b.color }}>
                  <span className={s.simDot} />
                  <span className={s.simName}>{b.name}</span>
                  <span className={s.simResult}>{b.result}</span>
                </button>
              ))}
              <AnimatePresence mode="wait">
                <motion.p key={mode} className={s.simText} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .35 }}>{cur.text}</motion.p>
              </AnimatePresence>
            </div>
            <Reveal className={s.simStage}>
              <LazyCanvas className={s.simCanvas} camera={{ position: [0, 3.4, 8.2], fov: 42 }} label={`محاكاة ثلاثية الأبعاد: ${cur.name}`}>
                <BoundarySim mode={mode} />
              </LazyCanvas>
              <div className={s.simLegend}>
                <span><Flame size={15} /> صهارة</span>
                <span><i className={s.ring} /> اهتزاز زلزالي</span>
                <span><MoveHorizontal size={15} /> اتجاه الحركة</span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
