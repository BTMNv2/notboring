/**
 * POLE LINII — chaos na górze, cisza na dole.
 *
 * Koncepcja (z opisu użytkownika):
 *  - Góra strony: mnóstwo kolorowych linii przecinających się chaotycznie.
 *    Kolory CELOWO spoza palety (cyjan, magenta, żółć, zieleń, błękit) —
 *    chaos nie ma reguł i nie może wyglądać "ładnie".
 *  - Im niżej, tym mniej linii i wolniejszy ruch.
 *  - Dół: cisza — zero linii.
 *
 * Dlaczego linie, a nie 3D:
 *  - linia nie ma cienia, materiału ani perspektywy — nie da się jej
 *    "zepsuć" tak jak scenę 3D
 *  - chaos koloru jest czytelny: kilkanaście kolorowych linii to wyraźny
 *    wizualny "tłum"
 *  - cisza jest prawdziwa: zero linii to pustka, nie przygaszone coś
 *
 * Technika: canvas 2D. Bez Three.js, bez texture, bez komplikacji.
 */

/** Kolory spoza palety — celowo "obce", żeby czytelnik czuł chaos. */
export const KOLORY_CHAOSU = [
  '#00e5ff', // cyjan
  '#ff2d95', // magenta
  '#ffe600', // żółć
  '#00ff88', // zieleń
  '#5c7cff', // błękit
  '#ff5c00', // pomarańcz-agresywny
  '#c400ff', // fioletowy-neon
  '#00ffc8', // turkus
]

interface Linia {
  /** Początek w UV (0..1) */
  x0: number
  y0: number
  /** Kąt nachylenia */
  kat: number
  /** Prędkość */
  v: number
  /** Kolor */
  kolor: string
  /** Szerokość w px */
  grubosc: number
  /** Faza, żeby linie nie startowały razem */
  faza: number
  /** Czy jest "mignięta" — odejdzie szybciej */
  ulotna: boolean
}

export class PoleLinii {
  private ctx: CanvasRenderingContext2D
  private canvas: HTMLCanvasElement
  private linie: Linia[] = []
  /** 0 = chaos, 1 = cisza */
  private spokoj = 0
  private czas = 0
  private raf = 0
  private ostatniT = 0

  constructor(canvas: HTMLCanvasElement, ileLinii = 60) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Brak kontekstu 2D')
    this.ctx = ctx
    this.utworzLinie(ileLinii)
    this.rozpocznij()
  }

  private utworzLinie(ile: number) {
    for (let i = 0; i < ile; i++) {
      this.linie.push({
        x0: Math.random(),
        y0: Math.random(),
        kat: Math.random() * Math.PI * 2,
        v: 0.02 + Math.random() * 0.09,
        kolor: KOLORY_CHAOSU[Math.floor(Math.random() * KOLORY_CHAOSU.length)],
        grubosc: 0.6 + Math.random() * 1.8,
        faza: Math.random() * 1000,
        ulotna: Math.random() > 0.85,
      })
    }
  }

  /** Ustawienie spokoju (0..1). Płynne dojście robi się w pętli. */
  ustawSpokoj(wartosc: number) {
    this.spokoj = Math.max(0, Math.min(1, wartosc))
  }

  private rozpocznij() {
    const petla = (t: number) => {
      const dt = Math.min(0.05, (t - this.ostatniT) / 1000 || 0.016)
      this.ostatniT = t
      this.czas += dt
      this.rysuj(dt)
      this.raf = requestAnimationFrame(petla)
    }
    this.raf = requestAnimationFrame(petla)
  }

  private rysuj(dt: number) {
    const { ctx, canvas } = this
    const W = canvas.width
    const H = canvas.height

    // Czyszczenie Z PRZEZROCZYSTOŚCIĄ — canvas leży POD sceną 3D
    // i musi przepuszczać tło strony. Wcześniej pełne krycie
    // zakrywało wszystko pod spodem.
    ctx.clearRect(0, 0, W, H)

    // Im większy spokój, tym:
    //  - mniej linii widocznych (gasną od dołu ekranu)
    //  - wolniejszy ruch
    const tempo = 1 - this.spokoj * 0.85
    const widocznych = Math.max(0, 1 - this.spokoj)

    ctx.lineCap = 'round'

    for (let i = 0; i < this.linie.length; i++) {
      const l = this.linie[i]

      // Współczynnik przeżycia: przy spokoju gasną linie po kolei.
      // Używamy indeksu i "losowości" z fazy, żeby kolejność była stabilna.
      const losowe = ((Math.sin(l.faza) + 1) / 2)
      const prog = widocznych * 1.15 - losowe * 0.5
      if (prog <= 0) continue

      // Ruch: linia przesuwa się wzdłuż kąta, owija na krawędziach
      l.x0 += Math.cos(l.kat) * l.v * dt * tempo
      l.y0 += Math.sin(l.kat) * l.v * dt * tempo

      if (l.x0 < -0.2) l.x0 = 1.2
      if (l.x0 > 1.2) l.x0 = -0.2
      if (l.y0 < -0.2) l.y0 = 1.2
      if (l.y0 > 1.2) l.y0 = -0.2

      // Długość linii — losowa, stała
      const dlugosc = (l.ulotna ? 0.08 : 0.16) + ((Math.sin(l.faza * 3) + 1) / 2) * 0.14

      const x1 = l.x0 * W
      const y1 = l.y0 * H
      const x2 = (l.x0 + Math.cos(l.kat) * dlugosc) * W
      const y2 = (l.y0 + Math.sin(l.kat) * dlugosc) * H

      // Przezroczystość: im większy spokój, tym bledsza
      const alfa = Math.min(1, prog) * (0.45 + ((Math.sin(l.faza * 7 + this.czas * 2) + 1) / 2) * 0.45)

      ctx.globalAlpha = alfa
      ctx.strokeStyle = l.kolor
      ctx.lineWidth = l.grubosc * (W / 1280)
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }

    ctx.globalAlpha = 1
  }

  zmienRozmiar(W: number, H: number) {
    this.canvas.width = Math.floor(W * Math.min(window.devicePixelRatio, 2))
    this.canvas.height = Math.floor(H * Math.min(window.devicePixelRatio, 2))
    this.canvas.style.width = W + 'px'
    this.canvas.style.height = H + 'px'
  }

  zatrzymaj() {
    cancelAnimationFrame(this.raf)
  }
}
