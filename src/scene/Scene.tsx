import { useMemo, useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { Billboard } from './Billboard'
import { bannerDla } from './bannery'
import { Niebo } from './Niebo'
import { Grunt } from './Grunt'

/**
 * Scena: miasto identycznych reklam.
 *
 * Narracja sterowana jedną liczbą `postep` (0 → 1) z przewijania:
 *   0.0–0.45  TŁUM: idziesz przez las billboardów, ciasno, wszystko krzyczy
 *   0.45–0.65 WYŁOM: kamera kieruje się ku jednej pustej tablicy
 *   0.65–1.0  PRZESTRZEŃ: billboardy zostają z tyłu, kamera się odsuwa, robi się cicho
 *
 * Wszystko dzieje się w prawdziwym 3D: kamera porusza się między obiektami,
 * billboardy stoją, mają nogi i głębokość.
 */

/** Pseudolosowość z ziarnem — żeby układ był zawsze ten sam, ale nieuporządkowany. */
function pseudoLosowe(ziarno: number) {
  let stan = ziarno
  return () => {
    stan = (stan * 16807) % 2147483647
    return stan / 2147483647
  }
}

function Miasto({ postep }: { postep: number }) {
  const { camera } = useThree()
  const kursor = useRef(new THREE.Vector2(0, 0))
  const mgla = useRef<THREE.FogExp2>(null)

  // Śledzenie kursora w przestrzeni ekranu (z normalizacją -1..1)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      kursor.current.x = (e.clientX / window.innerWidth) * 2 - 1
      kursor.current.y = -(e.clientY / window.innerHeight) * 2 + 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Układ billboardów: korytarz, który otacza kamerę OD RAZU.
  // Pierwsze tablice są tuż przy kamerze (z = +4), dalsze ciągną się w głąb.
  // To klucz do wrażenia "jestem w tłumie" — nie patrzysz na tłum z boku.
  const billboardy = useMemo(() => {
    const los = pseudoLosowe(42)
    const lista: Array<{
      pozycja: [number, number, number]
      obrot: number
      banner: ReturnType<typeof bannerDla>
      skala: number
      fazaAnimacji: number
    }> = []

    // Korytarz: od z=+2 (za plecami) do z=-40 (mgła). Co ~2.6 m para tablic.
    for (let i = 0; i < 17; i++) {
      const z = 2 - i * 2.6

      // Ściana lewa — bliżej środka, więc widać ją spod oka
      lista.push({
        pozycja: [-3.6 - los() * 0.9, -0.3 + (los() - 0.5) * 1.4, z + (los() - 0.5) * 0.8],
        obrot: 0.62 + los() * 0.18,
        banner: bannerDla(i * 2),
        skala: 0.8 + los() * 0.45,
        fazaAnimacji: i * 1.7,
      })
      // Ściana prawa
      lista.push({
        pozycja: [3.6 + los() * 0.9, -0.3 + (los() - 0.5) * 1.4, z + (los() - 0.5) * 0.8],
        obrot: -0.62 - los() * 0.18,
        banner: bannerDla(i * 2 + 9),
        skala: 0.8 + los() * 0.45,
        fazaAnimacji: i * 1.7 + 2.3,
      })
    }

    // Parę tablic ustawionych w poprzek — wchodzimy między nie, nie obok.
    // To daje najbardziej zatłoczone ujęcia w środku drogi.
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
    // === KAMERA według postępu przewijania ===
    // Faza 1 (0–0.45): idziemy w głąb korytarza reklam
    // Faza 2 (0.45–0.65): skręt w stronę wyłomu
    // Faza 3 (0.65–1): wyjście i oddalenie

    const p = Math.max(0, Math.min(1, postep))

    let x = 0
    let y = 0.4
    let z = 6
    let celX = 0
    let celY = 0.2
    let celZ = -30

    // Trzy akty historii (postęp całej strony, 0 → 1):
    //   AKT I   (0.00–0.42) TŁUM      — idziesz przez korytarz krzyczących reklam
    //   AKT II  (0.42–0.68) WYŁOM     — reklamy gasną, kamera dojeżdża do pustej tablicy
    //   AKT III (0.68–1.00) PRZESTRZEŃ — przechodzisz przez wyłom i odlatujesz w ciszę
    if (p < 0.62) {
      // AKT I — TŁUM: idziesz przez korytarz reklam.
      const t = p / 0.62
      z = 9.5 - t * 23.5
      celZ = -30
      celY = 0.2
    } else if (p < 0.88) {
      // AKT II — WYŁOM: kamera staje przed pustą tablicą (z = -19).
      const t = (p - 0.62) / 0.26
      z = -14 + t * 1.2
      celZ = -19
      celY = 1.1
      celX = 0.6
    } else {
      // AKT III — PRZESTRZEŃ: przechodzisz przez wyłom i odlatujesz.
      const t = (p - 0.88) / 0.12
      z = -12.8 - t * 3.5
      y = 0.4 + t * 6.5
      celY = 1.6 - t * 9
      celZ = -120
      celX = 0.6
    }

    // Płynne dojście (żeby nie skakało na ostrych progach)
    camera.position.x = THREE.MathUtils.damp(camera.position.x, x, 2.6, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, y, 2.6, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 2.6, delta)

    // Kursor delikatnie "przesuwa" widok — wrażenie obecności
    const celWzorca = new THREE.Vector3(
      celX + kursor.current.x * 0.35,
      celY + kursor.current.y * 0.22,
      celZ
    )
    camera.lookAt(celWzorca)

    // Mgła: delikatna, w kolorze nieba, żeby spajać horyzont.
    //
    // BŁĄD, który tu był: ten blok nadpisywał gęstość co klatkę na 0.048
    // (ponad 3x więcej niż w deklaracji fogExp2), więc cała scena tonęła
    // w szarej mgle mimo ustawień w JSX. Teraz gęstość jest stała i mała —
    // mgła lekko wygasza dalekiego planu, ale nie zasłania bannearów.
    if (mgla.current) {
      mgla.current.density = THREE.MathUtils.damp(mgla.current.density, 0.008, 2, delta)
    }
  })

  /**
   * Kolejność wygasania reklam.
   *
   * UWAGA: postep zmienia się przy każdym scrollu, więc funkcja MUSI czytać
   * aktualną wartość z ref, a nie zamknięcia (closure). Inaczej pierwsza
   * wartość zostaje na zawsze i reklamy nigdy nie gasną.
   */
  const postepRef = useRef(postep)
  postepRef.current = postep

  const wygasanie = useMemo(() => {
    return (pozycja: [number, number, number]) => {
      const p = Math.max(0, Math.min(1, postepRef.current))
      // Gaszenie od p = 0.42 do p = 0.80. W chwili wyłomu (≈0.85) musi być ZERO reklam.
      const faza = Math.max(0, Math.min(1, (p - 0.42) / 0.38))
      // Dalekie (z ≈ -40) gasną pierwsze, bliskie (z ≈ -2) tuż przed wyłomem.
      const glebokosc = Math.max(0, Math.min(1, (-pozycja[2] - 2) / 38))
      // przy faza = 1 prog = 1.9 dla najdalszych i 1.2 dla najbliższych — oba > 1.
      const prog = faza * 1.9 - glebokosc * 0.7
      return Math.max(0, Math.min(1, prog))
    }
  }, [])

  return (
    <>
      {/* Niebo fizyczne — błękit z zachodzącym słońcem. To ono sprawia,
          że bannery wyglądają jak przy drodze, a nie w ciemnej próżni. */}
      <Niebo />

      {/* Mgła DALEVOKO w kolorze nieba, nie fioletowa — spaja horyzont. */}
      <fogExp2 ref={mgla} attach="fog" args={['#c9b8b0', 0.014]} />

      {/* Słońce: nisko nad horyzontem, ciepłe, rzuca cienie */}
      <ambientLight intensity={1.05} color="#f0e8e0" />
      <directionalLight
        position={[14, 5, -8]}
        intensity={3.2}
        color="#fff0d8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />
      {/* Kontra: chłodny błękit z góry — daje naturalne cienie */}
      <directionalLight position={[-6, 10, 6]} intensity={0.55} color="#a8c8ff" />

      {/* Ziemia: trawa, asfalt, pasy. Bez niej billboardy wiszą w próżni. */}
      <Grunt dlugosc={120} />

      {billboardy.map((b, i) => (
        <Billboard key={i} {...b} kursor={kursor} wygasanie={wygasanie} />
      ))}

      {/* WYŁOM — źródło ciepłego światła w miejscu, gdzie jest luka w tłumie.
          Samą pustą ramę rysuje sekcja .wylom w warstwie HTML (jest czystsza
          i na pewno czytelna). 3D daje tylko aurorę zza niej: ciepłe światło
          sączące się przez pustkę — żadnego szarego prostokąta. */}
      <group position={[0.6, 1.15, -19]}>
        <pointLight position={[0, 0, -0.5]} intensity={2.6} distance={9} color="#ffc48a" />
        {/* Płaszczyzna poświaty MUSI być mała i bardzo przezroczysta.
            Przy dużej (4.4 x 3) i kamerze z bliska wypełniała kadr
            i wyglądała jak szary prostokąt za tekstem.
            Na telefonie kadr jest węższy — scena przybliżona, więc
            płaszczyzna rosła proporcjonalnie i zasłaniała tekst.
            Tam zostawiamy tylko światło punktowe, bez płaszczyzny. */}
        <mesh position={[0, 0, -0.25]} visible={window.innerWidth > 640}>
          <planeGeometry args={[2.6, 1.7]} />
          <meshBasicMaterial color="#ffb070" transparent opacity={0.07} />
        </mesh>
      </group>

      {/* Świt za wyłomem — widoczny dopiero, gdy się zbliżamy */}
      <mesh position={[0, 3, -55]}>
        <planeGeometry args={[70, 40]} />
        <meshBasicMaterial color="#2c1f47" />
      </mesh>
    </>
  )
}

export function Scene({ postep }: { postep: number }) {
  return (
    <div
      aria-hidden
      style={{
        // FIXED: scena jest tłem całej strony, kamera jedzie przy przewijaniu.
        position: 'fixed',
        inset: 0,
        zIndex: 1,
        pointerEvents: 'none',
        maskImage: 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)',
        WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 78%, transparent 100%)',
      }}
    >
      <Canvas
        dpr={[1, 1.6]}
        camera={{ position: [0, 0.55, 9.5], fov: 66, near: 0.1, far: 140 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ background: 'transparent' }}
      >
        <Miasto postep={postep} />
      </Canvas>
    </div>
  )
}
