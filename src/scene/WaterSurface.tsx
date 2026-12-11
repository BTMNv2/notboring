import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { waterVert, waterFrag } from './waterShader'

/**
 * Tafla wody z atramentem.
 *
 * Parametry sceny:
 * - `inkLevel` 1 -> 0 w trakcie scrolla: atrament pokrywa taflę i się rozrzedza.
 * - kursor "naciska" taflę: punkt rozjaśnienia przesuwa się i wygasa.
 */
export function WaterSurface({ inkLevel }: { inkLevel: number }) {
  const matRef = useRef<THREE.ShaderMaterial>(null)
  const pointerRef = useRef(new THREE.Vector4(0.5, 0.5, 0, 0))
  const { pointer } = useThree()

  // Stały zestaw kropel. Mniej i mniejsze — tafla ma oddychać, a nie być zalana.
  // Przy 12 wielkich kroplach cała powierzchnia była czarna już na starcie.
  const dropsData = useMemo(() => {
    const arr = new Float32Array(12 * 4)
    const spots: Array<[number, number, number, number]> = [
      [0.24, 0.66, 0.17, 0.95],
      [0.68, 0.34, 0.21, 0.9],
      [0.82, 0.74, 0.14, 0.7],
      [0.14, 0.28, 0.15, 0.6],
      [0.52, 0.86, 0.13, 0.65],
      [0.76, 0.16, 0.12, 0.5],
      [0.38, 0.14, 0.14, 0.55],
      [0.9, 0.5, 0.11, 0.4],
      [0.08, 0.82, 0.12, 0.45],
      [0.5, 0.5, 0.16, 0.7],
      [0.3, 0.94, 0.1, 0.35],
      [0.64, 0.62, 0.13, 0.6],
    ]
    spots.forEach(([x, y, r, s], i) => {
      arr[i * 4 + 0] = x
      arr[i * 4 + 1] = y
      arr[i * 4 + 2] = r
      arr[i * 4 + 3] = s
    })
    return arr
  }, [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uInkLevel: { value: 1 },
      uDrops: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) },
      uDropCount: { value: 12 },
      uPointer: { value: pointerRef.current },
    }),
    []
  )

  // Jednorazowo wczytaj kropelki do uniformów Vector4.
  useEffect(() => {
    dropsData.forEach((_v, i) => {
      const v = uniforms.uDrops.value[i]
      if (!v) return
      v.set(dropsData[i * 4], dropsData[i * 4 + 1], dropsData[i * 4 + 2], dropsData[i * 4 + 3])
    })
  }, [dropsData, uniforms])

  // Ślad kursora: ruch myszy "miesza" wodę. Aktywność zanika, więc tafla
  // się uspokaja, gdy kursor stoi — to jest ta interakcja, którą obiecywałem.
  useEffect(() => {
    const el = document.documentElement
    let lastMove = 0

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -(e.clientY / window.innerHeight) * 2 + 1
      pointer.set(nx, ny)
      lastMove = performance.now()
      // Przebudzenie: punkt jest wyraźny tuż po ruchu.
      pointerRef.current.z = Math.max(pointerRef.current.z, 1.0)
    }

    const onLeave = () => {
      pointerRef.current.z = Math.min(pointerRef.current.z, 0.2)
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)

    // Gdy mysz stoi dłużej niż sekundę, ślad słabnie — tafla wraca do spokoju.
    const idle = setInterval(() => {
      if (performance.now() - lastMove > 1000) {
        pointerRef.current.z = Math.max(0.15, pointerRef.current.z * 0.92)
      }
    }, 120)

    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      clearInterval(idle)
    }
  }, [pointer])

  useFrame((state, delta) => {
    const m = matRef.current
    if (!m) return

    m.uniforms.uTime.value = state.clock.elapsedTime

    // Łagodne dojście do celu scrolla (bez skoków, gdy scroll się kończy).
    const current = m.uniforms.uInkLevel.value as number
    m.uniforms.uInkLevel.value = THREE.MathUtils.damp(current, inkLevel, 4, delta)

    // Kursor: mapujemy kliknięcie w NDC na uv. Aktywność zanika w czasie.
    const p = pointerRef.current
    const nx = (pointer.x + 1) / 2
    const ny = (pointer.y + 1) / 2
    p.x = THREE.MathUtils.damp(p.x, nx, 10, delta)
    p.y = THREE.MathUtils.damp(p.y, ny, 10, delta)
    // Przy braku ruchu kursor "wygasa" do minimalnej obecności.
    p.z = THREE.MathUtils.damp(p.z, 0.35, 1.5, delta)
    p.w += delta
  })

  return (
    // Tafla większa niż kadr — zawsze sięga poza ekran, bez widocznych krawędzi.
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[24, 16, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={waterVert}
        fragmentShader={waterFrag}
        uniforms={uniforms}
        toneMapped={false}
      />
    </mesh>
  )
}
