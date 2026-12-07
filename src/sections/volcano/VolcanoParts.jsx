import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { VOLCANO_PARTS } from '../../data/content'
import s from './Volcano.module.css'

// hotspot positions in the 800×580 drawing
const SPOTS = { chamber: [400, 492], conduit: [400, 330], crater: [400, 172], cone: [575, 300], lava: [262, 300], ash: [455, 70] }

export default function VolcanoParts() {
  const [open, setOpen] = useState(null)
  const part = VOLCANO_PARTS.find((p) => p.key === open)
  const hl = (k) => (open === k ? s.hl : open ? s.dim : '')
  return (
    <div className={s.partsWrap}>
      <div className={s.partsFig}>
        <div className={s.partsArt}>
        <svg viewBox="0 0 800 580" className={s.partsSvg} role="img" aria-label="رسم توضيحي لمقطع في بركان يبين أجزاءه">
          <defs>
            <linearGradient id="vp-cone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a5739f" /><stop offset="1" stopColor="#e7bfd2" />
            </linearGradient>
            <radialGradient id="vp-magma" cx="50%" cy="45%" r="60%">
              <stop offset="0" stopColor="#ffe08a" /><stop offset=".45" stopColor="#ff8a6a" /><stop offset="1" stopColor="#e04f72" />
            </radialGradient>
            <linearGradient id="vp-lava" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffd27a" /><stop offset="1" stopColor="#f2546f" />
            </linearGradient>
            <linearGradient id="vp-ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6d6e2" /><stop offset="1" stopColor="#dcbad8" />
            </linearGradient>
            <filter id="vp-glow"><feGaussianBlur stdDeviation="6" /></filter>
          </defs>

          {/* underground strata */}
          <rect x="0" y="370" width="800" height="210" fill="url(#vp-ground)" />
          {[400, 432, 466, 520, 556].map((y, i) => (
            <path key={y} d={`M0 ${y} C 200 ${y - 8 + i * 3}, 600 ${y + 10 - i * 2}, 800 ${y - 4}`} stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" fill="none" />
          ))}

          {/* ash cloud */}
          <g className={`${s.cloud} ${hl('ash')}`}>
            {[[400, 92, 40], [445, 70, 46], [500, 84, 34], [360, 70, 30], [470, 40, 30], [415, 38, 28], [535, 58, 26]].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#d8cbd6' : '#e8dde5'} className={s.puff} style={{ animationDelay: `${i * -0.7}s` }} />
            ))}
            {[[430, 120], [380, 108], [470, 104], [500, 126]].map(([x, y], i) => <circle key={'b' + i} cx={x} cy={y} r="4" fill="#8e6a86" />)}
          </g>

          {/* cone */}
          <path className={hl('cone')} d="M80 370 C 210 330, 300 250, 362 162 L 385 168 Q 400 182 415 168 L 438 162 C 500 250, 590 330, 720 370 Z" fill="url(#vp-cone)" />
          {[210, 250, 290, 330].map((y, i) => (
            <path key={y} className={hl('cone')} d={`M${300 - i * 46} ${y} Q 400 ${y + 16} ${500 + i * 46} ${y}`} stroke="#fff" strokeOpacity=".28" strokeWidth="1.4" fill="none" />
          ))}

          {/* magma chamber + conduit */}
          <g className={hl('chamber')}>
            <ellipse cx="400" cy="492" rx="140" ry="52" fill="#ff8a6a" filter="url(#vp-glow)" opacity=".6" className={s.pulse} />
            <ellipse cx="400" cy="492" rx="128" ry="46" fill="url(#vp-magma)" />
          </g>
          <g className={hl('conduit')}>
            <path d="M388 448 L392 176 L408 176 L412 448 Z" fill="url(#vp-lava)" />
            <path d="M404 280 Q 450 262 498 212" stroke="url(#vp-lava)" strokeWidth="9" fill="none" strokeLinecap="round" />
          </g>

          {/* crater */}
          <g className={hl('crater')}>
            <ellipse cx="400" cy="167" rx="30" ry="7" fill="#ffb27a" />
            <ellipse cx="400" cy="167" rx="40" ry="12" fill="#ff9a7a" filter="url(#vp-glow)" opacity=".7" className={s.pulse} />
          </g>

          {/* lava flows */}
          <g className={hl('lava')}>
            <path d="M372 172 C 340 220, 300 250, 268 300 C 250 330, 232 350, 214 362" stroke="url(#vp-lava)" strokeWidth="12" fill="none" strokeLinecap="round" />
            <path d="M372 172 C 340 220, 300 250, 268 300 C 250 330, 232 350, 214 362" stroke="#ffe7a0" strokeWidth="3" fill="none" strokeLinecap="round" className={s.flow} />
            <path d="M430 172 C 452 214, 470 230, 498 262 C 520 290, 532 318, 548 350" stroke="url(#vp-lava)" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M430 172 C 452 214, 470 230, 498 262 C 520 290, 532 318, 548 350" stroke="#ffe7a0" strokeWidth="2.5" fill="none" strokeLinecap="round" className={s.flow} />
          </g>

          {/* labels drawn on the figure */}
          <g className={s.figLabels}>
            <text x="190" y="440">باطن الأرض</text>
          </g>
        </svg>

        {VOLCANO_PARTS.map((p) => {
          const [x, y] = SPOTS[p.key]
          return (
            <button key={p.key} className={`${s.spot} ${open === p.key ? s.spotOn : ''}`} style={{ left: `${(x / 800) * 100}%`, top: `${(y / 580) * 100}%` }} onClick={() => setOpen(open === p.key ? null : p.key)} aria-label={p.name} aria-expanded={open === p.key}>
              <span className={s.spotRing} /><span className={s.spotDot} />
              <span className={s.spotName}>{p.name}</span>
            </button>
          )
        })}
        </div>

        <AnimatePresence>
          {part && (
            <motion.div key={part.key} className={s.pop} style={{ '--x': `${(SPOTS[part.key][0] / 800) * 100}%`, '--y': `${(SPOTS[part.key][1] / 580) * 100}%` }} data-side={SPOTS[part.key][1] > 380 ? 'up' : 'down'} initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .96 }} transition={{ duration: .3 }} role="dialog" aria-label={part.name}>
              <button className={s.popClose} onClick={() => setOpen(null)} aria-label="إغلاق"><X size={16} /></button>
              <h4>{part.name}</h4>
              <p>{part.text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className={s.partChips}>
        {VOLCANO_PARTS.map((p) => (
          <button key={p.key} className="chip" aria-pressed={open === p.key} onClick={() => setOpen(open === p.key ? null : p.key)}>{p.name}</button>
        ))}
      </div>
    </div>
  )
}
