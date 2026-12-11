import { useMemo, useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { vertexFali, fragmentFali } from './falaShader'

/**
 * Tafla fali — pełnoekranowy shader raymarchingowy.
 *
 * Współrzędne i uniformy są w pikselach (nie R3F world units), bo shader
 * liczy wszystko sam. Kamera i scena 3D służą tylko jako "nosiciel".
 */
export function Fala({ postep }: { postep: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const kursor = useRef({ x: 0.5, y: 0.5, z: 0 })
  const { size } = useThree()

  const uniformy = useMemo(
    () => ({
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(size.width, size.height) },
      uKursor: { value: new THREE.Vector2(0.5, 0.5) },
      uKursorSila: { value: 0 },
      uInk: { value: 1 },
    }),
    [] // rozmiar aktualizowany osobno
  )

  // Kursor: ruch ożywia wodę, a wstrzymanie — uspokaja ją.
  useEffect(() => {
    let ostatniRuch = 0
    const onMove = (e: PointerEvent) => {
      kursor.current.x = e.clientX / window.innerWidth
      kursor.current.y = 1 - e.clientY / window.innerHeight
      kursor.current.z = 1
      ostatniRuch = performance.now()
    }
    const onLeave = () => {
      kursor.current.z = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)

    const timer = window.setInterval(() => {
      if (performance.now() - ostatniRuch > 700) {
        kursor.current.z = Math.max(0.35, kursor.current.z * 0.9)
      }
    }, 100)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
      clearInterval(timer)
    }
  }, [])

  // Aktualizacja rozmiaru okna
  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.uResolution.value.set(size.width, size.height)
    }
  }, [size])

  useFrame((state, delta) => {
    const m = matRef.current
    if (!m) return
    m.uniforms.uTime.value = state.clock.elapsedTime
    // Płynne dojście do celu przewijania — bez skoków
    m.uniforms.uKursor.value.set(kursor.current.x, kursor.current.y)
    m.uniforms.uKursorSila.value = THREE.MathUtils.damp(
      m.uniforms.uKursorSila.value,
      kursor.current.z,
      4,
      delta
    )
    // postep 0 = burza (tłum), 1 = spokój (pomysł)
    const celInk = 1 - postep
    m.uniforms.uInk.value = THREE.MathUtils.damp(m.uniforms.uInk.value, celInk, 1.6, delta)
  })

  return (
    <mesh>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexFali}
        fragmentShader={fragmentFali}
        uniforms={uniformy}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  )
}
