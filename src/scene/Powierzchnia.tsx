import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * POWIERZCHNIA — ciecz widziana z bliska, jak na referencji.
 *
 * Kluczowe odkrycie z referencji: czucie "premium" daje SKALA, nie kształt.
 * Kula z daleka = przedmiot. Powierzchnia z bliska = materiał.
 *
 * Referencja 3: delikatne fale, słońce przechodzące przez powierzchnię,
 * miękkie rozmycie. Do zrobienia: płaszczyzna z dużą liczbą wierzchołków,
 * deformacja przez fale sinusoidalne, normalne liczone od nowa każdej klatce,
 * materiał metaliczno-szklany.
 *
 * Warianty:
 *  - telefon: mniej wierzchołków
 *  - desktop: 320x320 to 100k wierzchołków — wystarcza na gładkie fale
 */
export function Powierzchnia({ spokoj }: { spokoj: number }) {
  const mesh = useRef<THREE.Mesh>(null)

  // 260x260 = ~68k wierzchołków: kompromis jakość/wydajność
  const geometria = useMemo(() => new THREE.PlaneGeometry(14, 9, 260, 170), [])

  const oryginal = useMemo(() => {
    const pos = geometria.attributes.position
    return new Float32Array(pos.array)
  }, [geometria])

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#b8a8d8',
        metalness: 0.55,
        roughness: 0.09,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        envMapIntensity: 2.2,
        // transmission wyłączony: przy płaszczyźnie bez grubości
        // tansm.sja wygląda jak mgła, nie jak ciecz
        transmission: 0,
        side: THREE.DoubleSide,
      }),
    []
  )

  useFrame((state, delta) => {
    const m = mesh.current
    if (!m) return
    const t = state.clock.elapsedTime

    // Łagodne dojście parametru spokoju
    m.userData.spokoj = THREE.MathUtils.damp(m.userData.spokoj ?? 0, spokoj, 2, delta)
    const s = m.userData.spokoj as number

    // amplituda: przy spokoju fala się spłaszcza
    const amp = 0.10 + (1 - s) * 0.22

    const pos = geometria.attributes.position
    const arr = pos.array as Float32Array
    for (let i = 0; i < arr.length; i += 3) {
      const ox = oryginal[i]
      const oy = oryginal[i + 1]

      // Dwie warstwy fal — dają organiczną, nieregularną powierzchnię
      const h1 = Math.sin(ox * 1.15 + t * 0.55) * Math.cos(oy * 0.9 - t * 0.4) * 0.55
      const h2 = Math.sin(ox * 2.4 - t * 0.75) * Math.cos(oy * 2.1 + t * 0.5) * 0.25
      const h3 = Math.cos((ox * 0.6 + oy * 0.7) * 1.7 + t * 0.9) * 0.2

      arr[i + 2] = (h1 + h2 + h3) * amp
    }
    pos.needsUpdate = true
    // To jest warunek "gładkiego" wyglądu — bez tego powierzchnia jest płaska
    geometria.computeVertexNormals()
  })

  return (
    <mesh ref={mesh} geometry={geometria} material={material} rotation={[-Math.PI / 2.35, 0, 0]} />
  )
}
