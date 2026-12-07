import { useEffect, useState } from 'react'
import { S, clamp } from './store'

// Watches every [data-scene] section and decides which 3D scene is on stage.
export function useScrollDirector() {
  const [scene, setScene] = useState('space')
  const [chapter, setChapter] = useState('home')
  useEffect(() => {
    S.mobile = window.matchMedia('(max-width: 760px)').matches
    let raf
    const tick = () => {
      const vh = window.innerHeight
      const secs = document.querySelectorAll('[data-scene]')
      let active = null, fade = 0, prev = null
      for (const el of secs) {
        const r = el.getBoundingClientRect()
        const sc = el.dataset.scene
        if (prev && prev !== sc) {
          const d = Math.abs(r.top - vh * 0.5) / (vh * 0.42)
          fade = Math.max(fade, 1 - clamp(d))
        }
        prev = sc
        if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) active = { el, r }
      }
      if (active) {
        const { el, r } = active
        S.p = clamp(-r.top / Math.max(1, r.height - vh))
        if (S.scene !== el.dataset.scene) { S.scene = el.dataset.scene; setScene(S.scene) }
        if (S.chapter !== el.dataset.chapter) { S.chapter = el.dataset.chapter; setChapter(S.chapter) }
      } else if (S.scene !== 'none') {
        // an ordinary (opaque) section is on screen: pause the 3D stage
        S.scene = 'none'; S.chapter = 'none'; setScene('none'); setChapter('none')
      }
      S.fade = fade
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return { scene, chapter }
}
