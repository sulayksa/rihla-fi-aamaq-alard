import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, Gauge, Waves as WavesIcon, Ruler } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import SubHead from '../components/SubHead'
import Reveal from '../components/Reveal'
import { Rebound, QuakeAnatomy, ANATOMY_SPOTS, WaveMotion } from './quake/QuakeVisuals'
import FaultAnim from './quake/Faults'
import Seismograph from './quake/Seismograph'
import { QUAKE_PARTS, WAVES, FAULTS } from '../data/content'
import s from './quake/Quake.module.css'

function Anatomy() {
  const [active, setActive] = useState('focus')
  const cur = QUAKE_PARTS.find((p) => p.key === active)
  return (
    <div className={s.anat}>
      <div className={s.anatFig}>
        <QuakeAnatomy active={active} setActive={setActive} />
        {QUAKE_PARTS.map((p) => {
          const [x, y] = ANATOMY_SPOTS[p.key]
          return (
            <button key={p.key} className={`${s.tag} ${active === p.key ? s.tagOn : ''}`} style={{ left: `${(x / 640) * 100}%`, top: `${(y / 400) * 100}%` }} onClick={() => setActive(p.key)}>
              {p.name}
            </button>
          )
        })}
      </div>
      <div className={s.anatSide}>
        <div className={s.anatList}>
          {QUAKE_PARTS.map((p) => (
            <button key={p.key} className={`${s.anatItem} ${active === p.key ? s.on : ''}`} onClick={() => setActive(p.key)} aria-pressed={active === p.key}>
              <span className={s.anatName}>{p.name}</span>
              <AnimatePresence initial={false}>
                {active === p.key && (
                  <motion.span className={s.anatText} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: .35 }}>
                    {p.text}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function Waves() {
  const [w, setW] = useState('p')
  const cur = WAVES.find((x) => x.key === w)
  return (
    <div className={s.waves}>
      <div className={s.waveTabs} role="tablist" aria-label="أنواع الموجات الزلزالية">
        {WAVES.map((x) => (
          <button key={x.key} role="tab" aria-selected={w === x.key} className={`${s.waveTab} ${s['w_' + x.key]} ${w === x.key ? s.on : ''}`} onClick={() => setW(x.key)}>
            <b>{x.tag}</b><span>{x.name}</span>
          </button>
        ))}
      </div>
      <div className={s.waveStage}>
        <WaveMotion type={w} />
        <AnimatePresence mode="wait">
          <motion.p key={w} className={s.waveMotionTxt} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{cur.motion}</motion.p>
        </AnimatePresence>
      </div>
      <Reveal className={s.tableWrap}>
        <table className={`stack ${s.table}`}>
          <thead><tr><th>نوع الموجة</th><th>السرعة</th><th>طريقة الانتقال</th><th>الأوساط</th><th>التأثير</th></tr></thead>
          <tbody>
            {WAVES.map((x) => (
              <tr key={x.key} className={w === x.key ? s.rowOn : ''}>
                <td data-l="نوع الموجة"><strong>{x.name}</strong> <span className={s.tagLatin}>{x.tag}</span></td>
                <td data-l="السرعة">{x.speed}</td>
                <td data-l="طريقة الانتقال">{x.motion}</td>
                <td data-l="الأوساط">{x.medium}</td>
                <td data-l="التأثير">{x.effect}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Reveal>
    </div>
  )
}

function Faults() {
  const [f, setF] = useState('normal')
  const cur = FAULTS.find((x) => x.key === f)
  return (
    <div className={s.faults}>
      <div className={s.faultFig}><FaultAnim kind={f} /></div>
      <div className={s.faultSide}>
        <div className={s.faultTabs}>
          {FAULTS.map((x) => <button key={x.key} className="chip" aria-pressed={f === x.key} onClick={() => setF(x.key)}>{x.name}</button>)}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={f} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35 }} className={s.faultInfo}>
            <h4>{cur.name}</h4>
            <span className={s.force}>{cur.force}</span>
            <p>{cur.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function Measure() {
  return (
    <>
      <div className={s.measureIntro}>
        <Reveal>
          <p>يرصد العلماء الزلازل بجهاز يسمى <strong>السيزموغراف</strong> (مِرسمة الزلازل). فكرته بسيطة: كتلة ثقيلة معلّقة تبقى شبه ثابتة بسبب القصور الذاتي، بينما يهتز إطار الجهاز مع الأرض، فيسجّل قلمٌ الفرقَ بينهما على شكل خطوط متعرجة تسمى <strong>السيزموغرام</strong>. أجهزة اليوم رقمية، لكنها تعمل بالفكرة نفسها.</p>
        </Reveal>
        <Reveal delay={0.08}>
          <p>من الفرق بين زمن وصول الموجات الأولية والثانوية إلى عدة محطات رصد، يستطيع العلماء تحديد بعد الزلزال ومكان مركزه السطحي.</p>
        </Reveal>
      </div>
      <Reveal><Seismograph /></Reveal>
      <div className={s.mvsi}>
        <Reveal className={s.mCol}>
          <span className={s.mIcon}><Gauge /></span>
          <h4>مقدار الزلزال</h4>
          <p>يقيس <strong>كمية الطاقة</strong> المنطلقة من بؤرة الزلزال، ويُحسب من تسجيلات أجهزة الرصد. للزلزال الواحد مقدار واحد فقط مهما اختلف المكان.</p>
          <p className={s.mNote}>يستخدم العلماء اليوم «مقياس العزم الزلزالي». كل زيادة بمقدار رقم صحيح واحد تعني طاقة أكبر بنحو 32 مرة.</p>
          <div className={s.magScale} aria-hidden="true">
            {[3, 4, 5, 6, 7, 8, 9].map((m, i) => <span key={m} style={{ height: 14 + i * 13 + 'px' }}>{m}</span>)}
          </div>
        </Reveal>
        <div className={s.mVs}><span>الفرق</span></div>
        <Reveal className={s.mCol} delay={0.1}>
          <span className={s.mIcon}><WavesIcon /></span>
          <h4>شدة الزلزال</h4>
          <p>تصف <strong>تأثير الزلزال</strong> في مكان معين: ماذا شعر به الناس، وكيف تأثرت المباني. لذلك تختلف الشدة من مكان لآخر، وتكون أكبر عادة قرب المركز السطحي.</p>
          <p className={s.mNote}>تُقاس بمقياس ميركالي المعدّل، ودرجاته بالأرقام الرومانية من I (لا يُشعر به) إلى XII (دمار شامل).</p>
          <div className={s.intScale} aria-hidden="true">
            {['I', 'III', 'V', 'VII', 'IX', 'XII'].map((r, i) => <span key={r} style={{ opacity: 0.35 + i * 0.13 }}>{r}</span>)}
          </div>
        </Reveal>
      </div>
    </>
  )
}

export default function Earthquakes() {
  return (
    <section id="earthquakes" className={`band ${s.section}`}>
      <div className="container">
        <SectionHeader kicker="الزلازل" title="عندما ترتجف الأرض" lead="الزلزال اهتزاز مفاجئ لسطح الأرض يستمر ثوانيَ معدودة، لكنه يحمل طاقة هائلة تراكمت في الصخور سنوات طويلة." />

        <div className={s.what}>
          <Reveal className={s.whatText}>
            <h3 className={s.h3}>ما الزلزال؟</h3>
            <p>تتعرض صخور القشرة الأرضية لقوى كبيرة بسبب حركة الصفائح التكتونية، فتنثني ببطء وتختزن الطاقة كما تختزنها المسطرة البلاستيكية عندما نثنيها.</p>
            <p>وعندما تزيد القوة على قدرة الصخور على التحمل، تنكسر أو تنزلق فجأة على امتداد صدع، فتتحرر الطاقة المخزّنة دفعة واحدة على شكل <strong>موجات زلزالية</strong> تنتشر في كل الاتجاهات وتهز الأرض.</p>
            <p className={s.causes}><Zap size={18} /> قد تنتج الزلازل أيضاً عن النشاط البركاني، لكن معظمها يحدث عند حدود الصفائح.</p>
          </Reveal>
          <Reveal delay={0.1}><Rebound /></Reveal>
        </div>

        <div className={s.block}>
          <SubHead title="أجزاء الزلزال" text="اختاري أي جزء ليُضاء في الرسم ويظهر تعريفه." />
          <Reveal><Anatomy /></Reveal>
        </div>

        <div className={s.block}>
          <SubHead title="أنواع الموجات الزلزالية" text="تنطلق من البؤرة ثلاثة أنواع من الموجات، تختلف في سرعتها وطريقة حركتها وقوة تأثيرها." />
          <Waves />
        </div>

        <div className={s.block}>
          <SubHead title="أنواع الصدوع" text="الصدع هو الكسر الذي تتحرك عليه الصخور. شاهدي كيف تتحرك الكتل في كل نوع." />
          <Reveal><Faults /></Reveal>
        </div>

        <div className={s.block}>
          <SubHead title="كيف نقيس الزلازل؟" />
          <Measure />
        </div>
      </div>
    </section>
  )
}
