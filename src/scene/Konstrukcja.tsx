/**
 * Konstrukcja billboardu — szelki, nogi, rama, wsporniki.
 *
 * Na zdjęciach z prawdziwych dróg billboard nie jest płaskim prostokątem:
 * ma widoczny szkielet (stalowy kratownicowy), nogi wbetonowane w ziemię
 * i płótno naciągnięte na ramę. To właśnie to sprawia, że wygląda
 * jak obiekt stojący przy drodze, a nie jak naklejka.
 *
 * Rysowane proceduralnie, bez żadnych zewnętrznych modeli.
 */
import { useMemo } from 'react'

interface Props {
  szer: number
  wys: number
  skala: number
}

export function Konstrukcja({ szer, wys, skala }: Props) {
  // Rama: 4 belki wokół płótna + kratownica z tyłu
  const rama = useMemo(() => {
    const gr = 0.05 * skala
    const r: Array<{ pos: [number, number, number]; args: [number, number, number] }> = [
      // belki poziome
      { pos: [0, wys / 2, -0.02], args: [szer + gr * 2, gr, gr] },
      { pos: [0, -wys / 2, -0.02], args: [szer + gr * 2, gr, gr] },
      // belki pionowe
      { pos: [-szer / 2, 0, -0.02], args: [gr, wys, gr] },
      { pos: [szer / 2, 0, -0.02], args: [gr, wys, gr] },
    ]
    return r
  }, [szer, wys, skala])

  // Nogi: dwie rury wbetonowane w ziemię + dwie ukośne
  const nogi = useMemo(() => {
    const grub = 0.055 * skala
    const dlugosc = wys / 2 + 1.0 * skala
    return [
      { pos: [-szer * 0.3, -wys / 2 - dlugosc / 2 + 0.1, -0.06] as [number, number, number], args: [grub, dlugosc] as [number, number] },
      { pos: [szer * 0.3, -wys / 2 - dlugosc / 2 + 0.1, -0.06] as [number, number, number], args: [grub, dlugosc] as [number, number] },
    ]
  }, [szer, wys, skala])

  return (
    <group>
      {/* Płótno (tył konstrukcji — widoczny z tyłu banner) */}
      <mesh position={[0, 0, -0.015]}>
        <boxGeometry args={[szer * 0.99, wys * 0.99, 0.012]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.95} metalness={0.1} />
      </mesh>

      {/* Rama — stalowe belki */}
      {rama.map((el, i) => (
        <mesh key={i} position={el.pos}>
          <boxGeometry args={el.args} />
          <meshStandardMaterial color="#5f6470" roughness={0.6} metalness={0.7} />
        </mesh>
      ))}

      {/* Kratownica z tyłu — kilka pionowych prętów */}
      {[-szer * 0.33, 0, szer * 0.33].map((x, i) => (
        <mesh key={`kr${i}`} position={[x, 0, -0.045]}>
          <boxGeometry args={[0.022 * skala, wys * 0.92, 0.022 * skala]} />
          <meshStandardMaterial color="#4a4e58" roughness={0.7} metalness={0.6} />
        </mesh>
      ))}
      {[-wys * 0.25, wys * 0.25].map((y, i) => (
        <mesh key={`kp${i}`} position={[0, y, -0.045]}>
          <boxGeometry args={[szer * 0.92, 0.022 * skala, 0.022 * skala]} />
          <meshStandardMaterial color="#4a4e58" roughness={0.7} metalness={0.6} />
        </mesh>
      ))}

      {/* Nogi */}
      {nogi.map((el, i) => (
        <mesh key={`ng${i}`} position={el.pos}>
          <cylinderGeometry args={[el.args[0], el.args[0] * 1.15, el.args[1], 8]} />
          <meshStandardMaterial color="#6b7078" roughness={0.55} metalness={0.75} />
        </mesh>
      ))}

      {/* Betonowe podstawy */}
      {nogi.map((el, i) => (
        <mesh key={`bt${i}`} position={[el.pos[0], el.pos[1] - el.args[1] / 2, -0.06]}>
          <cylinderGeometry args={[0.17 * skala, 0.2 * skala, 0.14 * skala, 10]} />
          <meshStandardMaterial color="#8a8578" roughness={1} metalness={0} />
        </mesh>
      ))}
    </group>
  )
}
