import { useMemo, useEffect, useRef, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ObiektDruku } from './ObiektDruku'
import { utworzPotok } from './potok'
import { HdrOtoczenie } from './HdrOtoczenie'
import { PoleLineii } from './PoleLineii'

/**
 * Scena z SZPULĄ DRUKARSKĄ — jeden obiekt, motyw druku.
 *
 * Szpula (wałek z farbą) powoli obraca się wokół osi poziomej.
 * Tło w kolorze papieru (#faf8f5), światło studyjne, HDR i postprocessing.
 *
 * Obiekt pozycjonujemy na prawo od centrum — po lewej siedzi typografia.
 */

function Potok() {
  const { gl, scene, camera, size } = useThree()
  const potok = useMemo(
    () => utworzPotok(gl, scene, camera, { bloom: 0.55, vignette: 0.5, grain: 0.05 }),
    [gl, scene, camera]
  )
  useEffect(() => {
    potok.zmienRozmiar(size.width, size.height)
  }, [potok, size.width, size.height])
  useFrame((state) => {
    potok.renderuj(state.clock.elapsedTime)
  }, 1)
  return null
}

function Swiatlo() {
  const klucz = useRef<THREE.DirectionalLight>(null)
  const accent = useRef<THREE.PointLight>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    // Główne światło krąży BARDZO wolno — odblaski zmieniają się co sekundy,
    // ale nie ma wrażenia ruchu mechanicznego.
    if (klucz.current) {
      klucz.current.position.x = Math.sin(t * 0.12) * 4
      klucz.current.position.z = Math.cos(t * 0.12) * 4
    }
    if (accent.current) {
      // Ciepły akcent pulsuje bardzo delikatnie — to on daje "życie" metalom
      accent.current.intensity = 11 + Math.sin(t * 0.5) * 3
    }
  })

  return (
    <>
      <ambientLight intensity={0.22} />
      {/* KEY LIGHT — główne źródło */}
      <directionalLight
        ref={klucz}
        position={[3.5, 3.5, 3]}
        intensity={2.8}
        color="#fff8f0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0002}
      />
      {/* FILL LIGHT — wypełnia cienie, żeby nie były czarne */}
      <directionalLight position={[-3, 1.5, 2]} intensity={1.0} color="#e8dcc8" />
      {/* RIM LIGHT — chłodna krawędź z tyłu buduje kontur */}
      <directionalLight position={[-4, -0.5, -3.5]} intensity={1.2} color="#8fa8ff" />
      {/* ACCENT — ciepły punktowy akcent z palety strony */}
      <pointLight ref={accent} position={[2.0, 1.5, 2.5]} intensity={18} distance={8} color="#ff8a3d" />
    </>
  )
}

function Kamera({ kursor }: { kursor: React.MutableRefObject<THREE.Vector2> }) {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(0, 0.15, 4.5)
    camera.lookAt(0, 0, 0)
  }, [camera])
  useFrame((_state, delta) => {
    // Kursor przesuwa widok subtelnie — "obejrzyj to z innej strony"
    camera.position.x = THREE.MathUtils.damp(camera.position.x, kursor.current.x * 0.4, 2.5, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.15 + kursor.current.y * 0.3, 2.5, delta)
    camera.lookAt(0, 0, 0)
  })
  return null
}

export function Scene({ postep }: { postep: number }) {
  const kursor = useRef(new THREE.Vector2(0, 0))

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      kursor.current.x = (e.clientX / window.innerWidth) * 2 - 1
      kursor.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Im dalej w stronę, tym forma bardziej się uspokaja (mniej zmarszczek).
  const spokoj = Math.min(1, Math.max(0, postep * 1.2))

  return (
    <>
      {/* POLE LINII — chaos koloru na górze, cisza na dole.
          To ono opowiada historię: góra strony to tłum krzyczących,
          kolorowych reklam (celowo spoza palety), dół to spokój. */}
      <div
        aria-hidden
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          opacity: 0.92,
        }}
      >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.15, 4.5], fov: 38, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        style={{ background: '#faf8f5' }}
        shadows
      >
        <color attach="background" args={['#faf8f5']} />
        <Suspense fallback={null}>
          <HdrOtoczenie intensywnosc={1.15} />
        </Suspense>
        <Potok />
        <Kamera kursor={kursor} />
        <Swiatlo />
        {/* Szpula drukarska na prawo od środka — po lewej typografia */}
        <group position={[1.6, 0, 0]}>
          <ObiektDruku spokoj={spokoj} />
        </group>
      </Canvas>
      </div>

      {/* POLE LINII na wierzchu sceny 3D — to ono ma być widoczne.
          Kula jest dyskretnym tłem (opacity 0.92), a chaos linii
          jest głównym motywem: góra = tłum, dół = cisza.
          main ma zIndex 10, więc tekst pozostaje na wierzchu. */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
        <PoleLineii postep={spokoj} />
      </div>
    </>
  )
}
