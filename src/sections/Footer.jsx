import React from 'react'
import { BookOpen, ExternalLink, Mountain, ArrowUp } from 'lucide-react'
import Reveal from '../components/Reveal'
import { REFERENCES, NAV } from '../data/content'
import { scrollToId } from '../hooks/useSmoothScroll'
import s from './Footer.module.css'

export function References() {
  return (
    <section id="references" className={s.refs}>
      <div className="container">
        <Reveal className={s.refHead}>
          <BookOpen size={22} />
          <div>
            <h2>المراجع العلمية</h2>
            <p>اعتمدت معلومات الموقع على مصادر علمية وتعليمية موثوقة، والأرقام فيه تقريبية كما تذكرها هذه المصادر.</p>
          </div>
        </Reveal>
        <ul className={s.refList}>
          {REFERENCES.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer">
                <span><b>{r.name}</b><small>{r.en}</small></span>
                <ExternalLink size={16} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Footer() {
  return (
    <footer className={s.footer}>
      <svg className={s.wave} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60 C 240 120, 480 0, 720 50 C 960 100, 1200 20, 1440 60 L1440 0 L0 0 Z" fill="#fff" />
      </svg>
      <div className={`container ${s.inner}`}>
        <div className={s.brand}>
          <span className={s.logo}><Mountain /></span>
          <h2>رحلة في أعماق الأرض</h2>
          <p className={s.sub}>مشروع تعليمي عن البراكين والزلازل</p>
        </div>
        <blockquote className={s.quote}>
          تحت كل خطوة نخطوها عالمٌ يتحرك وينبض بالحرارة؛ فالأرض ليست صخراً صامتاً، بل كوكبٌ حيّ يبني جباله ويجدد قشرته منذ ملايين السنين. وكلما عرفنا أسراره أكثر، ازددنا دهشةً بعظمة خلقه.
        </blockquote>
        <div className={s.credit}>
          <span className={s.by}>عمل الطالبة رزان إلياس</span>
          <span className={s.grade}>الصف الثاني المتوسط</span>
        </div>
        <nav className={s.links} aria-label="روابط التذييل">
          {NAV.map((n) => <button key={n.id} onClick={() => scrollToId(n.id)}>{n.label}</button>)}
        </nav>
        <button className={s.top} onClick={() => scrollToId('home')} aria-label="العودة إلى الأعلى"><ArrowUp size={18} /> إلى الأعلى</button>
      </div>
    </footer>
  )
}
