import React, { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import Nav from './components/Nav'
import Loader from './components/Loader'
import Stage from './experience/Stage'
import Story, { QuakeStory, PlatesStory } from './experience/Story'
import { VolcanoMore, Measure, Safety, Facts, Quiz, Gallery, Footer } from './sections/Museum'
import { useScrollDirector } from './experience/useScrollDirector'
import { useSmoothScroll } from './hooks/useSmoothScroll'

export default function App() {
  useSmoothScroll()
  const { scene } = useScrollDirector()
  return (
    <MotionConfig reducedMotion="user">
      <Loader />
      <Stage scene={scene} />
      <Nav />
      <main>
        <Story />
        <VolcanoMore />
        <QuakeStory />
        <Measure />
        <PlatesStory />
        <Safety />
        <Facts />
        <Quiz />
        <Gallery />
      </main>
      <Footer />
    </MotionConfig>
  )
}
