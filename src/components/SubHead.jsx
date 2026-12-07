import React from 'react'
import Reveal from './Reveal'
import s from './SubHead.module.css'

export default function SubHead({ n, title, text }) {
  return (
    <Reveal className={s.wrap}>
      {n && <span className={s.n}>{n}</span>}
      <div>
        <h3 className={s.title}>{title}</h3>
        {text && <p className={s.text}>{text}</p>}
      </div>
    </Reveal>
  )
}
