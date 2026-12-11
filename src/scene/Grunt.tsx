import { useMemo } from 'react'
import * as THREE from 'three'

/**
 * Grunt: trawa po bokach, asfaltowa droga pośrodku, pasy.
 *
 * Bez ziemi pod billboardami wyglądają jak naklejki w próżni.
 * Na zdjęciach z dróg zawsze widać: trawę, żwir na poboczu, asfalt
 * i niebo. To daje poczucie "stoję przy drodze".
 */

/** Tekstura trawy — proceduralna, żeby nie ciągnąć obrazków. */
function utworzTekstureTrawy() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!

  // Baza
  ctx.fillStyle = '#4a5d32'
  ctx.fillRect(0, 0, 256, 256)

  // Losowe źdźbła — dają fakturę z bliska
  for (let i = 0; i < 4000; i++) {
    const x = Math.random() * 256
    const y = Math.random() * 256
    const odcien = Math.random()
    ctx.fillStyle =
      odcien > 0.6
        ? `rgba(90,110,60,${0.3 + Math.random() * 0.4})`
        : odcien > 0.3
          ? `rgba(60,78,42,${0.4 + Math.random() * 0.4})`
          : `rgba(110,130,75,${0.2 + Math.random() * 0.3})`
    ctx.fillRect(x, y, 1.2, 2.5 + Math.random() * 2)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(24, 60)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Tekstura asfaltu. */
function utworzTekstureAsfaltu() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#3a3a3d'
  ctx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 3000; i++) {
    const v = 0.35 + Math.random() * 0.3
    ctx.fillStyle = `rgba(120,120,125,${v * 0.25})`
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 1, 1)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 40)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function Grunt({ dlugosc = 120 }: { dlugosc?: number }) {
  const trawa = useMemo(() => utworzTekstureTrawy(), [])
  const asfalt = useMemo(() => utworzTekstureAsfaltu(), [])

  // Pasy drogowe — przerywane linie co 8 m
  const pasy = useMemo(() => {
    const lista: number[] = []
    for (let z = 4; z > -dlugosc; z -= 8) lista.push(z)
    return lista
  }, [dlugosc])

  return (
    <group>
      {/* Trawa — ogromna płaszczyzna pod wszystkim */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.15, -dlugosc / 2 + 10]}>
        <planeGeometry args={[200, dlugosc + 40]} />
        <meshStandardMaterial map={trawa} roughness={1} metalness={0} />
      </mesh>

      {/* Asfalt — pas drogi przez cały kadr */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.14, -dlugosc / 2 + 10]}>
        <planeGeometry args={[7.5, dlugosc + 40]} />
        <meshStandardMaterial map={asfalt} roughness={0.92} metalness={0.04} />
      </mesh>

      {/* Pasy środkowe */}
      {pasy.map((z, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.13, z]}>
          <planeGeometry args={[0.16, 3]} />
          <meshStandardMaterial color="#d8d4c4" roughness={0.8} />
        </mesh>
      ))}

      {/* Pobocze — żwir */}
      {[-5.2, 5.2].map((x, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, -1.135, -dlugosc / 2 + 10]}>
          <planeGeometry args={[2.6, dlugosc + 40]} />
          <meshStandardMaterial color="#7a7264" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}
