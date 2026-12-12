import './laczenie.css'

/**
 * ŁĄCZENIE — geometryczny szew między sekcjami.
 *
 * Dwa elementy:
 *  1. WYPEŁNIENIE — obszar między górną krawędzią sekcji a linią szwu,
 *     malowany kolorem sekcji wyżej (razem z ziarnem papieru). Dzięki temu
 *     kształt jest realną granicą koloru, nie linią na jednolitym tle.
 *  2. LINIA — 2 px po krawędzi szwu (atrament 22%, ostatni szew pomarańczowy).
 *
 * Wypełnienie rysujemy tylko tam, gdzie sekcje mają różne tła. Gdy stykają się
 * dwa takie same papiery — zostaje sama linia.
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
  | 'skos-gory'

const SCIEZKI: Record<Ksztalt, string> = {
  // Stopniowane przesunięcie arkuszy
  stopien: 'M0 0 H380 V100 H1000',
  // Półkula nachodząca w dół
  luk: 'M0 0 C220 118 780 118 1000 0',
  // Ząb / puzzle — szeroki prostokąt wchodzący w dolną sekcję
  zab: 'M0 0 H340 V100 H660 V0 H1000',
  // Podwójny skos (kontrskosy)
  zygzak: 'M0 0 L250 100 L500 0 L750 100 L1000 0',
  // Karb — wąskie wcięcie
  karb: 'M0 0 H420 V100 H580 V0 H1000',
  // Łuk wklęsły — uśmiech wewnątrz pasa łączenia
  'luk-wklesly': 'M0 100 C300 -20 700 -20 1000 100',
  // Szew: skos z pomarańczową nicią
  szew: 'M0 0 L1000 100',
  // Skośna krawędź hero — linia leży nad górną krawędzią sekcji (y < 0)
  'skos-gory': 'M0 0 L1000 -100',
}

/** Kształt obszaru, który ma dostać kolor sekcji wyżej. */
const WYPELNIENIA: Partial<Record<Ksztalt, string>> = {
  // prostokąt zęba
  zab: 'M340 0 V100 H660 V0 Z',
  // dwa trójkąty między górną krawędzią a zygzakiem
  zygzak: 'M0 0 L250 100 L500 0 Z M500 0 L750 100 L1000 0 Z',
  // prostokąt karbu
  karb: 'M420 0 V100 H580 V0 Z',
  // obszar nad łukiem wklęsłym
  'luk-wklesly': 'M0 0 H1000 V100 C700 -20 300 -20 0 100 Z',
  // trójkąt nad skosem
  szew: 'M0 0 H1000 V100 Z',
}

export function Laczenie({
  ksztalt,
  wypelnij = false,
}: {
  ksztalt: Ksztalt
  wypelnij?: boolean
}) {
  const kolorLinii = ksztalt === 'szew' ? 'var(--pomarancz)' : 'var(--laczenie-linia)'
  const wypelnienie = wypelnij ? WYPELNIENIA[ksztalt] : undefined
  const idZiarna = `ziarno-szew-${ksztalt}`

  return (
    <svg
      className="laczenie"
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
      aria-hidden
      focusable="false"
    >
      {wypelnienie && (
        <>
          <defs>
            {/* To samo ziarno co papier sekcji — żeby wypełnienie nie było płaską łatą. */}
            <filter id={idZiarna} x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
          </defs>
          <path d={wypelnienie} fill="var(--kolor-gory)" />
          <path
            d={wypelnienie}
            fill="#ffffff"
            filter={`url(#${idZiarna})`}
            opacity="0.22"
            style={{ mixBlendMode: 'multiply' }}
          />
        </>
      )}

      <path
        d={SCIEZKI[ksztalt]}
        fill="none"
        stroke={kolorLinii}
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
