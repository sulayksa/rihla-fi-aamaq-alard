import React from 'react'
import Reveal from './Reveal'
import s from './SectionHeader.module.css'

export default function SectionHeader({ kicker, title, lead, align = 'start', children }) {
  return (
    <header className={`${s.head} ${align === 'center' ? s.center : ''}`}>
      <Reveal><span className="kicker">{kicker}</span></Reveal>
      <Reveal delay={0.06}><h2 className={s.title}>{title}</h2></Reveal>
      {lead && <Reveal delay={0.12}><p className="lead">{lead}</p></Reveal>}
      {children}
    </header>
  )
}
