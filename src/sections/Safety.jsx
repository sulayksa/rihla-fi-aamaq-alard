import React from 'react'
import { Table, AppWindow, ShieldHalf, ArrowUpDown, Megaphone, MapPinOff, Route, Wind, Waves, BellRing, Phone, Circle } from 'lucide-react'

const Icons = { Table, AppWindow, ShieldHalf, ArrowUpDown, Megaphone, MapPinOff, Route, Wind, Waves, BellRing, Phone, Circle }
import SectionHeader from '../components/SectionHeader'
import Reveal from '../components/Reveal'
import { SAFETY } from '../data/content'
import s from './Safety.module.css'

function Column({ title, sub, items, tone, art }) {
  return (
    <div className={`${s.col} ${s[tone]}`}>
      <Reveal className={s.colHead}>
        <div className={s.art}>{art}</div>
        <div>
          <h3>{title}</h3>
          <p>{sub}</p>
        </div>
      </Reveal>
      <ol className={s.list}>
        {items.map((it, i) => {
          const I = Icons[it.icon] || Icons.Circle
          return (
            <Reveal as="li" key={it.title} delay={i * 0.06} className={s.item}>
              <span className={s.icon}><I size={22} strokeWidth={1.8} /></span>
              <div><strong>{it.title}</strong><p>{it.text}</p></div>
            </Reveal>
          )
        })}
      </ol>
    </div>
  )
}

const QuakeArt = (
  <svg viewBox="0 0 120 90" aria-hidden="true">
    <path d="M10 82 H110" stroke="#e9b2c8" strokeWidth="3" strokeLinecap="round" />
    <rect x="22" y="38" width="76" height="9" rx="3" fill="#d8608f" />
    <rect x="28" y="47" width="6" height="35" rx="2" fill="#d8608f" />
    <rect x="86" y="47" width="6" height="35" rx="2" fill="#d8608f" />
    <path d="M48 80 q0 -18 14 -18 q14 0 14 18 z" fill="#9a83d9" />
    <circle cx="62" cy="58" r="7" fill="#f6c3d6" />
    <path d="M14 20 l6 6 -6 6 6 6" stroke="#b9446f" strokeWidth="2.5" fill="none" strokeLinecap="round" className={s.shake} />
    <path d="M106 20 l-6 6 6 6 -6 6" stroke="#b9446f" strokeWidth="2.5" fill="none" strokeLinecap="round" className={s.shake} />
  </svg>
)
const VolcanoArt = (
  <svg viewBox="0 0 120 90" aria-hidden="true">
    <path d="M8 82 L44 34 H58 L94 82 Z" fill="#c992b3" />
    <path d="M44 34 Q51 40 58 34" fill="#ff8a6a" />
    <circle cx="50" cy="20" r="9" fill="#e6dce4" /><circle cx="60" cy="13" r="8" fill="#ece2ea" /><circle cx="42" cy="12" r="6" fill="#e6dce4" />
    <path d="M86 50 h22 M100 42 l8 8 -8 8" stroke="#9a83d9" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" className={s.go} />
  </svg>
)

export default function Safety() {
  return (
    <section id="safety" className={`band ${s.section}`}>
      <div className="container">
        <SectionHeader kicker="السلامة والوقاية" title="كيف نحمي أنفسنا؟" lead="لا نستطيع منع الزلازل والبراكين، لكننا نستطيع أن نستعد لها ونعرف التصرف الصحيح، فهذا ما ينقذ الأرواح." align="center" />
        <div className={s.grid}>
          <Column title="أثناء الزلازل" sub="انزلي، احتمي، وتمسّكي" items={SAFETY.quake} tone="rose" art={QuakeArt} />
          <Column title="أثناء النشاط البركاني" sub="ابتعدي، واتبعي التعليمات" items={SAFETY.volcano} tone="lilac" art={VolcanoArt} />
        </div>
        <Reveal className={s.emergency}>
          <Icons.Phone size={20} />
          <p>أرقام الطوارئ في المملكة العربية السعودية: <strong>الدفاع المدني 998</strong> — <strong>الطوارئ الموحد 911</strong></p>
        </Reveal>
      </div>
    </section>
  )
}
