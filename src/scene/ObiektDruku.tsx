import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * SZPULA Z FARBĄ DRUKARSKĄ — jeden obiekt z tematu druku.
 *
 * Wybór: szpula, bo jest natychmiast czytelna (cylinder + farba na krawędzi)
 * i łatwa do zrobienia dobrze z prymitywów Three.js.
 *
 * Konstrukcja:
 *  - cylinder z metalu (wałek stalowy)
 *  - farba pomarańczowa na krawędzi (cienki cylinder na zewnątrz)
 *  - dwie tarcze (końcówki szpuli) — metal, cienkie
 *  - powolny obrót wokół osi poziomej (jak na prasie)
 */

export function ObiektDruku({ spokoj }: { spokoj: number }) {
  const grupa = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    const g = grupa.current
    if (!g) return
    const t = state.clock.elapsedTime

    // Spokój od scrolla: im dalej w stronę, tym szpula zwalnia
    g.userData.spokoj = THREE.MathUtils.damp(g.userData.spokoj ?? 0, spokoj, 2, delta)
    const tempo = 1 - g.userData.spokoj * 0.9

    // Obrót wokół osi poziomej (jak wałek w prasie)
    g.rotation.z += 0.008 * tempo * delta * 60
  })

  return (
    <group ref={grupa} rotation={[0.15, -0.3, 0]}>
      {/* === WAŁEK (cylinder stalowy) === */}
      <mesh>
        <cylinderGeometry args={[0.32, 0.32, 2.2, 64]} />
        <meshStandardMaterial
          color="#4a4540"
          metalness={0.85}
          roughness={0.25}
        />
      </mesh>

      {/* === FARBA POMARAŃCZOWA NA KRAWĘDZI === */}
      {/* Zewnętrzny cienki cylinder — jak farba nałożona na wałek */}
      <mesh>
        <cylinderGeometry args={[0.36, 0.36, 1.40, 64]} />
        <meshStandardMaterial
          color="#E85D2C"
          metalness={0.05}
          roughness={0.35}
        />
      </mesh>

      {/* === PASEK FARBY (nieregularny — żeby nie był perfekcyjny) === */}
      <mesh rotation={[0, 0.4, 0]}>
        <torusGeometry args={[0.36, 0.04, 16, 64, Math.PI * 0.75]} />
        <meshStandardMaterial
          color="#E85D2C"
          metalness={0.05}
          roughness={0.30}
        />
      </mesh>
      <mesh rotation={[0, -0.9, 0]}>
        <torusGeometry args={[0.36, 0.03, 16, 64, Math.PI * 0.55]} />
        <meshStandardMaterial
          color="#E85D2C"
          metalness={0.05}
          roughness={0.30}
        />
      </mesh>

      {/* === TARCZE (końcówki szpuli) === */}
      {/* Lewa tarcza */}
      <mesh position={[0, -1.12, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.06, 64]} />
        <meshStandardMaterial
          color="#605c58"
          metalness={0.9}
          roughness={0.3}
        />
      </mesh>
      {/* Prawa tarcza */}
      <mesh position={[0, 1.12, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.06, 64]} />
        <meshStandardMaterial
          color="#605c58"
          metalness={0.9}
          roughness={0.3}
        />
      </mesh>

      {/* === OSIE (cienkie pręty wystające z tarcz) === */}
      <mesh position={[0, -1.28, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.26, 16]} />
        <meshStandardMaterial
          color="#707070"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 1.28, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.26, 16]} />
        <meshStandardMaterial
          color="#707070"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>
    </group>
  )
}
