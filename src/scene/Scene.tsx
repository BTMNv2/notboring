import { useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Fala } from './Fala'
import { utworzPotok } from './potok'

/**
 * Scena: fala.
 *
 * Zmiana koncepcji z "miasta billboardów" na materię. Powód jest prosty:
 * realistyczną scenę można zrobić dobrze tylko fotorealistycznie (tekstury,
 * modele, cienie). Natomiast płyn, mgłę i światło można zrobić premium
 * czystym shaderem — i to jest kierunek, który wybierają strony nagrodowe.
 *
 * Nie ma tu żadnego modelu ani tekstury: cała forma i odbicia liczą się
 * z równania SDF w shaderze raymarchingowym (src/scene/falaShader.ts).
 */

/** Podłącza potok renderowania (ACES + bloom + winieta + ziarno). */
function Potok() {
  const { gl, scene, camera, size } = useThree()
  const potok = useMemo(() => utworzPotok(gl, scene, camera, { bloom: 0.5, vignette: 0.34, grain: 0.05 }), [gl, scene, camera])

  useEffect(() => {
    potok.zmienRozmiar(size.width, size.height)
  }, [potok, size.width, size.height])

  useFrame((state) => {
    potok.renderuj(state.clock.elapsedTime)
  }, 1)

  return null
}

/** Kamera nieruchoma — cała perspektywa żyje w shaderze. */
function Kamera() {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(0, 0, 1)
    camera.lookAt(0, 0, 0)
  }, [camera])
  return null
}

export function Scene({ postep }: { postep: number }) {
  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
        // Fala ustępuje na dole, żeby tekst czytelniczy nie walczył z nią.
        maskImage: 'linear-gradient(to bottom, #000 0%, #000 82%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 82%, transparent 100%)',
      }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 1], fov: 50, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <Potok />
        <Kamera />
        <Fala postep={postep} />
      </Canvas>
    </div>
  )
}
