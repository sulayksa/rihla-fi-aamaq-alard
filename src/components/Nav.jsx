import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import { Menu, X, Mountain } from 'lucide-react'
import { NAV } from '../data/content'
import { scrollToId } from '../hooks/useSmoothScroll'
import s from './Nav.module.css'

export default function Nav() {
  const [active, setActive] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const pick = () => {
      let cur = NAV[0].id
      for (const { id } of NAV) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= innerHeight * 0.45) cur = id }
      setActive((a) => (a === cur ? a : cur))
    }
    pick()
    window.addEventListener('scroll', pick, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('scroll', pick) }
  }, [])

  const go = (id) => { setOpen(false); scrollToId(id) }

  return (
    <>
      <nav className={`${s.nav} ${scrolled ? s.scrolled : ''}`} aria-label="التنقل الرئيسي">
        <div className={s.inner}>
          <button className={s.brand} onClick={() => go('home')}>
            <span className={s.logo}><Mountain strokeWidth={1.8} /></span>
            <span>رحلة في أعماق الأرض</span>
          </button>
          <ul className={s.links}>
            {NAV.map((n) => (
              <li key={n.id}>
                <button className={`${s.link} ${active === n.id ? s.on : ''}`} onClick={() => go(n.id)} aria-current={active === n.id ? 'true' : undefined}>
                  {active === n.id && <motion.span layoutId="navpill" className={s.pill} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span className={s.label}>{n.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <button className={s.menuBtn} onClick={() => setOpen(true)} aria-label="فتح القائمة"><Menu /></button>
        </div>
        <motion.div className={s.progress} style={{ scaleX: progress }} />
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div className={s.sheetWrap} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div className={s.sheet} initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: .4, ease: [0.22, 1, 0.36, 1] }} onClick={(e) => e.stopPropagation()}>
              <div className={s.sheetHead}>
                <span className={s.brandTxt}>رحلة في أعماق الأرض</span>
                <button className={s.menuBtn} style={{ display: 'grid' }} onClick={() => setOpen(false)} aria-label="إغلاق القائمة"><X /></button>
              </div>
              {NAV.map((n, i) => (
                <motion.button key={n.id} className={`${s.sheetLink} ${active === n.id ? s.on : ''}`} onClick={() => go(n.id)} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  {n.label}
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
