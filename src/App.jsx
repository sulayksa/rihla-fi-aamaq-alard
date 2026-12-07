import React from 'react'
import { MotionConfig } from 'framer-motion'
import Nav from './components/Nav'
import Hero from './sections/Hero'
import Earth from './sections/Earth'
import Volcanoes from './sections/Volcanoes'
import Earthquakes from './sections/Earthquakes'
import Plates from './sections/Plates'
import Safety from './sections/Safety'
import Facts from './sections/Facts'
import Quiz from './sections/Quiz'
import Gallery from './sections/Gallery'
import Footer, { References } from './sections/Footer'
import { useSmoothScroll } from './hooks/useSmoothScroll'

export default function App() {
  useSmoothScroll()
  return (
    <MotionConfig reducedMotion="user">
      <Nav />
      <main>
        <Hero />
        <Earth />
        <Volcanoes />
        <Earthquakes />
        <Plates />
        <Safety />
        <Facts />
        <Quiz />
        <Gallery />
        <References />
      </main>
      <Footer />
    </MotionConfig>
  )
}
