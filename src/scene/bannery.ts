/**
 * Fikcyjne firmy i ich oferty — treść bannerów.
 *
 * To ma przypominać prawdziwe miasto reklam: każdy banner należy do innej
 * firmy, każda firma krzyczy coś innego, wszystkie krzyczą razem.
 * Nazwy i oferty są celowo banale — to jest pointa.
 */

export interface Banner {
  /** Nazwa firmy — logo. */
  firma: string
  /** Oferta — główny krzyk. */
  oferta: string
  /** Dodatek: cena, warunek, kod. */
  detal?: string
  /** Kolor główny — paleta reklamowa. */
  kolor: string
  /** Kolor napisu — kontrast do tła. */
  kolorNapisu: string
  /** Rodzaj układu banneru. */
  uklad?: 'klasyk' | 'big' | 'kupon' | 'pasek'
  /** Animacja (dodawana w Billboard.tsx). */
  animacja?: 'puls' | 'przesuw' | 'błysk'
}

const KOLORY = ['#c0281f', '#d13a24', '#a81e1e', '#e04a1f', '#b92b2b', '#e83f2a']

export const BANERY: Banner[] = [
  // --- Wielkie sklepy ---
  { firma: 'NOVA', oferta: 'WYPRZEDAŻ', detal: 'do -70%', kolor: KOLORY[0], kolorNapisu: '#fff', uklad: 'big', animacja: 'puls' },
  { firma: 'PIXA', oferta: '2 W CENIE 1', detal: 'wszystkie modele', kolor: KOLORY[1], kolorNapisu: '#fff', uklad: 'klasyk' },
  { firma: 'KLO', oferta: 'TYLKO DZIŚ', detal: 'ostatnie sztuki', kolor: KOLORY[2], kolorNapisu: '#ffe9a8', uklad: 'klasyk', animacja: 'błysk' },
  { firma: 'SALE.CITY', oferta: '-50%', detal: 'na wszystko', kolor: KOLORY[3], kolorNapisu: '#fff', uklad: 'big', animacja: 'puls' },
  { firma: 'MAXI', oferta: 'NOWOŚĆ!', detal: 'już w sklepach', kolor: KOLORY[4], kolorNapisu: '#fff', uklad: 'klasyk' },
  { firma: 'TYTAN', oferta: 'HIT', detal: 'bestseller miesiąca', kolor: KOLORY[5], kolorNapisu: '#fff', uklad: 'pasek' },

  // --- Kurierzy i telefony ---
  { firma: 'TELER', oferta: 'GRATIS', detal: 'dostawa od 0 zł', kolor: KOLORY[1], kolorNapisu: '#fff', uklad: 'pasek', animacja: 'przesuw' },
  { firma: 'DIREKT', oferta: '1+1 GRATIS', detal: 'kod: PROMO12', kolor: KOLORY[3], kolorNapisu: '#fff', uklad: 'kupon' },
  { firma: 'KOM', oferta: 'NIELIMITOWANY', detal: 'wszystko w cenie', kolor: KOLORY[0], kolorNapisu: '#fff', uklad: 'klasyk' },

  // --- Moda i kosmetyki ---
  { firma: 'MODA+', oferta: 'NOWA KOLEKCJA', detal: 'już dostępna', kolor: KOLORY[2], kolorNapisu: '#fff', uklad: 'big' },
  { firma: 'BLASK', oferta: '-30%', detal: 'tylko online', kolor: KOLORY[4], kolorNapisu: '#ffe9a8', uklad: 'klasyk', animacja: 'błysk' },
  { firma: 'STYL', oferta: 'WYPRZEDAŻ', detal: 'ostanie dni', kolor: KOLORY[5], kolorNapisu: '#fff', uklad: 'pasek' },

  // --- Jedzenie i dom ---
  { firma: 'SMAK', oferta: '2 PIZZE', detal: 'w cenie 1', kolor: KOLORY[0], kolorNapisu: '#fff', uklad: 'klasyk', animacja: 'puls' },
  { firma: 'DOM', oferta: 'NOWOŚĆ', detal: 'do wyczerpania', kolor: KOLORY[2], kolorNapisu: '#fff', uklad: 'pasek' },
  { firma: 'VIT', oferta: 'OKAZJA', detal: 'pakiet 3+1', kolor: KOLORY[1], kolorNapisu: '#fff', uklad: 'kupon' },

  // --- Usługi ---
  { firma: 'FINAN', oferta: '0% PROWIZJI', detal: 'przez 3 miesiące', kolor: KOLORY[3], kolorNapisu: '#fff', uklad: 'klasyk', animacja: 'błysk' },
  { firma: 'RATE', oferta: 'LINIA', detal: 'ZADZWOŃ TERAZ', kolor: KOLORY[4], kolorNapisu: '#fff', uklad: 'pasek', animacja: 'przesuw' },
  { firma: 'AUTO', oferta: 'TESTUJ', detal: 'przez 30 dni', kolor: KOLORY[5], kolorNapisu: '#fff', uklad: 'klasyk' },
  { firma: 'MED', oferta: 'PAKIET', detal: 'badań w cenie', kolor: KOLORY[0], kolorNapisu: '#fff', uklad: 'klasyk' },
  { firma: 'TRAVEL', oferta: 'LAST MINUTE', detal: 'leć już jutro', kolor: KOLORY[1], kolorNapisu: '#fff', uklad: 'big', animacja: 'przesuw' },
]

/** Prosty wybór barnu wg indeksu. */
export function bannerDla(i: number): Banner {
  return BANERY[i % BANERY.length]
}
