import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Rotate3d, Sprout, TriangleAlert, Mountain, Gem, Zap, Building2, CloudFog, Wind, Bird, Flame, Droplets, ArrowUpFromDot } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import SubHead from '../components/SubHead'
import Reveal from '../components/Reveal'
import LazyCanvas from '../components/LazyCanvas'
import VolcanoTypes3D from '../three/VolcanoTypes3D'
import VolcanoParts from './volcano/VolcanoParts'
import EruptionStages from './volcano/EruptionStages'
import { ACTIVITY_TYPES, SHAPES, BENEFITS, HARMS } from '../data/content'
import s from './volcano/Volcano.module.css'

const PROFILE = {
  shield: 'M2 30 C 20 22, 40 12, 50 11 C 60 12, 80 22, 98 30 Z',
  cinder: 'M22 30 L 42 9 L 58 9 L 78 30 Z',
  composite: 'M8 30 C 30 26, 40 14, 46 4 L 54 4 C 60 14, 70 26, 92 30 Z',
}
const B_ICONS = [Mountain, Sprout, Gem, Zap]
const H_ICONS = [Building2, CloudFog, Wind, Bird]

function Intro() {
  const terms = [
    { icon: Flame, t: 'الصهارة', d: 'صخور منصهرة شديدة الحرارة توجد تحت سطح الأرض، ومعها غازات ذائبة.' },
    { icon: Droplets, t: 'الحمم البركانية', d: 'الاسم الذي نطلقه على الصهارة بعد أن تخرج إلى سطح الأرض.' },
    { icon: ArrowUpFromDot, t: 'الثوران', d: 'خروج الحمم والغازات والرماد من البركان إلى السطح والجو.' },
  ]
  return (
    <div className={s.intro}>
      <Reveal className={s.introText}>
        <h3 className={s.h3}>ما البركان؟</h3>
        <p>البركان فتحة في القشرة الأرضية تخرج منها الصخور المنصهرة والغازات من باطن الأرض. في أعماق الأرض تكون الحرارة عالية جداً، فتنصهر بعض الصخور في الوشاح العلوي أو أسفل القشرة وتتكوّن <strong>الصهارة</strong>.</p>
        <p>الصهارة أخف من الصخور الصلبة المحيطة بها، لذلك تصعد ببطء إلى أعلى وتتجمع في خزانات تحت الأرض. وعندما يزداد ضغط الغازات فيها، تشق طريقها عبر الشقوق إلى السطح، فتخرج على شكل <strong>حمم بركانية</strong> وغازات ورماد. ومع تكرار الثوران تتراكم هذه المواد فيتكوّن الجبل البركاني.</p>
      </Reveal>
      <dl className={s.terms}>
        {terms.map(({ icon: I, t, d }, i) => (
          <Reveal key={t} delay={i * 0.08} className={s.term}>
            <dt><span className={s.termIcon}><I size={20} /></span>{t}</dt>
            <dd>{d}</dd>
          </Reveal>
        ))}
      </dl>
    </div>
  )
}

function Activity() {
  return (
    <div className={s.activity}>
      {ACTIVITY_TYPES.map((a, i) => (
        <Reveal key={a.en} delay={i * 0.08} className={s.actRow}>
          <span className={`${s.status} ${s['st' + i]}`} aria-hidden="true"><i /></span>
          <div>
            <h4>{a.name} <span className={s.enSmall}>{a.en}</span></h4>
            <p>{a.text}</p>
            <p className={s.example}>{a.example}</p>
          </div>
        </Reveal>
      ))}
    </div>
  )
}

