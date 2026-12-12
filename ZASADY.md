# Zasady strony notboring.pl

Decyzje autora. Obowiązują przy każdej zmianie. Wyjątki tylko za jego zgodą.

## 1. Kolor

**Dwa kolory przewodnie:**

| Rola | Token | Wartość |
|---|---|---|
| Papier | `--papier` | `#faf8f5` |
| Pomarańcz | `--pomarancz` | `#ff5722` |

**Dodatki:**

| Rola | Token | Wartość |
|---|---|---|
| Ciepła biel | `--biel` | `#fffdf9` |
| Atrament | `--atrament` | `#1a1a1a` |

Wszystko inne to **mieszanki tych czterech** — żadnych nowych barw:

- `--atrament-80` `#474646` (atrament 80% + papier 20%)
- `--atrament-60` `#6f6e6d` (atrament 62% + papier 38%)
- `--linia` `#dfdddb` (atrament 12% + papier 88%)
- `--papier-ciemny` `#eae9e6` (papier 93% + atrament 7%)
- `--pomarancz-jasny` `#fd8761`, `--pomarancz-blady` `#fcb096`, `--pomarancz-ciemny` `#ba4520`

**Pomarańcz jako tekst** ma dwa warianty czytelności:

- `--pomarancz-duzy` `#f9521e` — duże napisy (kontrast 3,17:1, próg 3,0)
- `--pomarancz-tekst` `#c4471c` — słowa w akapitach (kontrast 4,64:1, próg 4,5)
- `--pomarancz` `#ff5722` — dekoracja: linie, slime, przyciski

**Zasady użycia:**

- papier jest tłem, nigdy „panelem na papierze"
- pomarańcz jest akcentem, nie tłem sekcji
- ciemniejszy papier (`--papier-ciemny`) występuje w hero i w kilku miejscach na stronie
- pojedyncze słowa mogą być pomarańczowe — max jedno na sekcję

## 2. Hero

- tło: `--papier-ciemny` (o kilka tonów ciemniejszy niż reszta strony)
- tekst: atrament + pomarańczowe słowo (`zamierzam`)
- **3D napisu**: twarde warstwy cienia (1–5 px) + dwie rozmyte kopie tekstu pod spodem
  (`::before` blur 2 px, krycie 0,38; `::after` blur 7 px, krycie 0,2)
- nagłówek delikatnie obraca się za kursorem (±4°), poza `prefers-reduced-motion`
- w hero **nie ma obiektu 3D** — tylko papier, typografia i pomarańczowe slime
- slime: 5 plam, ruch zawsze (także przy `prefers-reduced-motion`): morfowanie kształtu,
  pływanie, znikanie, zmiana odcienia w obrębie pomarańczu

## 3. Zakazy

- brak ALL-CAPS, numerowania treści niesekwencyjnej, fioletu, gradientów
- brak podpisów pod obrazkami i siatek kart
- brak nowych kolorów spoza palety
