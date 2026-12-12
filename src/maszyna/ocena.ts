import type { Brief, Kafelek } from './dane'

/**
 * OCENA — deterministyczna rubryka maszyny.
 *
 * Wszystko liczone z użytych kafelków i wzorców w zdaniu: te same słowa
 * w tej samej kolejności zawsze dają ten sam wynik. Żadnych losowań.
 */

export interface Wzorzec {
  nazwa: string
  punkty: number
  rodzaj: 'szablon' | 'slop'
}

export interface Adnotacja {
  kafelek: Kafelek
  typ: 'szablon' | 'slop' | 'konkret' | 'neutral'
}

export interface Ocena {
  szablon: number
  slop: number
  konkret: number
  klarownosc: boolean
  wygrana: boolean
  adnotacje: Adnotacja[]
  wzorce: Wzorzec[]
  werdykt: string
  komentarz: string
  podpowiedz: string
}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)))
const suma = (v: number[]) => v.reduce((a, b) => a + b, 0)

function wykryjWzorce(tekst: string, kafelki: Kafelek[]): Wzorzec[] {
  const t = tekst.toLowerCase()
  const wzorce: Wzorzec[] = []

  if (/^jak\b/.test(t)) {
    wzorce.push({ nazwa: 'Otwarcie „Jak…" — najkrótsza droga do szablonu', punkty: 14, rodzaj: 'szablon' })
  }
  if (/najlepsz|najwyższ|największ|nr\.? ?1/.test(t)) {
    wzorce.push({ nazwa: 'Superlatyw bez dowodu', punkty: 16, rodzaj: 'szablon' })
  }

  // trzy przymiotniki pod rząd — klasyczny „potrójny ozdobnik"
  let seria = 0
  for (const kafelek of kafelki) {
    seria = kafelek.rola === 'przymiotnik' ? seria + 1 : 0
    if (seria === 3) {
      wzorce.push({ nazwa: 'Trzy przymiotniki pod rząd', punkty: 8, rodzaj: 'szablon' })
      break
    }
  }

  if (/w dzisiejsz|w dzisiejszym/.test(t)) {
    wzorce.push({ nazwa: '„W dzisiejszych czasach…" — wstęp, który nic nie mówi', punkty: 20, rodzaj: 'slop' })
  }
  if (/nie tylko/.test(t)) {
    wzorce.push({ nazwa: 'Figura „nie tylko X, ale także Y"', punkty: 14, rodzaj: 'slop' })
  }
  if (/wyższy poziom|podnosimy|podnieś/.test(t)) {
    wzorce.push({ nazwa: '„Podnieś na wyższy poziom" — fraza bez treści', punkty: 18, rodzaj: 'slop' })
  }
  if (/kompleksow/.test(t)) {
    wzorce.push({ nazwa: '„Kompleksowy" — słowo, które udaje, że coś opisuje', punkty: 16, rodzaj: 'slop' })
  }

  return wzorce
}

export function ocen(brief: Brief, wybrane: Kafelek[]): Ocena {
  const tekst = wybrane.map((k) => k.slowo).join(' ')
  const wzorce = wykryjWzorce(tekst, wybrane)

  const punktySzablon = suma(wybrane.map((k) => k.wagaSzablon ?? 0)) +
    suma(wzorce.filter((w) => w.rodzaj === 'szablon').map((w) => w.punkty))
  const punktySlop = suma(wybrane.map((k) => k.wagaSlop ?? 0)) +
    suma(wzorce.filter((w) => w.rodzaj === 'slop').map((w) => w.punkty))

  const bonusyKonkret =
    (wybrane.some((k) => k.rola === 'liczba') ? 10 : 0) +
    (wybrane.some((k) => k.rola === 'miejsce') ? 8 : 0) +
    (wybrane.some((k) => k.rola === 'adresat') ? 8 : 0)
  const punktyKonkret = suma(wybrane.map((k) => k.wagaKonkret ?? 0)) + bonusyKonkret

  const szablon = clamp(punktySzablon * 1.4)
  const slop = clamp(punktySlop * 1.6)
  const konkret = clamp(punktyKonkret * 1.2)

  const liczbaSlow = wybrane.length
  const maCzasownik = wybrane.some((k) => k.rola === 'czasownik')
  const maKonkret = wybrane.some((k) => k.typ === 'konkret')
  const maSlop = wybrane.some((k) => k.typ === 'slop')
  const klarownosc = liczbaSlow >= 3 && liczbaSlow <= 12 && maCzasownik && maKonkret && !maSlop

  const wygrana = szablon <= 30 && slop <= 30 && konkret >= 45 && klarownosc

  const adnotacje: Adnotacja[] = wybrane.map((kafelek) => ({ kafelek, typ: kafelek.typ }))

  return {
    szablon,
    slop,
    konkret,
    klarownosc,
    wygrana,
    adnotacje,
    wzorce,
    werdykt: werdyktDla(wygrana, szablon, slop, klarownosc),
    komentarz: komentarzDla(wygrana, szablon, slop, konkret, klarownosc, liczbaSlow, maCzasownik),
    podpowiedz: podpowiedzDla(brief, wybrane),
  }
}

