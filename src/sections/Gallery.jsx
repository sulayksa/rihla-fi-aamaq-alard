import React, { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronRight, ChevronLeft, Maximize2 } from 'lucide-react'
import SectionHeader from '../components/SectionHeader'
import { makeEarthTexture } from '../three/earthTexture'
import s from './Gallery.module.css'

const Eruption = () => (
  <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="g1-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3e8fb" /><stop offset=".6" stopColor="#fbdbe6" /><stop offset="1" stopColor="#ffd9c9" /></linearGradient>
      <linearGradient id="g1-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7d4f78" /><stop offset="1" stopColor="#b884ad" /></linearGradient>
      <radialGradient id="g1-glow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffd27a" /><stop offset=".5" stopColor="#ff8a6a" stopOpacity=".6" /><stop offset="1" stopColor="#ff8a6a" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width="600" height="400" fill="url(#g1-sky)" />
    {[[300, 110, 70], [350, 70, 60], [250, 80, 50], [310, 30, 55], [400, 40, 40], [210, 40, 36]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#e2d4df' : '#ece1ea'} />)}
    <ellipse cx="300" cy="165" rx="120" ry="60" fill="url(#g1-glow)" />
    <path d="M0 400 L0 330 C 80 320, 140 300, 200 260 C 240 230, 270 190, 285 165 L 315 165 C 330 190, 360 230, 400 260 C 460 300, 520 320, 600 330 L600 400 Z" fill="url(#g1-v)" />
    <path d="M292 168 C 280 210, 250 250, 210 290 C 180 320, 150 340, 120 360" stroke="#ff8a6a" strokeWidth="9" fill="none" strokeLinecap="round" />
    <path d="M292 168 C 280 210, 250 250, 210 290 C 180 320, 150 340, 120 360" stroke="#ffe08a" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M310 168 C 325 210, 350 240, 380 270 C 410 300, 430 320, 450 345" stroke="#ff8a6a" strokeWidth="7" fill="none" strokeLinecap="round" />
    <path d="M0 400 L0 360 C 120 350, 200 370, 300 365 C 420 360, 500 345, 600 355 L600 400Z" fill="#5f3a5b" opacity=".6" />
  </svg>
)

const Lava = () => (
  <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
    <rect width="600" height="400" fill="#4a2a47" />
    {Array.from({ length: 14 }, (_, i) => (
      <path key={i} d={`M-20 ${30 + i * 28} C 120 ${10 + i * 28}, 200 ${60 + i * 28}, 320 ${34 + i * 28} S 520 ${10 + i * 28}, 640 ${40 + i * 28}`} stroke={i % 3 === 0 ? '#ff8a6a' : '#6d4468'} strokeWidth={i % 3 === 0 ? 4 : 16} fill="none" strokeLinecap="round" opacity={i % 3 === 0 ? 0.9 : 1} />
    ))}
    <path d="M60 400 C 140 300, 260 330, 300 250 C 340 170, 460 190, 560 120" stroke="#ffb27a" strokeWidth="26" fill="none" strokeLinecap="round" opacity=".85" />
    <path d="M60 400 C 140 300, 260 330, 300 250 C 340 170, 460 190, 560 120" stroke="#ffe7a0" strokeWidth="8" fill="none" strokeLinecap="round" />
  </svg>
)

const LayersArt = () => {
  const R = [170, 150, 90, 34]
  const C = ['#e8a3bf', '#f0a07c', '#ff8a6a', '#ffd27a']
  const N = ['القشرة', 'الوشاح', 'اللب الخارجي', 'اللب الداخلي']
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
      <rect width="600" height="400" fill="#fbf3f8" />
      <g transform="translate(250 205)">
        <circle r="184" fill="#efe6fb" />
        {R.map((r, i) => <circle key={i} r={r} fill={C[i]} />)}
        {R.map((r, i) => <circle key={'s' + i} r={r} fill="none" stroke="#fff" strokeOpacity=".6" />)}
      </g>
      {N.map((n, i) => (
        <g key={n}>
          <line x1={250 + (R[i] + (R[i + 1] || 0)) / 2} y1={205} x2={470} y2={110 + i * 55} stroke="#8a8190" strokeWidth="1" />
          <circle cx={250 + (R[i] + (R[i + 1] || 0)) / 2} cy={205} r="3.5" fill="#37313b" />
          <text x="478" y={115 + i * 55} fontSize="17" fontWeight="600" fill="#37313b" fontFamily="IBM Plex Sans Arabic" textAnchor="start" direction="rtl">{n}</text>
        </g>
      ))}
    </svg>
  )
}

const WavesArt = () => {
  const row = (y, start, color, label) => {
    let d = `M20 ${y}`
    for (let x = 20; x <= 580; x += 2) {
      const t = (x - 20) / 560
      const e = (a, k) => (t > a ? Math.exp(-(t - a) * k) : 0)
      const v = Math.sin(x * 0.9) * 2 + Math.sin(x * 0.55) * 22 * e(start, 6) + Math.sin(x * 0.3) * 36 * e(start + 0.22, 4) * (color === '#e39a2d' ? 1 : 0.4)
      d += ` L${x} ${y - v}`
    }
    return (<g key={label}><path d={d} stroke={color} strokeWidth="1.8" fill="none" /><text x="580" y={y - 46} textAnchor="end" fontSize="14" fill="#6b5a70" fontFamily="IBM Plex Sans Arabic">{label}</text></g>)
  }
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
      <rect width="600" height="400" fill="#fffafc" />
      {Array.from({ length: 25 }, (_, i) => <line key={i} x1={i * 25} y1="0" x2={i * 25} y2="400" stroke="#f3dbe5" />)}
      {row(100, 0.12, '#d8608f', 'محطة قريبة')}
      {row(220, 0.3, '#9a83d9', 'محطة متوسطة البعد')}
      {row(340, 0.48, '#e39a2d', 'محطة بعيدة')}
    </svg>
  )
}

