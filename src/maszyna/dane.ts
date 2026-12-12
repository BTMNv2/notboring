/**
 * DANE MASZYNY — briefy, tacki słów i wagi.
 *
 * Każdy kafelek ma typ (szablon / slop / konkret / neutral), rolę gramatyczną
 * i wagi. Wagi są jawne, bo ocena ma być przewidywalna i uzasadniona per słowo
 * (rubryka jawna przed grą).
 */

export type TypKafelka = 'szablon' | 'slop' | 'konkret' | 'neutral'

export type Rola =
  | 'czasownik'
  | 'rzeczownik'
  | 'liczba'
  | 'miejsce'
  | 'adresat'
  | 'spojnik'
  | 'przymiotnik'

export interface Kafelek {
  id: string
  slowo: string
  typ: TypKafelka
  rola: Rola
  wagaSzablon?: number
  wagaSlop?: number
  wagaKonkret?: number
}

export interface Brief {
  id: string
  numer: number
  klient: string
  produkt: string
  adresat: string
  prawda: string
  trudnosc: string
  /** Próg kreatywności: łatwy 45, średni 52, trudny 60. */
  progKreatywnosci: number
  /** Kafelki niosące „jedną prawdę" briefu — bez nich kreatywność = 0. */
  rdzen: string[]
  /** Kafelki wskazujące, dla kogo jest oferta. */
  adresaci: string[]
  /** Pary słów, które widziałem w co drugiej kampanii w tej kategorii. */
  utartePary: [string, string][]
  /** Pary rzadkie i sensowne — to jest świeżość. */
  swiezePary: [string, string][]
  kafelki: Kafelek[]
}

const k = (
  id: string,
  slowo: string,
  typ: TypKafelka,
  rola: Rola,
  wagi: { s?: number; ai?: number; kon?: number } = {}
): Kafelek => ({
  id,
  slowo,
  typ,
  rola,
  wagaSzablon: wagi.s ?? 0,
  wagaSlop: wagi.ai ?? 0,
  wagaKonkret: wagi.kon ?? 0,
})

