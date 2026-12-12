import { useEffect, useRef, useState } from 'react'
import './nitka.css'

/**
 * NITKA — cienka pomarańczowa nić biegnąca przez całą stronę.
 *
 * Rysowana w układzie dokumentu (SVG wysokości całej strony), więc leży
 * na papierze i przewija się razem z nim. Wypełnia się wraz ze scrollem:
 * nitka „zwiedza" stronę i rysuje się do przodu, a jej koniec gładko
 * dogania cel (lerp w rAF), więc nie skacze.
 */

const SZER = 1000 // układ współrzędnych osi X

export function Nitka() {
  const [wys, setWys] = useState(0)
  const sciezka = useRef<SVGPathElement>(null)

  // Wysokość dokumentu — nitka musi mieć dokładnie tyle, ile strona.
  useEffect(() => {
    const licz = () => setWys(document.documentElement.scrollHeight)
    licz()
    const ro = new ResizeObserver(licz)
    ro.observe(document.body)
    window.addEventListener('resize', licz)
    const t = window.setTimeout(licz, 600)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', licz)
      window.clearTimeout(t)
    }
  }, [])

  // Rysowanie w rytm scrolla, z wygładzeniem.
  useEffect(() => {
    const p = sciezka.current
    if (!p || !wys) return
    const dlugosc = p.getTotalLength()
    p.style.strokeDasharray = `${dlugosc} ${dlugosc}`
    p.style.strokeDashoffset = `${dlugosc}`

    let cel = 0
    let poz = 0
    let raf = 0

    // Rysujemy nieco PONIŻEJ dolnej krawędzi kadru: dzięki temu przy
    // przewijaniu w dół nitka wysuwa się z dołu i idzie przed wzrokiem.
    const czytaj = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const widok = window.scrollY + window.innerHeight * 1.15
      cel = Math.min(1, Math.max(0, widok / (max + window.innerHeight)))
    }

    const petla = () => {
      poz += (cel - poz) * 0.035
      p.style.strokeDashoffset = `${dlugosc * (1 - poz)}`
      raf = requestAnimationFrame(petla)
    }

    window.addEventListener('scroll', czytaj, { passive: true })
    czytaj()
    raf = requestAnimationFrame(petla)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', czytaj)
    }
  }, [wys])

  if (!wys) return null

  // Węzły nitki: równy rytm w pionie, nieregularny w poziomie.
  const wezly = Math.max(10, Math.round(wys / 480))
  const punkty = Array.from({ length: wezly + 1 }, (_, i) => {
    const y = (wys / wezly) * i
    const x = SZER / 2 + Math.sin(i * 1.7) * 340 + Math.cos(i * 0.63) * 110
    return [Math.max(60, Math.min(SZER - 60, x)), y] as const
  })

  const d = punkty.reduce((akumulator, [x, y], i, wszystkie) => {
    if (i === 0) return `M ${x} ${y}`
    const [px, py] = wszystkie[i - 1]
    const cy = (py + y) / 2
    return `${akumulator} C ${px} ${cy}, ${x} ${cy}, ${x} ${y}`
  }, '')

  return (
    <svg
      className="nitka"
      width="100%"
      height={wys}
      viewBox={`0 0 ${SZER} ${wys}`}
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
    >
      <path
        ref={sciezka}
        d={d}
        fill="none"
        stroke="var(--pomarancz)"
        strokeWidth="2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
