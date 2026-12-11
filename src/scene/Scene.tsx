import { useMemo, useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Billboard } from './Billboard'
import { bannerDla } from './bannery'
import { Niebo } from './Niebo'
import { Grunt } from './Grunt'
import { utworzPotok } from './potok'

/**
 * Scena: miasto identycznych reklam przy drodze.
 *
 * Architektura (według awwwards-3d):
 *  - potok renderowania z ACESFilmic + HDRI + bloom + winieta + ziarno
 *  - Wszystkie ruchy przez lerp (damp), delta-based, nie frame-based
 *  - Kamera sterowana scrollem (akt I/II/III)
 */

function pseudoLosowe(ziarno: number) {
  let stan = ziarno
  return () => {
    stan = (stan * 16807) % 2147483647
    return stan / 2147483647
  }
}

/**
 * Podłącza potok renderowania do sceny R3F.
 *
 * UWAGA: NIE nadpisujemy gl.render — EffectComposer woła renderer.render()
 * wewnątrz siebie, więc podmiana powoduje nieskończoną rekurencję
 * ("Maximum call stack size exceeded"). Poprawne rozwiązanie w R3F:
 * useFrame z PRIORYTETEM > 0 przejmuje sterowanie renderowaniem, a my
 * w nim wołamy composer.render().
 */
function Potok() {
  const { gl, scene, camera, size } = useThree()
  const potok = useMemo(() => utworzPotok(gl, scene, camera), [gl, scene, camera])

  useEffect(() => {
    potok.zmienRozmiar(size.width, size.height)
  }, [potok, size.width, size.height])

  // Priorytet 1 (dodatni) wyłącza domyślny render R3F na rzecz naszego.
  useFrame((state) => {
    potok.renderuj(state.clock.elapsedTime)
  }, 1)

  return null
}

function Miasto({ postep }: { postep: number }) {
  const { camera } = useThree()
  const kursor = useRef(new THREE.Vector2(0, 0))
  const mgla = useRef<THREE.FogExp2>(null)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      kursor.current.x = (e.clientX / window.innerWidth) * 2 - 1
      kursor.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Korytarz billboardów (archetyp: Flyover — kamera jedzie przez krajobraz).
  const billboardy = useMemo(() => {
    const los = pseudoLosowe(42)
    const lista: Array<{
      pozycja: [number, number, number]
      obrot: number
      banner: ReturnType<typeof bannerDla>
      skala: number
      fazaAnimacji: number
    }> = []

    for (let i = 0; i < 17; i++) {
      const z = 2 - i * 2.6
      lista.push({
        pozycja: [-4.6 - los() * 0.9, -0.3 + (los() - 0.5) * 1.4, z + (los() - 0.5) * 0.8],
        obrot: 0.62 + los() * 0.18,
        banner: bannerDla(i * 2),
        skala: 0.8 + los() * 0.45,
        fazaAnimacji: i * 1.7,
      })
      lista.push({
        pozycja: [4.6 + los() * 0.9, -0.3 + (los() - 0.5) * 1.4, z + (los() - 0.5) * 0.8],
        obrot: -0.62 - los() * 0.18,
        banner: bannerDla(i * 2 + 9),
        skala: 0.8 + los() * 0.45,
        fazaAnimacji: i * 1.7 + 2.3,
      })
    }

    for (let i = 0; i < 5; i++) {
      const z = -1.5 - i * 7
      lista.push({
        pozycja: [(los() - 0.5) * 2.4, -0.4 + los() * 0.8, z],
        obrot: (los() - 0.5) * 0.7,
        banner: bannerDla(i * 3 + 5),
        skala: 0.85 + los() * 0.4,
        fazaAnimacji: i * 2.9,
      })
    }

    return lista
  }, [])

  useFrame((_state, delta) => {
    const p = Math.max(0, Math.min(1, postep))

    let x = 0
    let y = 0.55
    let z = 9.5
    let celX = 0
    let celY = 0.2
    let celZ = -30

    if (p < 0.62) {
      const t = p / 0.62
      z = 9.5 - t * 23.5
      celZ = -30
      celY = 0.2
    } else if (p < 0.88) {
      const t = (p - 0.62) / 0.26
      z = -14 + t * 1.2
      celZ = -19
      celY = 1.1
      celX = 0.6
    } else {
      const t = (p - 0.88) / 0.12
      z = -12.8 - t * 3.5
      y = 0.55 + t * 6.5
      celY = 1.6 - t * 9
      celZ = -120
      celX = 0.6
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, x, 2.6, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, y, 2.6, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 2.6, delta)

    const celWzorca = new THREE.Vector3(
      celX + kursor.current.x * 0.35,
      celY + kursor.current.y * 0.22,
      celZ
    )
    camera.lookAt(celWzorca)

    if (mgla.current) {
      mgla.current.density = THREE.MathUtils.damp(mgla.current.density, 0.008, 2, delta)
    }
  })

  const postepRef = useRef(postep)
  postepRef.current = postep

  const wygasanie = useMemo(() => {
    return (pozycja: [number, number, number]) => {
      const p = Math.max(0, Math.min(1, postepRef.current))
      const faza = Math.max(0, Math.min(1, (p - 0.42) / 0.38))
      const glebokosc = Math.max(0, Math.min(1, (-pozycja[2] - 2) / 38))
      const prog = faza * 1.9 - glebokosc * 0.7
      return Math.max(0, Math.min(1, prog))
    }
  }, [])

  return (
    <>
      <Niebo />
      <fogExp2 ref={mgla} attach="fog" args={['#c9b8b0', 0.014]} />

      <ambientLight intensity={0.6} color="#d8cfc8" />
      <directionalLight
        position={[14, 5, -8]}
        intensity={2.4}
        color="#ffd2a0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      <directionalLight position={[-6, 10, 6]} intensity={0.55} color="#a8c8ff" />

      <Grunt dlugosc={120} />

      {billboardy.map((b, i) => (
        <Billboard key={i} {...b} kursor={kursor} wygasanie={wygasanie} />
      ))}

      <group position={[0.6, 1.15, -19]}>
        <pointLight position={[0, 0, -0.5]} intensity={2.6} distance={9} color="#ffc48a" />
        <mesh position={[0, 0, -0.25]} visible={window.innerWidth > 640}>
          <planeGeometry args={[2.6, 1.7]} />
          <meshBasicMaterial color="#ffb070" transparent opacity={0.07} />
        </mesh>
      </group>

    </>
  )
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
        maskImage: 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)',
      }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.55, 9.5], fov: 66, near: 0.1, far: 140 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <Potok />
        <Miasto postep={postep} />
      </Canvas>
    </div>
  )
}
