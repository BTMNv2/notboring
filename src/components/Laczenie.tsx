import './laczenie.css'

/**
 * ŁĄCZENIE — geometryczny szew między sekcjami.
 *
 * Każde przejście na stronie jest inne, więc zamiast jednej prostej linii
 * rysujemy ścieżkę: skos, stopień, łuk, ząb, zygzak, karb albo pomarańczowy
 * szew. SVG jest dekoracją: `pointer-events: none`, `aria-hidden`,
 * a grubość linii trzyma `vector-effect` (nie rozciąga się z viewBoxem).
 *
 * Układ współrzędnych: 1000 × 100. X = szerokość sekcji, Y = wysokość
 * łączenia (`--laczenie-wysokosc`). Y = 0 to górna krawędź sekcji.
 */

export type Ksztalt =
  | 'stopien'
  | 'luk'
  | 'zab'
  | 'zygzak'
  | 'karb'
  | 'luk-wklesly'
  | 'szew'

const SCIEZKI: Record<Ksztalt, string> = {
  // Stopniowane przesunięcie arkuszy
  stopien: 'M0 0 H380 V100 H1000',
  // Półkula nachodząca w dół
  luk: 'M0 0 C220 118 780 118 1000 0',
  // Ząb / puzzle
  zab: 'M0 0 H340 V100 H660 V0 H1000',
  // Podwójny skos (kontrskosy)
  zygzak: 'M0 0 L250 100 L500 0 L750 100 L1000 0',
  // Karb — prostokątne wcięcie
  karb: 'M0 0 H420 V100 H580 V0 H1000',
  // Łuk wklęsły — odwrotność półkuli
  'luk-wklesly': 'M0 100 C220 -18 780 -18 1000 100',
  // Szew: skos z pomarańczową nicią
  szew: 'M0 0 L1000 100',
}

export function Laczenie({ ksztalt }: { ksztalt: Ksztalt }) {
  const kolor = ksztalt === 'szew' ? 'var(--pomarancz)' : 'var(--laczenie-linia)'

  return (
    <svg
      className="laczenie"
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
    >
      <path
        d={SCIEZKI[ksztalt]}
        fill="none"
        stroke={kolor}
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
