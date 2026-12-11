import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Billboard — trzyciemny obiekt, który stoi w przestrzeni.
 *
 * Tworzy teksturę z napisem na czerwonej tablicy (CanvasTexture),
 * więc nie musimy niczej ładować z zewnątrz. Napis jest czytelny z bliska,
 * a z oddali zamienia się w czerwoną plamę — dokładnie jak w prawdziwym mieście.
 */

function utworzTeksture(napis: string, tlo: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 320
  const ctx = canvas.getContext('2d')!

  // Tło tablicy
  ctx.fillStyle = tlo
  ctx.fillRect(0, 0, 512, 320)

  // Rampa — dolna część ciemniejsza, górnarz jaśniejsza (efekt fakturowania)
  const grad = ctx.createLinearGradient(0, 0, 0, 320)
  grad.addColorStop(0, 'rgba(255,255,255,0.10)')
  grad.addColorStop(0.55, 'rgba(0,0,0,0.0)')
  grad.addColorStop(1, 'rgba(0,0,0,0.25)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 320)

  // Cienka rama
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 6
  ctx.strokeRect(10, 10, 492, 300)

  // Napis — rozciągni się tak, żeby zająć całą tablicę
  ctx.fillStyle = '#ffffff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  let rozmiar = 92
  ctx.font = `700 ${rozmiar}px system-ui, -apple-system, sans-serif`
  let szer = ctx.measureText(napis).width
  // Jeśli nie mieści się,1 zmniejszam
  while (szer > 440 && rozmiar > 30) {
    rozmiar -= 4
    ctx.font = `700 ${rozmiar}px system-ui, -apple-system, sans-serif`
    szer = ctx.measureText(napis).width
  }
  ctx.fillText(napis, 256, 160)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

interface BillboardProps {
  pozycja: [number, number, number]
  obrot: number
  napis: string
  kolor: string
  skala: number
  /** Pozycja kursora w 3D (x, y) — do odsuwania. */
  kursor: React.MutableRefObject<THREE.Vector2>
  /** Czy ten billboard jest "wyłomem" (pusty, stawia opór). */
  wylom?: boolean
  /**
   * 0..1 — jak bardzo ten billboard wygasa w danej chwili.
   * W fazie wyłomu zwykłe reklamy gasną, zostawiając tylko pustą tablicę.
   */
  wygasanie?: (pozycja: [number, number, number]) => number
}

export function Billboard({ pozycja, obrot, napis, kolor, skala, kursor, wylom, wygasanie }: BillboardProps) {
  const grupa = useRef<THREE.Group>(null)
  const bazowa = useMemo(() => new THREE.Vector3(...pozycja), [pozycja])

  const tekstura = useMemo(
    () => utworzTeksture(wylom ? ' ' : napis, kolor),
    [napis, kolor, wylom]
  )


  useFrame((_state, delta) => {
    const g = grupa.current
    if (!g) return

    // Wygasanie zwykłych reklam — w miarę rozwoju historii gasną jedna po
    // drugiej (kolejność według głębokości), zostawiając ciszę wokół wyłomu.
    //
    // WAŻNE: material ma domyślnie opacity = 1, ale przy oddaniu modelu do
    // scenki z transparent: true startuje od zera. Dlatego NIE korzystamy
    // ślepo z damp od początkowej wartości — pierwsze ustawienie jest twarde,
    // a łagodne przejście dzieje się tylko przy zmianach w trakcie.
    if (!wylom && wygasanie) {
      const moc = Math.max(0, 1 - wygasanie(pozycja))
      const warstwy: THREE.Mesh[] = []
      for (let i = 0; i < g.children.length; i++) {
        const el = g.children[i] as THREE.Mesh
        if (el.material) warstwy.push(el)
      }
      for (const el of warstwy) {
        const mat = el.material as THREE.MeshStandardMaterial
        if (!mat) continue
        // Dopiero przy pierwszym przejściu w tryb przezroczysty materiał
        // zmienia tryb renderingu; wtedy ustawiamy wartość twardo.
        const swiezy = !mat.transparent
        mat.transparent = true
        mat.opacity = swiezy ? moc : THREE.MathUtils.damp(mat.opacity, moc, 3.4, delta)
      }
    }

    // Billboardy odsuwają się od kursora, ale tylko te, które są blisko kamery.
    if (!wylom) {
      const dx = g.position.x - kursor.current.x
      const dy = g.position.y - kursor.current.y
      const odleglosc = Math.sqrt(dx * dx + dy * dy)
      const zasieg = 3.2
      if (odleglosc < zasieg && odleglosc > 0.001) {
        const sila = (1 - odleglosc / zasieg) * 0.9
        g.position.x = THREE.MathUtils.damp(g.position.x, bazowa.x + (dx / odleglosc) * sila, 6, delta)
        g.position.y = THREE.MathUtils.damp(g.position.y, bazowa.y + (dy / odleglosc) * sila, 6, delta)
        // Lekki przechył — jakby odbijało się na zawiasach
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, (dx / odleglosc) * sila * 0.18, 6, delta)
      } else {
        g.position.x = THREE.MathUtils.damp(g.position.x, bazowa.x, 3, delta)
        g.position.y = THREE.MathUtils.damp(g.position.y, bazowa.y, 3, delta)
        g.position.z = THREE.MathUtils.damp(g.position.z, bazowa.z, 3, delta)
        g.rotation.z = THREE.MathUtils.damp(g.rotation.z, 0, 4, delta)
      }
    } else {
      // Wyłom stawia opór: nie rusza się, tylko delikatnie pulsuje
      const puls = 1 + Math.sin(_state.clock.elapsedTime * 1.2) * 0.025
      g.scale.setScalar(puls)
    }

    // Lekkie "drżenie" jak wiatr na billboardzie — sprawia, że nie są idealne
    if (!wylom) {
      g.rotation.y = obrot + Math.sin(_state.clock.elapsedTime * 0.6 + pozycja[0]) * 0.012
    }
  })

  return (
    <group ref={grupa} position={pozycja} rotation={[0, obrot, 0]}>
      {/* Tablica */}
      <mesh>
        <boxGeometry args={[2.4 * skala, 1.5 * skala, 0.08]} />
        <meshStandardMaterial
          map={tekstura}
          roughness={0.85}
          metalness={0.05}
          emissive={wylom ? '#c9a97a' : kolor}
          emissiveIntensity={wylom ? 0.9 : 0.25}
        />
      </mesh>

      {/* Rama — nadaje grubość i realność */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[2.5 * skala, 1.6 * skala, 0.12]} />
        <meshStandardMaterial color="#1a1622" roughness={1} metalness={0} />
      </mesh>

      {/* Nogi — billboard stoi, nie lewituje */}
      <mesh position={[-0.7 * skala, -1.35 * skala, -0.05]}>
        <cylinderGeometry args={[0.03 * skala, 0.04 * skala, 1.4 * skala, 6]} />
        <meshStandardMaterial color="#15121c" roughness={1} />
      </mesh>
      <mesh position={[0.7 * skala, -1.35 * skala, -0.05]}>
        <cylinderGeometry args={[0.03 * skala, 0.04 * skala, 1.4 * skala, 6]} />
        <meshStandardMaterial color="#15121c" roughness={1} />
      </mesh>
    </group>
  )
}
