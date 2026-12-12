# Prompt do przekazania innemu AI — notboring.pl

Skopiuj całość poniżej do innego asystenta. Zawiera kontekst, zasady, stan kodu,
listę rzeczy do naprawy i sposób weryfikacji.

---

## Rola

Jesteś frontend developerem i projektantem. Pracujesz nad prywatną stroną
osobistą polskiego marketera z ~20-letnim doświadczeniem. Strona ma być
„manifestem, nie ofertą" — opowiada, dlaczego większość komunikacji w branży
jest nudna. Ton: luźny, sceptyczny, bez korporacyjnego zadęcia.

**Adresy:**
- produkcja: https://notboring.pl/
- podstrona: https://notboring.pl/akta/
- repo: https://github.com/BTMNv2/notboring (branch `main`)
- kopia na GitHub Pages: https://btmnv2.github.io/notboring/

## Język strony

**Strona jest po polsku.** Wszystkie teksty merytoryczne, nagłówki, dopiski i
komunikaty są w języku polskim. `index.html` i `akta/index.html` mają
`<html lang="pl">`. Kod (nazwy zmiennych, funkcji, komentarze techniczne) jest
mieszany: polskie nazwy domenowe (`Nitka`, `Tunel`, `akta`), angielskie API.
Jeden plik, `public/tunel/tunel.html`, ma `lang="en"` — to kompozycja wideo w
iframe, bez widocznego tekstu dla użytkownika.

## Stack

- **React 18 + Vite 6 + TypeScript**, bez frameworka UI, bez Tailwind, bez CSS-in-JS
- **Lenis** — wygładzanie scrolla (`src/lib/useLenis.ts`)
- **bez three.js / bez WebGL** — scena 3D została usunięta; nie ma żadnego canvasu
  w głównej stronie
- tunel: osobny plik HTML (blok HyperFrames `gallery-tunnel`) w `public/tunel/`,
  osadzony w `<iframe>` i sterowany scrollem przez `seek()` (ten sam origin)
- podstrona Akt: osobne wejście Vite (`akta/index.html`), MPA

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # tsc -b && vite build → dist/
```

## CSS — jak jest zorganizowany

**Czysty CSS w plikach, bez preprocesora, bez PostCSS config, bez Tailwind.**

| Plik | Linie | Rola |
|---|---|---|
| `src/styles.css` | ~1235 | cały system: tokeny, layout, hero, sekcje, arkusz, spis treści |
| `src/components/nitka.css` | 12 | pozycjonowanie nitki (SVG) |
| `src/components/tunel.css` | 44 | ramka iframe tunelu |
| `public/tunel/tunel.html` | ~470 | **własny CSS wewnątrz kompozycji** + zmienne (`--palette`, `--backdrop`, `--edgecolor`, `--speed`, `--fill`, `--imagemix`) — to nie jest część arkusza |

W `styles.css` na górze są **tokeny** (`:root`) — cała paleta i wymiary:

```css
--papier: #faf8f5;        /* kolor przewodni 1 */
--pomarancz: #ff5722;     /* kolor przewodni 2 */
--biel: #fffdf9;          /* dodatek: ciepła biel */
--atrament: #1a1a1a;      /* dodatek: atrament */

/* mieszanki tych czterech — nic poza nimi */
--atrament-80: #474646;
--atrament-60: #6f6e6d;
--linia: #dfdddb;
--papier-ciemny: #e9e3dd;
--pomarancz-jasny: #fd8761;
--pomarancz-blady: #fcb096;
--pomarancz-ciemny: #ba4520;
--pomarancz-duzy: #f9521e;   /* pomarańcz dla dużego tekstu: 3,17:1 */
--pomarancz-tekst: #c4471c;  /* pomarańcz dla małego tekstu: 4,64:1 */
--ziarno-papieru: url("data:image/svg+xml,..."); /* faktura papieru (feTurbulence) */
```

Wykorzystywane techniki CSS: custom properties, `clamp()`, CSS Grid 12-kolumnowy,
`background-blend-mode: multiply`, `mask-image`, data-URI SVG (ziarno),
animacje `border-radius` (slime), `mix-blend-mode` (nie w hero), `:focus-visible`,
`prefers-reduced-motion`.

## Zasady projektowe (obowiązkowe)

**Kolor:** dwa przewodnie — papier i pomarańcz. Dodatki — ciepła biel i atrament.
Wszystko inne to mieszanki tych czterech. **Wyjątki tylko za zgodą właściciela.**

**Zakazy:** fiolet, ALL-CAPS, numerowanie treści niesekwencyjnej, gradienty w hero,
siatki kart, podpisy pod obrazkami, wycentrowanie wszystkiego.

**Typografia:** `'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif`.

**Dostępność:** tekst ≥ 4,5:1; pomarańcz nie może być kolorem małego tekstu w
wersji `#ff5722` (2,98:1) — dlatego są dwa warianty.

