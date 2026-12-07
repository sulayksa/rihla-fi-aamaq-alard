import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, ArrowLeft, RotateCcw } from 'lucide-react'
import { ACTIVITY_TYPES, BENEFITS, HARMS, WAVES, SAFETY, FACTS, QUIZ, REFERENCES, NAV } from '../data/content'
import { useInView } from '../hooks/useInView'
import { scrollToId } from '../hooks/useSmoothScroll'
import { asset } from '../experience/store'
import './museum.css'

const ease = [0.22, 1, 0.36, 1]
const Rise = ({ children, d = 0, className, as = 'div' }) => {
  const M = motion[as]
  return <M className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.9, delay: d, ease }}>{children}</M>
}
function Head({ kicker, title, lead }) {
  return (
    <header className="m-head">
      <Rise><span className="m-kicker">{kicker}</span></Rise>
      <Rise d={0.05}><h2>{title}</h2></Rise>
      {lead && <Rise d={0.1}><p className="m-lead">{lead}</p></Rise>}
    </header>
  )
}

export function VolcanoMore() {
  return (
    <section className="museum" id="volcano-more">
      <div className="container">
        <Head kicker="البراكين" title="هل كل البراكين خطرة؟" lead="يصنّف العلماء البراكين حسب احتمال ثورانها، ولكل بركان وجهان: وجه يبني الأرض ويغنيها، ووجه يهدد الحياة." />
        <div className="activity">
          {ACTIVITY_TYPES.map((a, i) => (
            <Rise key={a.en} d={i * 0.08} className="act">
              <span className={`act-mark m${i}`} aria-hidden="true" />
              <h3>{a.name} <span className="latin en">{a.en}</span></h3>
              <p>{a.text}</p>
              <p className="ex">{a.example}</p>
            </Rise>
          ))}
        </div>
        <div className="ledger">
          <div>
            <Rise><h3 className="ledger-h">فوائد البراكين</h3></Rise>
            {BENEFITS.map((b, i) => <Rise key={b.title} d={i * 0.05} className="ledger-row"><strong>{b.title}</strong><p>{b.text}</p></Rise>)}
          </div>
          <div>
            <Rise><h3 className="ledger-h harm">أضرار البراكين</h3></Rise>
            {HARMS.map((b, i) => <Rise key={b.title} d={i * 0.05} className="ledger-row"><strong>{b.title}</strong><p>{b.text}</p></Rise>)}
          </div>
        </div>
      </div>
    </section>
  )
}

function signal(t, s) {
  let v = Math.sin(t * 37) * 0.01 + Math.sin(t * 23.3) * 0.008
  if (s == null) return v
  const dt = t - s
  const env = (a, d, k) => (dt > a ? Math.exp(-(dt - a) / d) * Math.min(1, (dt - a) * k) : 0)
  v += Math.sin(dt * 55) * 0.15 * env(0, 1.3, 8)
  v += Math.sin(dt * 30 + 1) * 0.4 * env(1.8, 1.6, 4)
  v += Math.sin(dt * 12 + 2) * 0.85 * env(3.6, 2.3, 2.5)
  return v
}

function Seismograph() {
  const cv = useRef()
  const [wrap, inView] = useInView({ rootMargin: '0px' })
  const [phase, setPhase] = useState('')
  useEffect(() => {
    const c = cv.current
    if (!c || !inView) return
    const g = c.getContext('2d')
    const hist = []
    let raf, last = performance.now(), clock = 0, start = 1.2
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; clock += dt
      if (clock - start > 13) start = clock + 1.5 // repeats automatically
      const W = c.clientWidth, H = c.clientHeight, dpr = Math.min(2, devicePixelRatio || 1)
      if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr) }
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      const e = clock - start
      const v = signal(clock, e >= 0 ? start : null)
      const ph = e < 0 ? '' : e < 1.8 ? 'p' : e < 3.6 ? 's' : e < 9 ? 'surface' : ''
      setPhase((o) => (o === ph ? o : ph))
      hist.push(v)
      const penX = W * 0.86, step = 2
      const maxLen = Math.ceil(penX / step) + 2
      if (hist.length > maxLen) hist.splice(0, hist.length - maxLen)
      g.clearRect(0, 0, W, H)
      g.strokeStyle = 'rgba(26,23,21,.07)'; g.lineWidth = 1
      const shift = (clock * 60 * step) % 30
      for (let x = penX - shift; x > 0; x -= 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
      for (let y = (H / 2) % 30; y < H; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(penX, y); g.stroke() }
      const mid = H / 2, amp = H * 0.44
      g.strokeStyle = '#1a1715'; g.lineWidth = 1.4; g.beginPath()
      for (let i = 0; i < hist.length; i++) { const x = penX - (hist.length - 1 - i) * step, y = mid - hist[i] * amp; i ? g.lineTo(x, y) : g.moveTo(x, y) }
      g.stroke()
      g.strokeStyle = '#1a1715'; g.lineWidth = 2; g.beginPath(); g.moveTo(W, mid); g.lineTo(penX, mid - v * amp); g.stroke()
      g.fillStyle = '#d9481c'; g.beginPath(); g.arc(penX, mid - v * amp, 4, 0, 7); g.fill()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [inView])
  return (
    <figure ref={wrap} className="seis">
      <canvas ref={cv} aria-label="محاكاة لتسجيل جهاز رصد الزلازل" role="img" />
      <figcaption>
        <span className={phase === 'p' ? 'on' : ''}>الموجات الأولية P تصل أولاً</span>
        <span className={phase === 's' ? 'on' : ''}>ثم الموجات الثانوية S</span>
        <span className={phase === 'surface' ? 'on' : ''}>ثم الموجات السطحية، وهي الأكبر</span>
      </figcaption>
    </figure>
  )
}

