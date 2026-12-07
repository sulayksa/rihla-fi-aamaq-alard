import React from 'react'
import { motion } from 'framer-motion'

// Fades and lifts content in when it scrolls into view.
export default function Reveal({ children, delay = 0, y = 28, as = 'div', className, style }) {
  const M = motion[as]
  return (
    <M
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  )
}
