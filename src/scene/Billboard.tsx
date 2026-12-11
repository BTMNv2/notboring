import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { Banner } from './bannery'
import { rysujBanner } from './rysujBanner'

/**
 * Billboard — trzyciemny obiekt w przestrzeni.
 *
 * Tekstura to PRAWDZIWA reklama (rysowana proceduralnie w rysujBanner):
 * logo firmy, wielka oferta, detal. Z bliska czyta się jak banner w mieście,
 * z oddali zamienia się w kolorową plamę — dokładnie jak w realu.
 *
 * Animacje (każdy banner ma swoją):
 *  - puls:   delikatne rozjaśnianie, jak podświetlenie LED
 *  - błysk:  szybki refleks światła przechodzący po tablicy
 *  - przesuw: napis przesuwa się powoli, jak pasek informacyjny
 */

interface BillboardProps {
  pozycja: [number, number, number]
  obrot: number
  banner: Banner
  skala: number
  kursor: React.MutableRefObject<THREE.Vector2>
  wylom?: boolean
  wygasanie?: (pozycja: [number, number, number]) => number
  /** Przesunięcie animacji — żeby sąsiednie bannery migały w innym rytmie. */
  fazaAnimacji?: number
}

export function Billboard({
  pozycja,
  obrot,
  banner,
  skala,
  kursor,
  wylom,
  wygasanie,
  fazaAnimacji = 0,
}: BillboardProps) {
  const grupa = useRef<THREE.Group>(null)
  const bazowa = useMemo(() => new THREE.Vector3(...pozycja), [pozycja])

  // Tekstura bannera — rysowana raz. Pusty wyłom ma własny, spokojny wygląd.
  const tekstura = useMemo(() => {
    if (wylom) {
      const c = document.createElement('canvas')
      c.width = 640
      c.height = 400
      const ctx = c.getContext('2d')!
      ctx.fillStyle = '#2a2036'
      ctx.fillRect(0, 0, 640, 400)
      const g = ctx.createRadialGradient(320, 200, 10, 320, 200, 300)
      g.addColorStop(0, 'rgba(255,190,130,0.30)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 640, 400)
      ctx.strokeStyle = 'rgba(255,180,120,0.5)'
      ctx.lineWidth = 4
      ctx.strokeRect(10, 10, 620, 380)
      const tex = new THREE.CanvasTexture(c)
      tex.colorSpace = THREE.SRGBColorSpace
      return tex
    }
    const tex = new THREE.CanvasTexture(rysujBanner(banner))
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }, [banner, wylom])

  useFrame((state, delta) => {
    const g = grupa.current
    if (!g) return
    const t = state.clock.elapsedTime + fazaAnimacji

    // --- Wygasanie zwykłych reklam (historia) ---
    if (!wylom && wygasanie) {
      const moc = Math.max(0, 1 - wygasanie(pozycja))
      for (let i = 0; i < g.children.length; i++) {
        const el = g.children[i] as THREE.Mesh
        const mat = el.material as THREE.MeshStandardMaterial | undefined
        if (!mat) continue
        const swiezy = !mat.transparent
        mat.transparent = true
        mat.opacity = swiezy ? moc : THREE.MathUtils.damp(mat.opacity, moc, 3.4, delta)
      }
    }

    // --- Animacje banneru ---
    if (!wylom) {
      const tablica = g.children[0] as THREE.Mesh | undefined
      const mat = tablica?.material as THREE.MeshStandardMaterial | undefined
      if (mat) {
        const typ = banner.animacja
        if (typ === 'puls') {
          // Podświetlenie jak LED: wolnе, miarowe
          mat.emissiveIntensity = 0.30 + Math.sin(t * 1.9) * 0.16
        } else if (typ === 'błysk') {
          // Refleks przechodzący: krótki, ostry, co kilka sekund
          const cykl = (t * 0.45) % 1
          const blysk = Math.max(0, Math.sin(cykl * Math.PI * 2) ** 6)
          mat.emissiveIntensity = 0.22 + blysk * 0.55
        } else if (typ === 'przesuw') {
          // Pasek przewija się — tekstura przesuwa się w poziomie
          if (mat.map) {
            mat.map.offset.x = ((t * 0.05) % 1)
            mat.map.wrapS = THREE.RepeatWrapping
          }
          mat.emissiveIntensity = 0.28
        } else {
          mat.emissiveIntensity = 0.22 + Math.sin(t * 1.1 + pozycja[0]) * 0.05
        }
      }
    }

    // --- Odsuwanie od kursora ---
    if (!wylom) {
      const dx = g.position.x - kursor.current.x
      const dy = g.position.y - kursor.current.y
      const odleglosc = Math.sqrt(dx * dx + dy * dy)
      const zasieg = 3.2
      if (odleglosc < zasieg && odleglosc > 0.001) {
        const sila = (1 - odleglosc / zasieg) * 0.9
        g.position.x = THREE.MathUtils.damp(g.position.x, bazowa.x + (dx / odleglosc) * sila, 6, delta)
        g.position.y = THREE.MathUtils.damp(g.position.y, bazowa.y + (dy / odleglosc) * sila, 6, delta)
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, (dx / odleglosc) * sila * 0.18, 6, delta)
      } else {
        g.position.x = THREE.MathUtils.damp(g.position.x, bazowa.x, 3, delta)
        g.position.y = THREE.MathUtils.damp(g.position.y, bazowa.y, 3, delta)
        g.position.z = THREE.MathUtils.damp(g.position.z, bazowa.z, 3, delta)
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, 0, 4, delta)
      }
      // Drżenie od wiatru
      g.rotation.y = obrot + Math.sin(t * 0.6) * 0.012
    } else {
      const puls = 1 + Math.sin(t * 1.2) * 0.025
      g.scale.setScalar(puls)
    }
  })

  return (
    <group ref={grupa} position={pozycja} rotation={[0, obrot, 0]}>
      {/* Tablica z bannerem */}
      <mesh>
        <boxGeometry args={[2.5 * skala, 1.56 * skala, 0.08]} />
        <meshStandardMaterial
          map={tekstura}
          roughness={0.72}
          metalness={0.06}
          emissive={wylom ? '#3a3050' : banner.kolor}
          emissiveIntensity={wylom ? 0.6 : 0.25}
        />
      </mesh>

      {/* Rama */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[2.6 * skala, 1.66 * skala, 0.12]} />
        <meshStandardMaterial color="#1a1622" roughness={1} metalness={0} />
      </mesh>

      {/* Nogi */}
      <mesh position={[-0.8 * skala, -1.5 * skala, -0.05]}>
        <cylinderGeometry args={[0.035 * skala, 0.045 * skala, 1.5 * skala, 6]} />
        <meshStandardMaterial color="#15121c" roughness={1} />
      </mesh>
      <mesh position={[0.8 * skala, -1.5 * skala, -0.05]}>
        <cylinderGeometry args={[0.035 * skala, 0.045 * skala, 1.5 * skala, 6]} />
        <meshStandardMaterial color="#15121c" roughness={1} />
      </mesh>
    </group>
  )
}
