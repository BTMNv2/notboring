import { useMemo, useEffect, useRef, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Forma } from './Forma'
import { utworzPotok } from './potok'
import { HdrOtoczenie } from './HdrOtoczenie'
import { PoleLineii } from './PoleLineii'

/**
 * Scena w duchu igloo.inc: JEDEN obiekt w ciemnej przestrzeni.
 *
 * Nie ma tu sceny, miasta, drogi, trawy ani billboardów. Jest forma,
 * która powoli się obraca, i światło studyjne. Prostota robi całą robotę.
 *
 * Obiekt pozycjonujemy na prawo od centrum — po lewej siedzi typografia.
 * Skala mała (1 jednostka) i kamera daleko, więc forma zostaje tłem,
 * a nie tapetą.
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
      klucz.current.position.x = Math.sin(t * 0.12) * 5
      klucz.current.position.z = Math.cos(t * 0.12) * 5
    }
    if (accent.current) {
      // Ciepły akcent pulsuje bardzo delikatnie — to on daje "życie" szkle
      accent.current.intensity = 11 + Math.sin(t * 0.5) * 3
    }
  })

  return (
    <>
      <ambientLight intensity={0.18} />
      <directionalLight
        ref={klucz}
        position={[4, 4, 4]}
        intensity={2.4}
        color="#fff4e8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Chłodna krawędź z tyłu — buduje kontur obiektu */}
      <directionalLight position={[-5, -1, -4]} intensity={1.1} color="#8fa8ff" />
      {/* Ciepły akcent — kolor z palety strony */}
      <pointLight ref={accent} position={[2.6, 1.2, 2.0]} intensity={18} distance={9} color="#ff8a3d" />
    </>
  )
}

function Kamera({ kursor }: { kursor: React.MutableRefObject<THREE.Vector2> }) {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(0, 0.2, 7)
    camera.lookAt(0, 0, 0)
  }, [camera])
  useFrame((_state, delta) => {
    // Kursor przesuwa widok o niecały metr — "obejrzyj to ze strony"
    camera.position.x = THREE.MathUtils.damp(camera.position.x, kursor.current.x * 0.5, 2.5, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.2 + kursor.current.y * 0.35, 2.5, delta)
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
        camera={{ position: [0, 0.2, 7], fov: 34, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        style={{ background: 'transparent' }}
        shadows
      >
        <Suspense fallback={null}>
          <HdrOtoczenie intensywnosc={1.15} />
        </Suspense>
        <Potok />
        <Kamera kursor={kursor} />
        <Swiatlo />
        {/* Obiekt na prawo od środka — po lewej typografia */}
        <group position={[2.15, -0.25, 0]}>
          <Forma spokoj={spokoj} kursor={kursor} />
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