function Shapes() {
  const [type, setType] = useState('composite')
  const cur = SHAPES.find((x) => x.key === type)
  return (
    <div className={s.shapes}>
      <Reveal className={s.shapeStage}>
        <LazyCanvas className={s.shapeCanvas} camera={{ position: [0, 2.4, 7.4], fov: 38 }} label={`مجسم ثلاثي الأبعاد: ${cur.name}`}>
          <VolcanoTypes3D type={type} />
        </LazyCanvas>
        <span className={`canvas-hint ${s.shapeHint}`}><Rotate3d /> اسحبي لتدوير المجسم</span>
      </Reveal>
      <div className={s.shapeSide}>
        <div className={s.shapeTabs} role="tablist" aria-label="أشكال البراكين">
          {SHAPES.map((x) => (
            <button key={x.key} role="tab" aria-selected={type === x.key} className={`${s.shapeTab} ${type === x.key ? s.on : ''}`} onClick={() => setType(x.key)}>
              <svg viewBox="0 0 100 32" aria-hidden="true"><path d={PROFILE[x.key]} /></svg>
              <span>{x.name}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={type} className={s.shapeInfo} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .4 }}>
            <h4>{cur.name} <span className={s.enSmall}>{cur.en}</span></h4>
            <p>{cur.text}</p>
            <p className={s.example}>{cur.example}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function ProsCons() {
  return (
    <div className={s.versus}>
      <div className={`${s.col} ${s.pros}`}>
        <Reveal className={s.colHead}><Sprout /> <h4>الفوائد</h4></Reveal>
        {BENEFITS.map((b, i) => { const I = B_ICONS[i]; return (
          <Reveal key={b.title} delay={i * 0.07} className={s.vItem}>
            <span className={s.vIcon}><I size={20} /></span>
            <div><strong>{b.title}</strong><p>{b.text}</p></div>
          </Reveal>
        ) })}
      </div>
      <div className={s.vsMark} aria-hidden="true"><span>مقابل</span></div>
      <div className={`${s.col} ${s.cons}`}>
        <Reveal className={s.colHead}><TriangleAlert /> <h4>الأضرار</h4></Reveal>
        {HARMS.map((b, i) => { const I = H_ICONS[i]; return (
          <Reveal key={b.title} delay={i * 0.07} className={s.vItem}>
            <span className={s.vIcon}><I size={20} /></span>
            <div><strong>{b.title}</strong><p>{b.text}</p></div>
          </Reveal>
        ) })}
      </div>
    </div>
  )
}

export default function Volcanoes() {
  return (
    <section id="volcanoes" className={`band ${s.section}`}>
      <div className="container">
        <SectionHeader kicker="البراكين" title="حين تتنفس الأرض نارًا" lead="البراكين من أقوى الظواهر الطبيعية وأجملها، فهي تهدم وتبني في الوقت نفسه. تعرّفي على تكوينها وأجزائها وأنواعها وكيف تثور." />
        <Intro />

        <div className={s.block}>
          <SubHead title="أجزاء البركان" text="اضغطي على النقاط المضيئة في الرسم لتظهر لك نافذة تعرّف بكل جزء." />
          <Reveal><VolcanoParts /></Reveal>
        </div>

        <div className={s.block}>
          <SubHead title="أنواع البراكين حسب نشاطها" text="يصنّف العلماء البراكين حسب احتمال ثورانها." />
          <Activity />
        </div>

        <div className={s.block}>
          <SubHead title="الأشكال الرئيسية للبراكين" text="يختلف شكل البركان حسب نوع الحمم ولزوجتها وطريقة ثورانها. اختاري شكلاً لتشاهدي مجسمه." />
          <Shapes />
        </div>

        <div className={s.block}>
          <SubHead title="كيف يحدث الثوران البركاني؟" text="تابعي المراحل الخمس بالتتابع، أو اضغطي على أي مرحلة لعرضها." />
          <Reveal><EruptionStages /></Reveal>
        </div>

        <div className={s.block}>
          <SubHead title="فوائد البراكين وأضرارها" text="للبراكين وجهان: وجه يبني الأرض ويغنيها، ووجه يهدد الحياة والممتلكات." />
          <ProsCons />
        </div>
      </div>
    </section>
  )
}
