import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { WaterSurface } from './WaterSurface'

/**
 * Scena 3D — tafla wody z atramentem (paleta A).
 *
 * Scena jest PRZYPIĘTA DO HERO (position: absolute w jego obrębie), nie do
 * viewportu. Powód: przy position: fixed leżała pod tekstem na całej stronie
 * i plamy światła psuły kontrast akapitów. Tu wyjeżdża z hero razem z nim.
 */
export function Scene({ inkLevel }: { inkLevel: number }) {
  return (
    <div
      aria-hidden
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        // Delikatne wygaszenie do dolnej krawędzi hero, żeby nie ciąć ostro.
        maskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)',
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 3.2, 2.6], fov: 55, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[2, 5, 1]} intensity={0.7} color="#ffb067" />
          <WaterSurface inkLevel={inkLevel} />
        </Suspense>
      </Canvas>
    </div>
  )
}