export function Measure() {
  return (
    <section className="museum" id="measure">
      <div className="container">
        <Head kicker="الزلازل" title="كيف نقيس الزلازل؟" lead="يرصد العلماء الزلازل بجهاز يسمى السيزموغراف (مِرسمة الزلازل): كتلة ثقيلة تبقى شبه ثابتة بينما يهتز الجهاز مع الأرض، فيُسجَّل الفرق بينهما خطوطاً متعرجة تسمى السيزموغرام. وهذا تسجيل يتكرر أمامك تلقائياً." />
        <Rise><Seismograph /></Rise>
        <div className="mvsi">
          <Rise className="mv">
            <h3>مقدار الزلزال</h3>
            <p>يقيس <strong>كمية الطاقة</strong> المنطلقة من البؤرة، ويُحسب من تسجيلات أجهزة الرصد. للزلزال الواحد مقدار واحد فقط مهما اختلف المكان.</p>
            <p className="note">يستخدم العلماء اليوم «مقياس العزم الزلزالي»، وكل زيادة بمقدار رقم صحيح واحد تعني طاقة أكبر بنحو 32 مرة.</p>
          </Rise>
          <Rise className="mv" d={0.08}>
            <h3>شدة الزلزال</h3>
            <p>تصف <strong>تأثير الزلزال</strong> في مكان معيّن: ماذا شعر به الناس وكيف تأثرت المباني، لذلك تختلف من مكان لآخر.</p>
            <p className="note">تُقاس بمقياس ميركالي المعدّل بأرقام رومانية من <span className="latin">I</span> إلى <span className="latin">XII</span>.</p>
          </Rise>
        </div>
        <Rise className="tbl">
          <table className="stack">
            <thead><tr><th>الموجة</th><th>السرعة</th><th>طريقة الحركة</th><th>تنتقل في</th><th>التأثير</th></tr></thead>
            <tbody>{WAVES.map((w) => (
              <tr key={w.key}><td data-l="الموجة"><strong>{w.name}</strong> <span className="latin en">{w.tag}</span></td><td data-l="السرعة">{w.speed}</td><td data-l="طريقة الحركة">{w.motion}</td><td data-l="تنتقل في">{w.medium}</td><td data-l="التأثير">{w.effect}</td></tr>
            ))}</tbody>
          </table>
        </Rise>
      </div>
    </section>
  )
}

export function Safety() {
  const col = (title, sub, items) => (
    <div className="safe-col">
      <Rise><h3>{title}</h3><p className="safe-sub">{sub}</p></Rise>
      <ol>{items.map((it, i) => <Rise as="li" key={it.title} d={i * 0.05}><strong>{it.title}</strong><p>{it.text}</p></Rise>)}</ol>
    </div>
  )
  return (
    <section className="museum" id="safety">
      <div className="container">
        <Head kicker="السلامة والوقاية" title="كيف نحمي أنفسنا؟" lead="لا نستطيع منع الزلازل والبراكين، لكننا نستطيع أن نستعد لها ونعرف التصرف الصحيح، فهذا ما ينقذ الأرواح." />
        <div className="safe">
          {col('أثناء الزلازل', 'انزلي، احتمي، وتمسّكي', SAFETY.quake)}
          {col('أثناء النشاط البركاني', 'ابتعدي، واتبعي التعليمات', SAFETY.volcano)}
        </div>
        <Rise className="emerg">أرقام الطوارئ في المملكة العربية السعودية: <strong>الدفاع المدني 998</strong> · <strong>الطوارئ الموحد 911</strong></Rise>
      </div>
    </section>
  )
}

