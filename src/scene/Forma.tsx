import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * FORMA — jeden gładki obiekt w tle, w duchu igloo.inc.
 *
 * Punkt wyjścia (lekcja z sesji): strony typu Igloo nie robią "sceny".
 * Robią JEDEN obiekt, który powoli się porusza, w ciemnej przestrzeni,
 * z pięknym światłem. Nic nie krzyczy. To jest cała "prostota, która ciekawi".
 *
 * Założenia:
 *  - mała w kadrze (świadomie, nie na cały ekran)
 *  - wolny, spokojny ruch (nie rotuję jej jak fantom)
 *  - szklano-metaliczny materiał (transmission + clearcoat)
 *  - deformacja zależna od scrolla: 1 = lekka nieregularność, 0 = idealna kula
 *  - normals liczone od nowa każdej klatce (bez tego forma wygląda płasko)
 */

interface FormaProps {
  spokoj: number // 0 = nieregularna, 1 = idealna gładka kula
  kursor: React.MutableRefObject<THREE.Vector2>
}

export function Forma({ spokoj, kursor }: FormaProps) {
  const mesh = useRef<THREE.Mesh>(null)
  // 160x160 wystarcza — przy 220 jest różnica 0.5% na wyglądzie, a 2x na koszcie
  const geometria = useMemo(() => new THREE.SphereGeometry(1, 160, 160), [])
  const oryginal = useMemo(() => new Float32Array(geometria.attributes.position.array), [geometria])

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#5a4a7a',
        metalness: 0.35,
        roughness: 0.16,
        transmission: 0.92,
        thickness: 1.4,
        ior: 1.55,
        dispersion: 0.9,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.4,
      }),
    []
  )

  useFrame((state, delta) => {
    const m = mesh.current
    if (!m) return

    const t = state.clock.elapsedTime
    // Łagodne dojście parametru spokoju — bez skoków
    m.userData.spokoj = THREE.MathUtils.damp(m.userData.spokoj ?? 0, spokoj, 2.2, delta)
    const s = m.userData.spokoj as number

    // --- Deformacja: subtelna, organiczna ---
    const pos = geometria.attributes.position
    const arr = pos.array as Float32Array
    // Amplituda mała: 0.005-0.06. Powyżej robi się "tandetna galareta".
    const amp = 0.005 + (1 - s) * 0.055

    for (let i = 0; i < arr.length; i += 3) {
      const ox = oryginal[i]
      const oy = oryginal[i + 1]
      const oz = oryginal[i + 2]

      const n1 = Math.sin(ox * 2.4 + t * 0.35) * Math.cos(oy * 2.1 - t * 0.3)
      const n2 = Math.sin(oz * 3.1 + t * 0.42) * 0.45

      const r = 1 + (n1 + n2) * amp
      arr[i] = ox * r
      arr[i + 1] = oy * r
      arr[i + 2] = oz * r
    }
    pos.needsUpdate = true
    geometria.computeVertexNormals()

    // --- Ruch: wolny, spokojny ---
    m.rotation.y = t * 0.075 + kursor.current.x * 0.14
    m.rotation.x = Math.sin(t * 0.14) * 0.07 + kursor.current.y * -0.08
  })

  return <mesh ref={mesh} geometry={geometria} material={material} castShadow receiveShadow />
}
