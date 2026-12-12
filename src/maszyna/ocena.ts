import type { Brief, Kafelek, Rola } from './dane'

/**
 * OCENA — deterministyczna rubryka maszyny.
 *
 * Cztery miary mechaniczne (szablon, slop, konkret, klarowność) plus
 * kreatywność liczona jako NOWOŚĆ × TRAFNOŚĆ. Mnożenie jest celowe:
 * dziwne bez sensu i poprawne bez polotu dają zero, a nie połowę punktów.
 * Wszystko liczone z użytych kafelków — te same słowa zawsze dają ten sam wynik.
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

export interface Redaktor {
  swieze: string[]
  utarte: string[]
  rodziny: string[]
  rdzenTrafiony: number
  adresat: boolean
}

export interface Ocena {
  szablon: number
  slop: number
  konkret: number
  klarownosc: boolean
  nowosc: number
  trafnosc: number
  kreatywnosc: number
  progKreatywnosci: number
  wygrana: boolean
  adnotacje: Adnotacja[]
  wzorce: Wzorzec[]
  redaktor: Redaktor
  werdykt: string
  komentarz: string
  podpowiedz: string
}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)))
const suma = (v: number[]) => v.reduce((a, b) => a + b, 0)

const RODZINY: Rola[] = ['liczba', 'miejsce', 'adresat', 'czasownik', 'rzeczownik']

function rodzinaRoli(rola: Rola): string {
  if (rola === 'liczba') return 'liczba'
  if (rola === 'miejsce') return 'miejsce'
  if (rola === 'adresat') return 'adresat'
  if (rola === 'czasownik') return 'czasownik'
  if (rola === 'rzeczownik') return 'rzeczownik'
  if (rola === 'przymiotnik') return 'przymiotnik'
  return 'spojnik'
}

function wykryjWzorce(tekst: string, kafelki: Kafelek[]): Wzorzec[] {
  const t = tekst.toLowerCase()
  const wzorce: Wzorzec[] = []

  if (/^jak\b/.test(t)) {
    wzorce.push({ nazwa: 'Otwarcie „Jak…" — najkrótsza droga do szablonu', punkty: 14, rodzaj: 'szablon' })
  }
  if (/najlepsz|najwyższ|największ|nr\.? ?1/.test(t)) {
    wzorce.push({ nazwa: 'Superlatyw bez dowodu', punkty: 16, rodzaj: 'szablon' })
  }

  let seria = 0
  for (const kafelek of kafelki) {
    seria = kafelek.rola === 'przymiotnik' ? seria + 1 : 0
    if (seria === 3) {
      wzorce.push({ nazwa: 'Trzy przymiotniki pod rząd', punkty: 8, rodzaj: 'szablon' })
      break
    }
  }

  if (/w dzisiejsz/.test(t)) {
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

function paraJest(wybrane: Kafelek[], para: [string, string]): boolean {
  const ids = new Set(wybrane.map((k) => k.id))
  return ids.has(para[0]) && ids.has(para[1])
}

function opisPary(brief: Brief, para: [string, string]): string {
  const a = brief.kafelki.find((k) => k.id === para[0])?.slowo ?? para[0]
  const b = brief.kafelki.find((k) => k.id === para[1])?.slowo ?? para[1]
  return `${a} + ${b}`
}

function policzNowosc(wybrane: Kafelek[], swieze: string[], utarte: string[], rodziny: string[]): number {
  // Baza jest niska celowo: świeżość trzeba zbudować parą słów, a nie samą poprawnością.
  let punkty = 20

  punkty += Math.min(50, swieze.length * 25)
  punkty -= utarte.length * 15

  if (rodziny.length >= 3) punkty += 20
  else if (rodziny.length === 2) punkty += 8

  if (wybrane.length >= 5 && wybrane.length <= 8) punkty += 10
  if (wybrane.some((k) => k.rola === 'liczba' || k.rola === 'miejsce')) punkty += 10

  return clamp(punkty)
}

function policzTrafnosc(brief: Brief, wybrane: Kafelek[]): { punkty: number; rdzen: number; adresat: boolean } {
  const ids = new Set(wybrane.map((k) => k.id))
  const rdzen = brief.rdzen.filter((id) => ids.has(id)).length
  const adresat = brief.adresaci.some((id) => ids.has(id))

  let punkty = rdzen === 0 ? 0 : rdzen === 1 ? 45 : 70
  if (adresat) punkty += 30

  return { punkty: clamp(punkty), rdzen, adresat }
}

export function ocen(brief: Brief, wybrane: Kafelek[]): Ocena {
  const tekst = wybrane.map((k) => k.slowo).join(' ')
  const wzorce = wykryjWzorce(tekst, wybrane)

  const punktySzablon =
    suma(wybrane.map((k) => k.wagaSzablon ?? 0)) +
    suma(wzorce.filter((w) => w.rodzaj === 'szablon').map((w) => w.punkty))
  const punktySlop =
    suma(wybrane.map((k) => k.wagaSlop ?? 0)) +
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

  // --- kreatywność: nowość × trafność ---
  const swieze = brief.swiezePary.filter((para) => paraJest(wybrane, para)).map((para) => opisPary(brief, para))
  const utarte = brief.utartePary.filter((para) => paraJest(wybrane, para)).map((para) => opisPary(brief, para))
  const rodziny = [...new Set(wybrane.map((k) => rodzinaRoli(k.rola)))].filter((r) => RODZINY.some((x) => rodzinaRoli(x) === r))

  const nowosc = policzNowosc(wybrane, swieze, utarte, rodziny)
  const trafnoscWynik = policzTrafnosc(brief, wybrane)
  const kreatywnosc = clamp((nowosc * trafnoscWynik.punkty) / 100)

  const wygrana =
    szablon <= 30 &&
    slop <= 30 &&
    konkret >= 45 &&
    klarownosc &&
    kreatywnosc >= brief.progKreatywnosci

  const adnotacje: Adnotacja[] = wybrane.map((kafelek) => ({ kafelek, typ: kafelek.typ }))

  return {
    szablon,
    slop,
    konkret,
    klarownosc,
    nowosc,
    trafnosc: trafnoscWynik.punkty,
    kreatywnosc,
    progKreatywnosci: brief.progKreatywnosci,
    wygrana,
    adnotacje,
    wzorce,
    redaktor: {
      swieze,
      utarte,
      rodziny: [...new Set(rodziny)].map(nazwaRodziny),
      rdzenTrafiony: trafnoscWynik.rdzen,
      adresat: trafnoscWynik.adresat,
    },
    werdykt: werdyktDla(wygrana, szablon, slop, klarownosc, kreatywnosc, brief.progKreatywnosci, nowosc, trafnoscWynik.punkty),
    komentarz: komentarzDla(wygrana, szablon, slop, konkret, klarownosc, kreatywnosc, brief.progKreatywnosci, nowosc, trafnoscWynik.punkty, liczbaSlow, maCzasownik),
    podpowiedz: podpowiedzDla(brief, wybrane),
  }
}

function nazwaRodziny(rodzina: string): string {
  const nazwy: Record<string, string> = {
    liczba: 'liczba',
    miejsce: 'miejsce',
    adresat: 'adresat',
    czasownik: 'czasownik',
    rzeczownik: 'rzeczownik',
    przymiotnik: 'przymiotnik',
    spojnik: 'spójnik',
  }
  return nazwy[rodzina] ?? rodzina
}

function werdyktDla(
  wygrana: boolean,
  szablon: number,
  slop: number,
  klarownosc: boolean,
  kreatywnosc: number,
  prog: number,
  nowosc: number,
  trafnosc: number
): string {
  if (wygrana) return 'To nie brzmi jak nagłówek. I nie brzmi jak niczyj inny.'
  if (!klarownosc) return 'Maszyna nie wie, o co chodzi. To nie jest jeszcze nagłówek.'
  if (slop > 45) return 'To brzmi jak tekst, który napisało AI i nikt nie przeczytał do końca.'
  if (szablon > 45) return 'To jest nagłówek. Dosłownie: taki sam jak tysiąc innych.'
  if (trafnosc < 45 && nowosc >= 45) return 'Świeże, ale nie o tym. Maszyna nie wie, czego dotyczy to zdanie.'
  if (nowosc < 45 && trafnosc >= 45) return 'Poprawne, ale przewidywalne. Nikt się nie zatrzyma.'
  if (nowosc < 45 && trafnosc < 45) return 'Ani to o tym, ani to świeże. Maszyna nie ma tu czego oceniać.'
  if (kreatywnosc < prog) return 'Jest pomysł, ale jeszcze nie na tym poziomie trudności.'
  return 'Blisko. Jeszcze jedno słowo do wyrzucenia.'
}

function komentarzDla(
  wygrana: boolean,
  szablon: number,
  slop: number,
  konkret: number,
  klarownosc: boolean,
  kreatywnosc: number,
  prog: number,
  nowosc: number,
  trafnosc: number,
  liczbaSlow: number,
  maCzasownik: boolean
): string {
  if (wygrana) {
    return 'Zdanie mówi, co jest, dla kogo i co z tego wynika — a przy tym łączy rzeczy, których konkurencja nie łączy. To jest ta różnica: nie dziwność, tylko świeżość, która ma sens.'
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
    return 'Masz tu słowa, które mogłaby napisać każda firma w tej kategorii: innowacyjny, najlepszy, dla każdego. One nie kłamią — one nic nie mówią.'
  }
  if (trafnosc < 45) {
    return 'Zdanie jest świeże, ale nie trafia w prawdę tego briefu. Kreatywność to nowość razy trafność — bez drugiego składnika zostaje dziwność.'
  }
  if (nowosc < 45) {
    return 'Wszystko jest poprawne i wszystko jest przewidywalne. Zamień jedną utartą parę słów na coś, czego w tej kategorii się nie mówi.'
  }
  if (konkret < 45) {
    return 'Kierunek jest dobry, ale konkretu za mało. Jedna liczba albo jedno miejsce robi więcej niż trzy przymiotniki.'
  }
  if (kreatywnosc < prog) {
    return `Kreatywność ${kreatywnosc}/100 przy progu ${prog} dla tego poziomu. Dodaj jedną świeżą parę słów albo traf w rdzeń briefu mocniej.`
  }
  return 'Blisko. Zmniejsz wskaźnik szablonu — wystarczy wyrzucić jedno ozdobne słowo.'
}

function podpowiedzDla(brief: Brief, wybrane: Kafelek[]): string {
  const konkret = brief.kafelki.filter((k) => k.typ === 'konkret').slice(0, 3).map((k) => `„${k.slowo}"`)
  const uzyte = new Set(wybrane.map((k) => k.id))
  const brakuje = brief.kafelki.find((k) => k.typ === 'konkret' && !uzyte.has(k.id))
  if (brakuje) return `Maszyna podpowiada: w tym briefie najmocniejsze są konkretne kawałki — ${konkret.join(', ')}.`
  return 'Maszyna podpowiada: wyrzuć wszystko, co mógłby napisać konkurent, i zostaw tylko to, co jest prawdą.'
}