export function Facts() {
  return (
    <section className="museum dark" id="facts">
      <div className="container">
        <Head kicker="حقائق مذهلة" title="هل تعلمين؟" />
        <div className="facts-grid">
          {FACTS.map((f, i) => (
            <Rise key={f.title} d={(i % 4) * 0.06} className="fact">
              <span className="fact-big">{f.big}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
              <span className="fact-src">المصدر: {f.src}</span>
            </Rise>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Quiz() {
  const [i, setI] = useState(0), [picked, setPicked] = useState(null), [score, setScore] = useState(0), [done, setDone] = useState(false)
  const q = QUIZ[i], answered = picked !== null
  const pick = (k) => { if (answered) return; setPicked(k); if (k === q.a) setScore((v) => v + 1) }
  const next = () => { if (i + 1 >= QUIZ.length) setDone(true); else { setI(i + 1); setPicked(null) } }
  const retry = () => { setI(0); setPicked(null); setScore(0); setDone(false) }
  const L = ['أ', 'ب', 'ج', 'د']
  return (
    <section className="museum" id="quiz">
      <div className="container narrow">
        <Head kicker="الاختبار" title="اختبري معلوماتك" lead="عشرة أسئلة عن طبقات الأرض والبراكين والزلازل. اختاري إجابة لتعرفي فوراً إن كانت صحيحة ولماذا." />
        <div className="quiz">
          {done ? (
            <motion.div className="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <span className="result-n">{score}<small> / {QUIZ.length}</small></span>
              <h3>{score === QUIZ.length ? 'إجابات كاملة، أحسنتِ!' : score >= 8 ? 'ممتاز! فهمك قوي جداً.' : score >= 5 ? 'جيد! راجعي ما أخطأتِ فيه وحاولي مجدداً.' : 'بداية جيدة! تصفحي الرحلة مرة أخرى ثم أعيدي الاختبار.'}</h3>
              <button className="q-btn" onClick={retry}><RotateCcw size={18} /> أعيدي الاختبار</button>
            </motion.div>
          ) : (
            <>
              <div className="q-top"><span>السؤال {i + 1} من {QUIZ.length}</span><span>النقاط: {score}</span></div>
              <div className="q-bar" role="progressbar" aria-valuenow={i + (answered ? 1 : 0)} aria-valuemin={0} aria-valuemax={QUIZ.length} aria-label="التقدم في الاختبار"><motion.i animate={{ width: ((i + (answered ? 1 : 0)) / QUIZ.length) * 100 + '%' }} /></div>
              <AnimatePresence mode="wait">
                <motion.div key={i} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: .35, ease }}>
                  <h3 className="q">{q.q}</h3>
                  <div className="opts">
                    {q.options.map((o, k) => {
                      const st = !answered ? '' : k === q.a ? 'ok' : k === picked ? 'no' : 'fade'
                      return (
                        <button key={k} className={`opt ${st}`} onClick={() => pick(k)} disabled={answered}>
                          <span className="opt-l">{answered && k === q.a ? <Check size={17} /> : answered && k === picked ? <X size={17} /> : L[k]}</span>{o}
                        </button>
                      )
                    })}
                  </div>
                  {answered && (
                    <motion.div className={`fb ${picked === q.a ? 'ok' : 'no'}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} aria-live="polite">
                      <strong>{picked === q.a ? 'إجابة صحيحة' : 'إجابة غير صحيحة'}</strong>
                      <p>{q.why}</p>
                      <button className="q-btn" onClick={next}>{i + 1 >= QUIZ.length ? 'اعرضي النتيجة' : 'السؤال التالي'} <ArrowLeft size={18} /></button>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

const PHOTOS = [
  { f: 'fountain.jpg', t: 'نافورة حمم وتدفق', c: 'نافورة حمم من الشق رقم 20 في منطقة الصدع الشرقي لبركان كيلاويا، هاواي، 2018م.', by: 'USGS' },
  { f: 'msh.jpg', t: 'عمود ثوران انفجاري', c: 'ثوران جبل سانت هيلينز في 18 مايو 1980م، وهو بركان مركّب.', by: 'USGS' },
  { f: 'kilaueaiki.jpg', t: 'نافورة حمم ليلاً', c: 'نافورة حمم بارتفاع نحو 480 متراً في ثوران كيلاويا إيكي عام 1959م.', by: 'USGS' },
  { f: 'pahoehoe.jpg', t: 'حمم باهوهو', c: 'حمم سائلة تبرد فتتجعد على شكل حبال، كيلاويا 1989م.', by: 'USGS · J.D. Griggs' },
  { f: 'channel.jpg', t: 'قناة حمم من الجو', c: 'قناة حمم الشق رقم 8 تجري نحو المحيط، كيلاويا 2018م.', by: 'USGS' },
  { f: 'kliuchevskoi.jpg', t: 'ثوران من الفضاء', c: 'ثوران بركان كليوتشيفسكوي في روسيا كما صوّره روّاد مكوك الفضاء عام 1994م.', by: 'NASA' },
  { f: 'sanandreas.jpg', t: 'صدع سان أندرياس', c: 'الصدع الانزلاقي بين صفيحتي المحيط الهادئ وأمريكا الشمالية في سهل كاريزو، كاليفورنيا.', by: 'USGS' },
  { f: 'seismometer.jpg', t: 'تركيب جهاز رصد زلازل', c: 'علماء يركّبون جهاز رصد زلازل لتسجيل الهزات الارتدادية بعد زلزال ريدجكرست 2019م.', by: 'USGS · E. Cochran' },
]

export function Gallery() {
  const [open, setOpen] = useState(null)
  useEffect(() => {
    if (open === null) return
    const k = (e) => { if (e.key === 'Escape') setOpen(null) }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  }, [open])
  return (
    <section className="museum dark" id="gallery">
      <div className="container">
        <Head kicker="المعرض" title="صور حقيقية من الميدان" lead="صور التقطها علماء هيئة المسح الجيولوجي الأمريكية وروّاد الفضاء في ناسا، وهي ملكية عامة." />
        <div className="gal">
          {PHOTOS.map((p, i) => (
            <Rise key={p.f} d={(i % 4) * 0.05} className={`ph ph${i}`}>
              <button onClick={() => setOpen(i)} aria-label={`تكبير: ${p.t}`}>
                <img src={asset('photos/' + p.f)} alt={p.c} loading="lazy" />
              </button>
              <figcaption><strong>{p.t}</strong><span>{p.c}</span><small>© {p.by}</small></figcaption>
            </Rise>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {open !== null && (
          <motion.div className="lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} role="dialog" aria-modal="true">
            <img src={asset('photos/' + PHOTOS[open].f)} alt={PHOTOS[open].c} />
            <p>{PHOTOS[open].c} <small>— {PHOTOS[open].by}</small></p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

export function Footer() {
  return (
    <>
      <section className="museum refs" id="references">
        <div className="container">
          <Head kicker="المراجع" title="المراجع العلمية ومصادر البيانات" />
          <ul className="ref-list">
            {[...REFERENCES,
              { name: 'بيانات الارتفاعات (مجسمات البراكين)', en: 'AWS Terrain Tiles · Mapzen / SRTM', url: 'https://registry.opendata.aws/terrain-tiles/' },
              { name: 'صور الأقمار الصناعية للبراكين', en: 'Sentinel-2 cloudless by EOX — Copernicus Sentinel data 2020 · Esri World Imagery', url: 'https://s2maps.eu' },
              { name: 'صور الكرة الأرضية', en: 'NASA Blue Marble & Black Marble', url: 'https://visibleearth.nasa.gov/' },
              { name: 'خامات الصخور', en: 'Poly Haven (CC0)', url: 'https://polyhaven.com' },
            ].map((r) => (
              <li key={r.url + r.name}><a href={r.url} target="_blank" rel="noopener noreferrer"><b>{r.name}</b><small className="latin">{r.en}</small></a></li>
            ))}
          </ul>
        </div>
      </section>
      <footer className="foot">
        <div className="container foot-in">
          <h2>رحلة في أعماق الأرض</h2>
          <p className="foot-sub">مشروع تعليمي عن البراكين والزلازل</p>
          <blockquote>تحت كل خطوة نخطوها عالمٌ يتحرك وينبض بالحرارة؛ فالأرض ليست صخراً صامتاً، بل كوكبٌ حيّ يبني جباله ويجدد قشرته منذ ملايين السنين. وكلما عرفنا أسراره أكثر، ازددنا دهشةً بعظمة خلقه.</blockquote>
          <div className="foot-credit"><span>عمل الطالبة رزان إلياس</span><small>الصف الثاني المتوسط</small></div>
          <nav className="foot-nav">{NAV.map((n) => <button key={n.id} onClick={() => scrollToId(n.id)}>{n.label}</button>)}</nav>
        </div>
      </footer>
    </>
  )
}