export const BRIEFY: Brief[] = [
  {
    id: 'piekarnia',
    numer: 1,
    klient: 'Piekarnia na Mokotowie',
    produkt: 'chleb na zakwasie, pieczony 18 godzin',
    adresat: 'ludzie z okolicy, którzy kupują chleb codziennie',
    prawda: 'Zakwas robi się 18 godzin. Nie da się tego przyspieszyć.',
    trudnosc: 'łatwy',
    progKreatywnosci: 45,
    rdzen: ['p2', 'p3'],
    adresaci: ['p4', 'p7'],
    utartePary: [
      ['p12', 'p1'],
      ['p15', 'p1'],
      ['p11', 'p17'],
    ],
    swiezePary: [
      ['p3', 'p4'],
      ['p2', 'p8'],
    ],
    kafelki: [
      k('p1', 'chleb', 'konkret', 'rzeczownik', { kon: 5 }),
      k('p2', 'na zakwasie', 'konkret', 'rzeczownik', { kon: 12 }),
      k('p3', '18 godzin', 'konkret', 'liczba', { kon: 16 }),
      k('p4', 'Mokotów', 'konkret', 'miejsce', { kon: 14 }),
      k('p5', 'od 1998 roku', 'konkret', 'liczba', { kon: 12 }),
      k('p6', 'pieczemy', 'neutral', 'czasownik'),
      k('p7', 'codziennie', 'konkret', 'liczba', { kon: 6 }),
      k('p8', 'o szóstej rano', 'konkret', 'liczba', { kon: 10 }),
      k('p9', 'u nas', 'neutral', 'spojnik'),
      k('p10', 'i', 'neutral', 'spojnik'),
      k('p11', 'Innowacyjna', 'szablon', 'przymiotnik', { s: 14 }),
      k('p12', 'tradycyjna', 'szablon', 'przymiotnik', { s: 10 }),
      k('p13', 'najlepszy', 'szablon', 'przymiotnik', { s: 16 }),
      k('p14', 'wyjątkowy', 'szablon', 'przymiotnik', { s: 12 }),
      k('p15', 'prawdziwa pasja', 'szablon', 'rzeczownik', { s: 14 }),
      k('p16', 'dla każdego', 'szablon', 'adresat', { s: 14 }),
      k('p17', 'niepowtarzalny smak', 'szablon', 'rzeczownik', { s: 12 }),
      k('p18', 'w dzisiejszych czasach', 'slop', 'spojnik', { ai: 18 }),
      k('p19', 'nie tylko chleb, ale także', 'slop', 'spojnik', { ai: 14 }),
      k('p20', 'kompleksowa oferta', 'slop', 'rzeczownik', { ai: 14 }),
      k('p21', 'podnieś na wyższy poziom', 'slop', 'czasownik', { ai: 16 }),
      k('p22', 'który', 'szablon', 'spojnik', { s: 7 }),
    ],
  },
  {
    id: 'fizjoterapia',
    numer: 2,
    klient: 'Gabinet fizjoterapii na Woli',
    produkt: 'terapia kolana po urazie, 45 minut',
    adresat: 'osoby po skręceniu lub operacji kolana',
    prawda: 'Pierwsza wizyta to badanie i plan, nie masaż.',
    trudnosc: 'średni',
    progKreatywnosci: 52,
    rdzen: ['f2', 'f5'],
    adresaci: ['f2', 'f8'],
    utartePary: [
      ['f11', 'f12'],
      ['f12', 'f16'],
      ['f13', 'f11'],
    ],
    swiezePary: [
      ['f5', 'f3'],
      ['f8', 'f4'],
    ],
    kafelki: [
      k('f1', 'fizjoterapia', 'konkret', 'rzeczownik', { kon: 6 }),
      k('f2', 'po urazie kolana', 'konkret', 'adresat', { kon: 14 }),
      k('f3', '45 minut', 'konkret', 'liczba', { kon: 14 }),
      k('f4', 'na Woli', 'konkret', 'miejsce', { kon: 12 }),
      k('f5', 'badanie i plan', 'konkret', 'rzeczownik', { kon: 12 }),
      k('f6', 'przyjmujemy', 'neutral', 'czasownik'),
      k('f7', 'w poniedziałki', 'konkret', 'liczba', { kon: 8 }),
      k('f8', 'bez skierowania', 'konkret', 'adresat', { kon: 10 }),
      k('f9', 'i', 'neutral', 'spojnik'),
      k('f10', 'u nas', 'neutral', 'spojnik'),
      k('f11', 'kompleksowa terapia', 'szablon', 'rzeczownik', { s: 14 }),
      k('f12', 'indywidualne podejście', 'szablon', 'rzeczownik', { s: 14 }),
      k('f13', 'holistyczne', 'szablon', 'przymiotnik', { s: 14 }),
      k('f14', 'certyfikowany specjalista', 'szablon', 'rzeczownik', { s: 10 }),
      k('f15', 'najlepszy w Warszawie', 'szablon', 'przymiotnik', { s: 16 }),
      k('f16', 'dla każdego', 'szablon', 'adresat', { s: 14 }),
      k('f17', 'w dzisiejszym zabieganym świecie', 'slop', 'spojnik', { ai: 20 }),
      k('f18', 'nie tylko leczy, ale też', 'slop', 'spojnik', { ai: 14 }),
      k('f19', 'kompleksowe rozwiązania', 'slop', 'rzeczownik', { ai: 16 }),
      k('f20', 'innowacyjne metody', 'slop', 'rzeczownik', { ai: 14 }),
      k('f21', 'zadbaj o siebie', 'slop', 'czasownik', { ai: 12 }),
    ],
  },
  {
    id: 'bhp',
    numer: 3,
    klient: 'Firma szkoleniowa',
    produkt: 'szkolenie BHP online, 2 godziny, certyfikat',
    adresat: 'firmy, które muszą przeszkolić pracowników',
    prawda: 'Szkolenie trwa 2 godziny i kończy się certyfikatem. Nic więcej.',
    trudnosc: 'trudny',
    progKreatywnosci: 60,
    rdzen: ['b3', 'b4'],
    adresaci: ['b6', 'b5'],
    utartePary: [
      ['b11', 'b13'],
      ['b12', 'b14'],
      ['b19', 'b20'],
    ],
    swiezePary: [
      ['b3', 'b6'],
      ['b4', 'b7'],
    ],
    kafelki: [
      k('b1', 'szkolenie BHP', 'konkret', 'rzeczownik', { kon: 8 }),
      k('b2', 'online', 'konkret', 'rzeczownik', { kon: 8 }),
      k('b3', '2 godziny', 'konkret', 'liczba', { kon: 14 }),
      k('b4', 'certyfikat', 'konkret', 'rzeczownik', { kon: 10 }),
      k('b5', 'dla 200 osób', 'konkret', 'liczba', { kon: 12 }),
      k('b6', 'bez wyjazdu', 'konkret', 'adresat', { kon: 10 }),
      k('b7', 'w piątek', 'konkret', 'liczba', { kon: 8 }),
      k('b8', 'przeprowadzamy', 'neutral', 'czasownik'),
      k('b9', 'i', 'neutral', 'spojnik'),
      k('b10', 'u was', 'neutral', 'spojnik'),
      k('b11', 'kompleksowe szkolenia', 'szablon', 'rzeczownik', { s: 16 }),
      k('b12', 'najwyższa jakość', 'szablon', 'rzeczownik', { s: 16 }),
      k('b13', 'profesjonalne podejście', 'szablon', 'rzeczownik', { s: 12 }),
      k('b14', 'lider rynku', 'szablon', 'rzeczownik', { s: 14 }),
      k('b15', 'innowacyjna platforma', 'szablon', 'rzeczownik', { s: 14 }),
      k('b16', 'dla każdego pracownika', 'szablon', 'adresat', { s: 12 }),
      k('b17', 'w dynamicznie zmieniającym się świecie', 'slop', 'spojnik', { ai: 20 }),
      k('b18', 'nie tylko szkolenie, to doświadczenie', 'slop', 'rzeczownik', { ai: 16 }),
      k('b19', 'synergia wiedzy i praktyki', 'slop', 'rzeczownik', { ai: 18 }),
      k('b20', 'kompleksowe wsparcie', 'slop', 'rzeczownik', { ai: 14 }),
      k('b21', 'podnosimy kompetencje', 'slop', 'czasownik', { ai: 12 }),
    ],
  },
]