## Struktura strony (React, jedna strona + /akta/)

```
App.tsx
├── <Nitka />              # SVG: nitka rysowana scrollem, przez całą stronę
├── <nav class="spis">     # fixed spis treści na lewym marginesie
└── <main class="layer">
    ├── section.hero                   # „Nie zamierzam cię nudzić"
    ├── #teza       .arkusz            # Po co kolejna strona
    ├── #reguly     .arkusz            # Rzeczy, które powtarzam
    ├── #akta       .arkusz            # zajawka case study + link do /akta/
    ├── #tunel      .arkusz            # iframe z kompozycją tunelu
    ├── #margines   .arkusz            # blog (na razie wpisy-zajawki)
    ├── #proba      .arkusz            # quizy (placeholder)
    ├── #maszyna    .arkusz            # gry (placeholder)
    └── #kontakt    .cta               # „Jeśli chcesz pogadać"
```

`src/components/Akta.tsx` — pełny tekst case study na podstronie `/akta/`.

## Stan: co działa

- matowy papier z ziarnem (hero + wszystkie sekcje)
- asymetryczne linie cięcia między sekcjami (2 px, różna długość i początek)
- pomarańczowe pojedyncze litery w nagłówkach (w różnych miejscach)
- hero: duży napis z efektem 3D — warstwy cienia + dwie rozmyte kopie
  (`::before`/`::after` z `content: attr(data-napis)`) + obrót za kursorem
- slime w hero: 5 pomarańczowych, matowych plam (morphing `border-radius`,
  pływanie, znikanie, zmiana odcienia)
- tunel: iframe z kompozycją HyperFrames, scroll-scrub działa
- /akta/ działa, link powrotny działa

## Do naprawy — zadania dla Ciebie

1. **Nitka (`src/components/Nitka.tsx`)** — to element nawigacyjno-przewodni.
   Obecnie: SVG o wysokości dokumentu, `stroke-dasharray` + `stroke-dashoffset`
   sterowane scrollem z wygładzaniem w `requestAnimationFrame` (lerp 0,035),
   rysowanie sięga 1,15 wysokości okna poniżej kadru. Właściciel chce, żeby
   nitka działała jak **przewodnik**: płynnie, wolniej, widoczna w kadrze,
   „zwiedzała stronę" różnymi drogami. Logika do przeprojektowania — wymyśl
   czytelne zachowanie (np. rysowanie od góry do dołu z widoczną końcówką
   prowadzącą wzrok, wyhamowanie przy sekcjach) i opisz je w komentarzu.
2. **Hero** — dopracować efekt „3D z lekkim rozmyciem" napisu: ma być czytelny,
   ale sprawiać wrażenie miękkiego, trójwymiarowego. Tekst pod nim (`.lead`)
   ma być wyraźniejszy i też delikatnie „rozmyty" (poświata), bez utraty kontrastu.
3. **Asymetria cięć** — sprawdzić, czy na łączeniach sekcji jest realnie widoczna
   (2 px, `rgba(26,26,26,0.22)`, parametry `--kreska-szer` / `--kreska-x` per sekcja).
4. **Tunel bez zdjęć** — kompozycja czeka na 8 zdjęć 1:1 (papier/tusz/pomarańcz,
   bez tekstu). Po dodaniu do `public/tunel/obrazy/` trzeba ustawić `--images`
   w `public/tunel/tunel.html` i podnieść `--imagemix`.
5. **Margines / Próba / Maszyna** — to placeholdery: wpisy bloga są statyczne w
   `App.tsx`, przyciski quizu i gry nie mają handlerów. Docelowo: wpisy z plików
   `.md`, quiz porównawczy, prosta gra tekstowa.

## Czego nie ruszać bez zgody

- palety i tokenów (wyjątki tylko za zgodą właściciela)
- tekstów merytorycznych — pisze je właściciel, nie AI
- sekcji „Akta" i podstrony `/akta/` (treść i układ)
- zakazów z sekcji „Zasady projektowe"

## Weryfikacja przed oddaniem pracy

```bash
npx tsc --noEmit        # zero błędów
npm run build           # musi przejść
```

Dodatkowo:
- brak błędów w konsoli przeglądarki
- brak poziomego przewijania (1440 px i 390 px)
- kontrast tekstu ≥ 4,5:1
- `prefers-reduced-motion` respektowane (poza slime, które mają się ruszać)
- zmiany tylko w zakresie zlecenia — bez przepisywania innych sekcji

## Format odpowiedzi

Podaj: (1) co zmieniłeś i dlaczego, (2) pliki i konkretne selektory/funkcje,
(3) co sprawdziłeś i jakim poleceniem/pomiarem, (4) co zostało niepewne.
Nie wklejaj całych plików — pokaż diff lub kluczowe fragmenty.
