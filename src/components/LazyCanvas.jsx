import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { useInView } from '../hooks/useInView'

// A WebGL canvas that only exists while it is near the viewport.
export default function LazyCanvas({ children, className, style, camera, label, ...rest }) {
  const [ref, inView] = useInView({ rootMargin: '300px' })
  return (
    <div ref={ref} className={`lazy-canvas ${className || ''}`} style={style} role="img" aria-label={label}>
      {inView ? (
        <Canvas
          dpr={[1, 1.75]}
          camera={camera}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          style={{ position: 'absolute', inset: 0 }}
          {...rest}
        >
          <Suspense fallback={null}>{children}</Suspense>
        </Canvas>
      ) : (
        <div className="loader-3d" />
      )}
    </div>
  )
}
