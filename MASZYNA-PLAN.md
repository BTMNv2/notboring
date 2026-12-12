# MASZYNA — mechanika i system ocen

Podstrona `/maszyna/`, wejście z sekcji „Maszyna" na stronie głównej.
Cel marketingowy: w 90 sekund dowieść tezy strony — że łatwość i schematyczność
to to samo — i dać graczowi „aha" na własnym nagłówku.

## Research, na którym to stoi

- Analizatory nagłówków (CoSchedule i podobne) oceniają: balans słów
  (pospolite / niepospolite / emocjonalne / power words), długość, typ nagłówka,
  sentencję, klarowność. Punktacja 0–100 z progami 70/50.
- Publiczne formuły „AI slop score" liczą: znaczniki frazowe (+14 za frazę),
  karę za abstrakcję (+14, gdy 12+ słów bez liczby/czasu/miejsca), karę za
  dystans do czytelnika (+10, gdy 25+ słów bez „ty"), ulgę za konkret (−18).
- Badania nad rubrykami: ocena jest sprawiedliwa i wciągająca, gdy kryteria są
  **jawne przed zadaniem**, oparte na dowodach, a nie na wrażeniu; rubryka ma
  zostawiać miejsce na kilka poprawnych odpowiedzi.
- Grywalizacja działa, gdy jest **jeden cel, jedna mechanika, natychmiastowa
  pętla feedbacku** i krótka sesja; długie flow obniżają ukończenia.

Wniosek: **nie robimy kolejnego analizatora nagłówków**. Robimy maszynę, która
mierzy, jak bardzo nagłówek brzmi jak nagłówek — i wygrywa się, schodząc z tym
wskaźnikiem nisko, przy zachowanej klarowności. Ocena jest jawna (rubryka przed
grą), deterministyczna i uzasadniona per słowo.

## Pętla gry

1. **Brief** (fikcyjny klient): kto, co, dla kogo, jedna prawda.
2. **Tacka słów** — kafelki w czterech typach: `szablon`, `ai-slop`, `konkret`,
   `neutral` (+ czasowniki). Klik dodaje do nagłówka, klik na nagłówku usuwa.
3. **„Sprawdź"** — maszyna drukuje nagłówek z korektą i pokazuje cztery metry.
4. **Werdykt + komentarz** (głos autora), adnotacje per słowo, wzorce wykryte
   w zdaniu.
5. **Jeszcze raz / następny brief**. Po trzech briefach — **werdykt końcowy**
   i protokół do skopiowania.

## Miary (rubryka jawna)

| Miara | Znaczenie | Cel |
|---|---|---|
| **Szablon** 0–100 | ile w nagłówku jest słów i wzorców, które ma każda kampania | ≤ 30 |
| **AI-slop** 0–100 | frazy typowe dla masowego, nieprzemyślanego tekstu | ≤ 30 |
| **Konkret** 0–100 | liczba, miejsce, czas, adresat, nazwa | ≥ 45 |
| **Klarowność** tak/nie | 3–12 słów, jest czasownik i konkret, brak frazy slopowej | tak |

**Wygrana rundy:** szablon ≤ 30 **i** slop ≤ 30 **i** konkret ≥ 45 **i** klarowność.

### Punktacja (deterministyczna)

Każdy kafelek ma wagi: `szablon`, `slop`, `konkret`. Sumujemy po użytych, dodajemy
bonusy za wzorce w zdaniu, potem skalujemy:

```
szablon   = clamp(0..100, round(1.4  * (Σ szablon + wzorceSzablon)))
slop      = clamp(0..100, round(1.6  * (Σ slop    + wzorceSlop)))
konkret   = clamp(0..100, round(1.2  * (Σ konkret + bonusyKonkret)))
```

- `wzorceSzablon`: start od „Jak" (+14), „który/która" (+7), superlatyw (+16),
  „dla każdego" (+14), trzy przymiotniki pod rząd (+8).
- `wzorceSlop`: „w dzisiejszych czasach" (+20), „nie tylko … ale także" (+14),
  „podnieść na wyższy poziom" (+18), „kompleksowe rozwiązania" (+16).
- `bonusyKonkret`: liczba (+10), miejsce (+8), adresat (+8), godzina/czas (+8).

Komentarz maszyny do każdego wyniku jest napisany ręcznie dla przedziałów,
nie generowany — to głos autora.

## Rundy

1. **Piekarnia** (łatwa): konkretów jest dużo, szablonów też — gracz uczy się,
   że wystarczy przestać ozdabiać.
2. **Fizjoterapia** (średnia): kategoria pełna fraz „kompleksowa terapia",
   „indywidualne podejście"; trzeba wybrać jedną prawdę.
3. **Szkolenie BHP online** (trudna, B2B): presja na korporacyjny język,
   najwięcej slopu na tacy — i tu pojawia się wątek „typowy tekst z AI".

## Engagement

- rubryka dostępna **przed** grą („podejrzyj arkusz ocen"),
- natychmiastowy wynik, animacja drukarki (respektuje `prefers-reduced-motion`),
- metry animowane tylko raz po sprawdzeniu (bez migotania przy klikaniu),
- adnotacje per słowo: przekreślenia szablonów, pomarańczowe podkreślenia slopu,
- „prawie" zamiast „przegrałeś": wynik zawsze kończy się konkretną wskazówką,
- protokół do skopiowania (bez maila, bez zapisu — spójne z „manifest, nie oferta"),
- najlepszy wynik per brief trzymany w `localStorage` (bez wysyłania gdziekolwiek).

## Dostępność i technika

- jedno wejście Vite `/maszyna/` (jak `/akta/`), brak nowych zależności,
- klikanie zamiast drag & drop, pełna obsługa klawiatury, `aria-live` na wynik,
- brak canvasu, zero nowych kolorów (tokeny: papier, atrament, pomarańcz, biel),
- stany fokusa, kontrast, mobile 390 px bez poziomego przewijania.

## Stan wdrożenia (2026-12-12)

Zaimplementowane: `/maszyna/` jako osobne wejście Vite, trzy briefy, tacka 21–22 kafelków,
rubryka jawna, trzy metry + klarowność, adnotacje per słowo, wykrywanie wzorców,
protokół do skopiowania, najlepsze wyniki w `localStorage`, werdykt po trzech briefach.
Sekcja „Maszyna" na stronie głównej linkuje do podstrony (`./maszyna/`).

Pliki: `maszyna/index.html`, `src/maszyna/main.tsx`, `src/maszyna/dane.ts`,
`src/maszyna/ocena.ts`, `src/components/Maszyna.tsx`, `src/components/maszyna.css`.
