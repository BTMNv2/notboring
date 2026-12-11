import type { Banner } from './bannery'

/**
 * Rysuje banner na canvasie 2D — prawdziwą reklamę, nie napis.
 *
 * Układy:
 *  - klasyk: logo u góry, wielka oferta w środku, detal u dołu
 *  - big:    oferta dominuje, logo w rogu
 *  - kupon:  rabatka z kodem, pionowe „tylko dziś"
 *  - pasek:  jedna linia: logo | oferta | detal
 *
 * Wszystko rysowane proceduralnie, więc nie ciągniemy żadnych obrazków.
 */
export function rysujBanner(b: Banner, W = 640, H = 400): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const font = (size: number, weight = 800) =>
    `${weight} ${size}px 'Helvetica Neue', Arial, system-ui, sans-serif`

  // --- Tło: kolor firmy + lekkie paski jak w prawdziwych sieciówkach ---
  ctx.fillStyle = b.kolor
  ctx.fillRect(0, 0, W, H)

  // Paski ukośne — dają "gazetkowy" charakter
  ctx.save()
  ctx.globalAlpha = 0.055
  ctx.fillStyle = '#ffffff'
  for (let x = -H; x < W; x += 64) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 26, 0)
    ctx.lineTo(x + 26 - H, H)
    ctx.lineTo(x - H, H)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()

  // Rampa: góra jaśniejsza, dół ciemniejszy
  const grad = ctx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, 'rgba(255,255,255,0.11)')
  grad.addColorStop(0.5, 'rgba(255,255,255,0)')
  grad.addColorStop(1, 'rgba(0,0,0,0.30)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // Cienka wewnętrzna rama
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.lineWidth = 5
  ctx.strokeRect(8, 8, W - 16, H - 16)

  ctx.fillStyle = b.kolorNapisu
  ctx.textBaseline = 'middle'

  const uklad = b.uklad ?? 'klasyk'

  if (uklad === 'pasek') {
    // Jedna linia: logo | oferta | detal
    // Trzy kolumny z równymi marginesami — tekst nie może wchodzić na krawędź.
    const marg = 44
    const k1 = W * 0.22
    const k2 = W * 0.58

    ctx.textAlign = 'left'
    dopasujW(ctx, b.firma, k1 - marg - 16, 46, font, marg, H / 2)

    ctx.textAlign = 'center'
    dopasuj(ctx, b.oferta, k2 - k1 - 24, 46, font, H / 2 + 2, (k1 + k2) / 2)

    ctx.textAlign = 'left'
    ctx.globalAlpha = 0.85
    dopasujW(ctx, b.detal ?? '', W - k2 - marg, 26, font, k2, H / 2)
    ctx.globalAlpha = 1
  } else if (uklad === 'big') {
    // Logo małe w rogu, oferta dominuje
    ctx.textAlign = 'left'
    ctx.font = font(30, 900)
    ctx.globalAlpha = 0.72
    ctx.fillText(b.firma, 38, 50)
    ctx.globalAlpha = 1

    ctx.textAlign = 'center'
    // 128 px marginesu z każdej strony — wcześniej tekst dobijał do ramki
    dopasuj(ctx, b.oferta, W - 200, 64, font, H * 0.46, W / 2)

    if (b.detal) {
      // Detal w żółtej plakietce
      const t = b.detal
      ctx.font = font(34, 800)
      const w = ctx.measureText(t).width + 46
      ctx.fillStyle = '#ffd34d'
      rr(ctx, W / 2 - w / 2, H - 104, w, 56, 12)
      ctx.fill()
      ctx.fillStyle = '#1a1010'
      ctx.fillText(t, W / 2, H - 76)
    }
  } else if (uklad === 'kupon') {
    ctx.textAlign = 'left'
    ctx.font = font(44, 900)
    ctx.fillText(b.firma, 38, 56)

    // Biała rabatka z kodem
    ctx.fillStyle = 'rgba(255,255,255,0.95)'
    rr(ctx, 38, H - 150, W - 76, 104, 14)
    ctx.fill()
    // nacięcia jak w kuponie
    ctx.fillStyle = b.kolor
    ctx.beginPath()
    ctx.arc(38, H - 98, 14, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(W - 38, H - 98, 14, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#8a1b14'
    ctx.textAlign = 'center'
    dopasuj(ctx, b.oferta, W - 240, 54, font, H - 116, W / 2)
    ctx.fillStyle = '#5a5650'
    ctx.font = font(22, 700)
    ctx.fillText(b.detal ?? '', W / 2, H - 72)
  } else {
    // klasyk
    ctx.textAlign = 'center'
    ctx.font = font(40, 900)
    ctx.globalAlpha = 0.9
    ctx.fillText(b.firma, W / 2, 58)
    ctx.globalAlpha = 1

    // linia pod logo
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(W * 0.2, 88)
    ctx.lineTo(W * 0.8, 88)
    ctx.stroke()

    ctx.font = font(72, 900)
    dopasuj(ctx, b.oferta, W - 190, 56, font, H * 0.48, W / 2)

    if (b.detal) {
      ctx.globalAlpha = 0.85
      ctx.font = font(28, 700)
      dopasuj(ctx, b.detal, W - 190, 27, font, H - 78, W / 2)
      ctx.globalAlpha = 1
    }
  }

  return c
}

/** Zmniejsza czcionkę, aż tekst zmieści się w szerokości. */
function dopasuj(
  ctx: CanvasRenderingContext2D,
  tekst: string,
  maxSzer: number,
  startRozmiar: number,
  font: (s: number, w?: number) => string,
  y: number,
  srodekX = 320
) {
  let rozmiar = startRozmiar
  ctx.font = font(rozmiar, 900)
  while (ctx.measureText(tekst).width > maxSzer && rozmiar > 18) {
    rozmiar -= 2
    ctx.font = font(rozmiar, 900)
  }
  ctx.fillText(tekst, srodekX, y)
}

/** Dopasowuje tekst zaczynający się od x, tak żeby zmieścił się w maxSzer. */
function dopasujW(
  ctx: CanvasRenderingContext2D,
  tekst: string,
  maxSzer: number,
  startRozmiar: number,
  font: (s: number, w?: number) => string,
  x: number,
  y: number
) {
  let rozmiar = startRozmiar
  ctx.font = font(rozmiar, 900)
  while (ctx.measureText(tekst).width > maxSzer && rozmiar > 18) {
    rozmiar -= 2
    ctx.font = font(rozmiar, 900)
  }
  ctx.fillText(tekst, x, y)
}

/** Zaokrąglony prostokąt. */
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}
