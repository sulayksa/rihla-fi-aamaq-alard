import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Thermometer, Layers, Ruler, Rotate3d, Lightbulb } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import LazyCanvas from '../components/LazyCanvas'
import Reveal from '../components/Reveal'
import EarthLayers3D from '../three/EarthLayers3D'
import { LAYERS } from '../data/content'
import s from './Earth.module.css'

const HEAT = { crust: 12, mantle: 55, outer: 85, inner: 100 }

export default function Earth() {
  const [active, setActive] = useState('crust')
  const L = LAYERS.find((l) => l.key === active)
  return (
    <section id="earth" className={`band ${s.section}`}>
      <div className="container">
        <SectionHeader
          kicker="اكتشفي كوكب الأرض"
          title="أربع طبقات تحت أقدامنا"
          lead="لو استطعنا أن نقطع الأرض كما نقطع الخوخة، لرأينا طبقات متتالية تختلف في حرارتها وحالتها. اضغطي على أي طبقة في المجسم لتتعرفي عليها، ويمكنك تدويره وتكبيره."
        />
        <div className={s.grid}>
          <Reveal className={s.stage}>
            <LazyCanvas className={s.canvas} camera={{ position: [0, 1.2, 6], fov: 40 }} label="مجسم ثلاثي الأبعاد لمقطع عرضي في الأرض يوضح طبقاتها الأربع">
              <EarthLayers3D active={active} setActive={setActive} />
            </LazyCanvas>
            <div className={s.stageFoot}>
              <span className="canvas-hint"><Rotate3d /> اسحبي للتدوير • مرّري أو قرّبي بإصبعين للتكبير</span>
              <span className={s.note}>سُمك القشرة مكبّر في المجسم ليظهر بوضوح</span>
            </div>
          </Reveal>

          <div className={s.panel}>
            <div className={s.tabs} role="tablist" aria-label="طبقات الأرض">
              {LAYERS.map((l) => (
                <button key={l.key} role="tab" aria-selected={active === l.key} className={`${s.tab} ${active === l.key ? s.on : ''}`} onClick={() => setActive(l.key)}>
                  <span className={s.dot} style={{ background: l.color }} />{l.name}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.article key={L.key} className={s.card} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .45, ease: [0.22, 1, 0.36, 1] }}>
                <div className={s.cardHead}>
                  <h3>{L.name}</h3>
                  <span className={s.en}>{L.en}</span>
                </div>
                <p className={s.text}>{L.text}</p>
                <dl className={s.stats}>
                  <div><dt><Layers size={16} /> الحالة</dt><dd>{L.state}</dd></div>
                  <div><dt><Ruler size={16} /> السُّمك</dt><dd>{L.thickness}</dd></div>
                  <div className={s.wide}><dt><Thermometer size={16} /> درجة الحرارة</dt><dd>{L.temp}</dd>
                    <div className={s.heat}><motion.span initial={{ width: 0 }} animate={{ width: HEAT[L.key] + '%' }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} /></div>
                  </div>
                </dl>
                <p className={s.fact}><Lightbulb size={18} /> {L.fact}</p>
              </motion.article>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
