import React from 'react'
import { motion } from 'framer-motion'
import s from './Quake.module.css'

const loop = (vals) => ({ animate: vals, transition: { duration: 4, times: [0, 0.35, 0.75, 1], repeat: Infinity, ease: 'easeInOut' } })
const STRIPES = ['#f7cfe0', '#efb6cc', '#e3a2bd', '#d6b2d4', '#c9a3c8', '#bba8ee']

function Stripes({ clip }) {
  return (
    <g clipPath={`url(#${clip})`}>
      {STRIPES.map((c, i) => <rect key={i} x="0" y={90 + i * 40} width="600" height="40" fill={c} />)}
    </g>
  )
}

function Arrow({ x, y, dir, color = '#37313b' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
      <path d="M0 0 H 38 M 26 -9 L 38 0 L 26 9" stroke={color} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  )
}

function DipSlip({ kind }) {
  const d = kind === 'normal' ? 1 : -1
  const dx = -9.5 * d, dy = 28.5 * d
  return (
    <svg viewBox="0 0 600 380" className={s.faultSvg} role="img" aria-label={kind === 'normal' ? 'حركة الصخور في الصدع العادي' : 'حركة الصخور في الصدع العكسي'}>
      <defs>
        <clipPath id={`fl-${kind}`}><path d="M40 90 L 330 90 L 250 330 L 40 330 Z" /></clipPath>
        <clipPath id={`fr-${kind}`}><path d="M330 90 L 560 90 L 560 330 L 250 330 Z" /></clipPath>
      </defs>
      <g>
        <Stripes clip={`fr-${kind}`} />
        <path d="M330 90 L 560 90 L 560 330 L 250 330 Z" fill="none" stroke="#fff" strokeWidth="2" />
      </g>
      <motion.g {...loop({ x: [0, dx, dx, 0], y: [0, dy, dy, 0] })}>
        <Stripes clip={`fl-${kind}`} />
        <path d="M40 90 L 330 90 L 250 330 L 40 330 Z" fill="none" stroke="#fff" strokeWidth="2" />
        <text x="70" y="128" className={s.svgSmall}>الجانب العلوي</text>
      </motion.g>
      <path d="M335 75 L 245 345" stroke="#b9446f" strokeWidth="3" strokeDasharray="7 6" />
      <text x="380" y="128" className={s.svgSmall}>الجانب السفلي</text>
      {kind === 'normal'
        ? (<><Arrow x={48} y={360} dir={-1} color="#d8608f" /><Arrow x={552} y={360} dir={1} color="#d8608f" /></>)
        : (<><Arrow x={8} y={360} dir={1} color="#9a83d9" /><Arrow x={592} y={360} dir={-1} color="#9a83d9" /></>)}
      <text x="300" y="365" textAnchor="middle" className={s.svgSmall}>{kind === 'normal' ? 'قوى شدّ' : 'قوى ضغط'}</text>
    </svg>
  )
}

function StrikeSlip() {
  return (
    <svg viewBox="0 0 600 380" className={s.faultSvg} role="img" aria-label="حركة الصخور في الصدع الانزلاقي، منظر من أعلى">
      <text x="300" y="40" textAnchor="middle" className={s.svgSmall}>منظر من أعلى</text>
      <motion.g {...loop({ x: [0, 34, 34, 0] })}>
        <rect x="20" y="60" width="560" height="140" rx="14" fill="#f6d2e0" />
        <rect x="285" y="60" width="30" height="140" fill="#fff" opacity=".9" />
        <path d="M300 60 V 200" stroke="#c9a3c8" strokeWidth="3" strokeDasharray="12 10" />
        {[80, 160, 470, 520].map((x) => <circle key={x} cx={x} cy={110 + (x % 3) * 20} r="16" fill="#e9b2c8" />)}
      </motion.g>
      <motion.g {...loop({ x: [0, -34, -34, 0] })}>
        <rect x="20" y="206" width="560" height="140" rx="14" fill="#e3dbf8" />
        <rect x="285" y="206" width="30" height="140" fill="#fff" opacity=".9" />
        <path d="M300 206 V 346" stroke="#c9a3c8" strokeWidth="3" strokeDasharray="12 10" />
        {[110, 200, 430, 540].map((x) => <circle key={x} cx={x} cy={250 + (x % 3) * 20} r="16" fill="#cbbcf1" />)}
      </motion.g>
      <line x1="10" y1="203" x2="590" y2="203" stroke="#b9446f" strokeWidth="3" strokeDasharray="7 6" />
      <text x="440" y="226" className={s.svgSmall} style={{ fill: '#b9446f' }}>خط الصدع</text>
      <text x="300" y="372" textAnchor="middle" className={s.svgSmall}>الطريق ينقطع ويُزاح بحركة الكتلتين</text>
    </svg>
  )
}

export default function FaultAnim({ kind }) {
  return kind === 'strike' ? <StrikeSlip /> : <DipSlip key={kind} kind={kind} />
}
