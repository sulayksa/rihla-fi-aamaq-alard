import React, { useEffect, useState } from 'react'
import { onProgress, startPreload } from '../experience/preload'

// First-screen loader: waits only for the Earth images, everything else streams afterwards.
export default function Loader() {
  const [p, setP] = useState({ done: 0, total: 4, ready: false })
  const [gone, setGone] = useState(false)
  useEffect(() => { startPreload(); return onProgress(setP) }, [])
  useEffect(() => { if (p.ready) { const t = setTimeout(() => setGone(true), 900); return () => clearTimeout(t) } }, [p.ready])
  if (gone) return null
  return (
    <div className={`loader ${p.ready ? 'out' : ''}`} role="status" aria-live="polite">
      <div className="loader-in">
        <span className="loader-title">رحلة في أعماق الأرض</span>
        <div className="loader-bar"><i style={{ width: `${Math.round((p.done / p.total) * 100)}%` }} /></div>
        <span className="loader-sub">عمل الطالبة رزان إلياس</span>
      </div>
    </div>
  )
}