const SeisArt = () => (
  <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">
    <rect width="600" height="400" fill="#f6f1fd" />
    <rect x="80" y="320" width="440" height="22" rx="8" fill="#a77aa8" />
    <rect x="440" y="80" width="22" height="244" rx="6" fill="#a77aa8" />
    <rect x="300" y="80" width="162" height="16" rx="6" fill="#a77aa8" />
    <path d="M330 96 l12 10 -24 10 24 10 -24 10 24 10 -24 10 12 10" stroke="#7d4f78" strokeWidth="3" fill="none" />
    <rect x="304" y="166" width="56" height="50" rx="10" fill="#d8608f" />
    <path d="M304 191 L 220 191" stroke="#37313b" strokeWidth="4" />
    <rect x="90" y="150" width="140" height="150" rx="70" fill="#fff" stroke="#e9b2c8" strokeWidth="3" />
    <path d="M100 191 L 118 191 L 124 175 L 132 210 L 140 160 L 150 220 L 160 185 L 170 196 L 180 188 L 220 191" stroke="#37313b" strokeWidth="2" fill="none" />
    <circle cx="220" cy="191" r="5" fill="#37313b" />
    <text x="160" y="340" textAnchor="middle" fontSize="15" fill="#fff" fontFamily="IBM Plex Sans Arabic">أسطوانة التسجيل</text>
    <text x="332" y="244" textAnchor="middle" fontSize="15" fill="#6b5a70" fontFamily="IBM Plex Sans Arabic">كتلة ثقيلة</text>
  </svg>
)

function PlatesMap() {
  const url = useMemo(() => makeEarthTexture({ w: 1200, boundaries: true }).image.toDataURL('image/png'), [])
  return <img src={url} alt="" />
}

const ITEMS = [
  { title: 'البراكين', cap: 'بركان مركّب يثور: سحابة من الرماد والغازات، وحمم تسيل على جوانبه.', Art: Eruption, wide: true },
  { title: 'الحمم البركانية', cap: 'تبرد الحمم من الخارج أولاً فتتكوّن قشرة داكنة، بينما يبقى داخلها متوهجاً ومنصهراً.', Art: Lava },
  { title: 'طبقات الأرض', cap: 'مقطع في الأرض: القشرة، الوشاح، اللب الخارجي السائل، واللب الداخلي الصلب (القشرة مكبّرة للتوضيح).', Art: LayersArt },
  { title: 'الصفائح التكتونية', cap: 'خريطة حدود الصفائح: الوردي حدود متباعدة، البنفسجي حدود متقاربة، والذهبي حدود انزلاقية. (بيانات: نموذج Bird 2003)', Art: PlatesMap, wide: true },
  { title: 'الموجات الزلزالية', cap: 'تسجيلات لزلزال واحد في ثلاث محطات: كلما بعدت المحطة تأخر وصول الموجات وزاد الفارق بين الموجات الأولية والثانوية.', Art: WavesArt },
  { title: 'أجهزة رصد الزلازل', cap: 'سيزموغراف تقليدي: الكتلة الثقيلة تبقى ثابتة، والقلم يرسم اهتزاز الأرض على أسطوانة دوّارة.', Art: SeisArt },
]

export default function Gallery() {
  const [open, setOpen] = useState(null)
  const close = () => setOpen(null)
  const step = (d) => setOpen((o) => (o + d + ITEMS.length) % ITEMS.length)
  useEffect(() => {
    if (open === null) return
    const onKey = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') step(1); if (e.key === 'ArrowRight') step(-1) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  const cur = open !== null ? ITEMS[open] : null
  return (
    <section id="gallery" className={`band ${s.section}`}>
      <div className="container">
        <SectionHeader kicker="معرض الرسوم العلمية" title="لوحات من عالم الأرض" lead="رسوم علمية توضيحية أُعدّت خصيصاً لهذا الموقع. اضغطي على أي لوحة لتكبيرها." />
        <div className={s.grid}>
          {ITEMS.map((it, i) => (
            <motion.button key={it.title} className={`${s.item} ${it.wide ? s.wide : ''}`} onClick={() => setOpen(i)} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .8, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }} aria-label={`تكبير: ${it.title}`}>
              <motion.div layoutId={`art-${i}`} className={s.art}><it.Art /></motion.div>
              <span className={s.label}><b>{it.title}</b><Maximize2 size={16} /></span>
            </motion.button>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {cur && (
          <motion.div className={s.lb} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} role="dialog" aria-modal="true" aria-label={cur.title}>
            <div className={s.lbInner} onClick={(e) => e.stopPropagation()}>
              <motion.div layoutId={`art-${open}`} className={s.lbArt}><cur.Art /></motion.div>
              <div className={s.lbCap}>
                <div><h3>{cur.title}</h3><p>{cur.cap}</p></div>
                <div className={s.lbNav}>
                  <button onClick={() => step(-1)} aria-label="السابقة"><ChevronRight /></button>
                  <button onClick={() => step(1)} aria-label="التالية"><ChevronLeft /></button>
                </div>
              </div>
            </div>
            <button className={s.lbClose} onClick={close} aria-label="إغلاق"><X /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