function werdyktDla(wygrana: boolean, szablon: number, slop: number, klarownosc: boolean): string {
  if (wygrana) return 'To nie brzmi jak nagłówek. Dobrze.'
  if (!klarownosc) return 'Maszyna nie wie, o co chodzi. To nie jest jeszcze nagłówek.'
  if (slop > 45) return 'To brzmi jak tekst, który napisało AI i nikt nie przeczytał do końca.'
  if (szablon <= 45) return 'Prawie. Zostały dwa słowa, które nic nie wnoszą.'
  return 'To jest nagłówek. Dosłownie: taki sam jak tysiąc innych.'
}

function komentarzDla(
  wygrana: boolean,
  szablon: number,
  slop: number,
  konkret: number,
  klarownosc: boolean,
  liczbaSlow: number,
  maCzasownik: boolean
): string {
  if (wygrana) {
    return 'Zdanie mówi, co jest, dla kogo i co z tego wynika — bez ozdabiania. Dokładnie tak wygląda nagłówek, którego nikt nie nazwie „nagłówkiem".'
  }
  if (!klarownosc) {
    if (!maCzasownik) return 'Brakuje czasownika. Nagłówek bez orzeczenia to plakat, nie zdanie — czytelnik nie wie, kto co robi.'
    if (liczbaSlow > 12) return 'Za długie. Powyżej dwunastu słów przestajesz pisać nagłówek, zaczynasz pisać akapit.'
    if (liczbaSlow < 3) return 'Za krótkie, żeby cokolwiek przekazać. Maszyna potrzebuje co najmniej trzech słów i jednego konkretu.'
    return 'Brak konkretu: liczby, miejsca, czasu albo adresata. Bez tego zdanie może dotyczyć wszystkiego, czyli niczego.'
  }
  if (slop > 45) {
    return 'Frazy w rodzaju „w dzisiejszych czasach" albo „kompleksowe rozwiązania" są tak zużyte, że czytelnik ich nie widzi — i Ciebie też nie. Wytnij je i powiedz to samo jednym zdaniem.'
  }
  if (szablon > 45) {
    return 'Masz tu słowa, które mogłaby napisać każda firma w tej kategorii: innowacyjny, najlepszy, dla każdego. One nie kłamią — one nic nie mówią. Zostaw to, czego konkurencja nie może skopiować.'
  }
  if (konkret < 45) {
    return 'Kierunek jest dobry, ale konkretu za mało. Jedna liczba albo jedno miejsce robi więcej niż trzy przymiotniki.'
  }
  return 'Blisko. Zmniejsz jeszcze wskaźnik szablonu — wystarczy wyrzucić jedno ozdobne słowo, a wynik wejdzie w normę.'
}

function podpowiedzDla(brief: Brief, wybrane: Kafelek[]): string {
  const konkret = brief.kafelki.filter((k) => k.typ === 'konkret').slice(0, 3).map((k) => `„${k.slowo}"`)
  const uzyte = new Set(wybrane.map((k) => k.id))
  const brakuje = brief.kafelki.find((k) => k.typ === 'konkret' && !uzyte.has(k.id))
  if (brakuje) return `Maszyna podpowiada: w tym briefie najmocniejsze są konkretne kawałki — ${konkret.join(', ')}.`
  return 'Maszyna podpowiada: wyrzuć wszystko, co mógłby napisać konkurent, i zostaw tylko to, co jest prawdą.'
}
