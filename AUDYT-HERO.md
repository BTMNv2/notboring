# AUDYT — Hero wg specyfikacji (MD) vs realizacja

Dokument porównawczy: wymagania ze specyfikacji `gemini-code-1797103666725.md`
(sekcje A–D oraz §1 i §3) zestawione z tym, co realnie jest w kodzie.
Data: 2026-12-12. Pliki: `src/styles.css`, `src/App.tsx`, `src/lib/useLenis.ts`,
`src/components/Laczenie.tsx`.

## 1. Ograniczenia techniczne (§1)

| Wymóg | Stan | Dowód |
|---|---|---|
| React 18 + Vite 6 + TypeScript | ✅ | `package.json` |
| Brak UI frameworków | ✅ | brak zależności UI |
| Brak Tailwind / CSS-in-JS / preprocesora / configu PostCSS | ✅ | brak plików configu, czysty CSS |
| Brak three.js / WebGL / `<canvas>` na stronie | ✅ | `document.querySelectorAll('canvas').length === 0`; three usunięty z `package.json`; martwy hook `useSupportsWebGL` (tworzył canvas w JS) usunięty |
| Kompatybilność z Lenis | ✅ | `useLenis(enabled, onScroll)` → `lenis.on('scroll')` |
| Copy nietknięte | ✅ | `git diff` — żadna linia tekstu merytorycznego nie zmieniona |
| Polskie nazewnictwo domenowe | ✅ | nowe: `hero__papier`, `hero__plamy`, `plama`, `--rozmycie`, `--hero-scroll-przesuniecie`, `--włókna-papieru`, `--plamki-papieru`; usunięto angielskie `slime` |

## 2. A — matowy papier gazetowy

| Wymóg | Stan | Dowód / pomiar |
|---|---|---|
| Kolor bazowy zgodny z `src/styles.css` | ✅ | `hero__papier` = `var(--papier)` = `rgb(250, 248, 245)` |
| Powierzchnia matowa, bez połysku | ✅ | brak gradientów na tle, tylko `multiply` |
| Ziarno: SVG Data URI + `feTurbulence` | ✅ | `--ziarno-papieru` (`baseFrequency 0.8`, 3 oktawy), opacity 0.14 |
| Włókna i plamki (druga/trzecia warstwa) | ✅ | `--włókna-papieru` (`baseFrequency 0.012 0.72`, smugi), `--plamki-papieru` (`baseFrequency 0.014`, mottling) |
| Warstwa nad kształtami (`multiply`) | ✅ | `.hero__ziarno` z-index 2, `mix-blend-mode: multiply` |
| Pomarańczowa cienka linia | ➖ | w hero nie istnieje taki element (warstwa 3 pominięta) |

Pomiar tekstury (próbka 60×60 px): średnia jasność **238**, odchylenie **1,9** —
faktura jest, ale restrained (nie przyciemnia papieru mocno).

## 3. B — pomarańczowe plamy

| Wymóg | Stan | Dowód / pomiar |
|---|---|---|
| 3–5 organicznych kształtów | ✅ | 5 × `.plama` |
| Kolor z tokenu pomarańczu | ✅ | `rgba(255, 87, 34, …)`, warianty z mieszanek |
| Opacity 0.22–0.42 | ✅ | animacja `plama-tlen` 0.22–0.42; zmierzone 0.22–0.40 |
| Blur 45–85 px | ✅ | 48, 52, 64, 72, 80 px (per plama przez `--rozmycie`) |
| Bez ostrych krawędzi | ✅ | `blur()` + `border-radius` + `multiply` |
| Wtapianie w papier | ✅ | `mix-blend-mode: multiply`, gradienty radialne |
| Morphing: 8-wartościowy `border-radius` | ✅ | `plama-ksztalt` |
| Ruch: translate + scale + rotate | ✅ | `plama-plyw` (rotate ±6°) |
| Czas 14–26 s, różne opóźnienia | ✅ | 14–26 s, ujemne delaya |
| `prefers-reduced-motion` | ✅ | `animation: none`, `transform: none` |

## 4. C — wylew pod sekcję i parallax

| Wymóg | Stan | Dowód / pomiar |
|---|---|---|
| `overflow-x: clip; overflow-y: visible` | ✅ | `hero`: `clip / visible` |
| 1–2 plamy wylewają się pod hero | ✅ | 2 plamy poniżej krawędzi hero |
| Wylew nie wchodzi pod tekst następnej sekcji | ✅ | `clip-path: inset(… -96px)` na warstwie plam; padding Tezy **115,2 px**; nagłówek Tezy **272 px** pod krawędzią hero |
| Parallax: jeden CSS var z Lenisa | ✅ | scroll 500 px → `--hero-scroll-przesuniecie: 500px` → `translate3d(0, 30px, 0)` |
| `pointer-events: none`, bezpieczny z-index | ✅ | warstwy dekoracyjne mają `pointer-events: none` |
| Kolejność warstw §3: 0 / 1 / 2 / 4 | ✅ | `papier=0 plamy=1 ziarno=2 tekst=4` |

Uwaga: gwarancja „treść nad poświatą" jest **geometryczna** (wylew ≤ 96 px < padding
115 px), a nie przez `z-index` treści — hero ma `z-index: 1`, więc plamy leżą nad
tłem Tezy. To świadoma decyzja: przy `z-index` na treści Tezy poświata zniknęłaby
pod jej nieprzezroczystym tłem.

## 5. D — nagłówek 3D + bloom

| Wymóg | Stan | Dowód / pomiar |
|---|---|---|
| Font, dwuliniowy układ, grafit + pomarańczowa kursywa | ✅ | 2 linie, 112 px, `zamierzam` w `--pomarancz-duzy` |
| 3D: warstwy cienia 1–4 px | ✅ | 4 warstwy (1, 2, 3, 4 px) |
| Osobny, ciepły/rdzawy cień pomarańczowego słowa | ✅ | `--pomarancz-ciemny` `#ba4520` + pochodne |
| Bloom: 2–3 warstwy dużego rozmycia | ✅ | `10 px`, `22 px`, `36 px`, niskie alpha |
| Czyste brzegi liter | ✅ | `filter: none` (usunięte `blur(0.35px)`) |
| Czytelność | ✅ | atrament `#1a1a1a` na papierze ≈ 238 → kontrast ok. 15:1 |

**Świadome odstępstwo:** pod literami zostały dwie rozmyte kopie napisu
(`::before`/`::after` z `content: attr(data-napis)`) — specyfikacja ich nie wymaga,
ale to efekt, który właściciel wcześniej zaakceptował („lekkie rozmnożenie").

## 6. Konsekwencja zmiany koloru hero (dla porządku)

Po przejściu na bazowy papier (`#faf8f5`) skośne łączenie hero → Teza przestało być
widoczne (papier na papierze). Dlatego dodana została **linia konturu skosu**
(`Laczenie` z kształtem `skos-gory`, ścieżka `M0 0 L1000 -100`, 2 px, atrament 22%).
Pomiar: najciemniejszy piksel linii 185–190 przy oczekiwanej krawędzi ±1 px.

## 7. Weryfikacja końcowa

```
npx tsc --noEmit   → 0 błędów
npm run build      → OK
```

- konsola przeglądarki: **0 błędów**
- poziomy overflow: **0 px** przy 1440 i 390
- `prefers-reduced-motion`: animacje plam `none`, transform `none`
- trójkąt odsłonięty skosem: 240,9 vs papier Tezy 242,9 — brak ciemnej łaty
- mobile: wylew przycięty do 40 px (padding Tezy 72 px) — bez kolizji z tekstem


---

## 8. Poprawka punktu B (morphing obrysu) — po zgłoszeniu przez właściciela

**Problem wykryty:** tło plamy było gradientem gasnącym do pełnej przezroczystości
przed krawędzią boxa, więc `border-radius` był niewidoczny — animacja kształtu
działała technicznie, ale nie było jej widać.

Dowód przed poprawką: różnica obrazu przy `border-radius: 0` wynosiła **0,123% pikseli**.

**Co zmieniono:**
- wypełnienie plam prawie jednolite (alfa na krawędzi 0,24–0,29 zamiast 0) → obrys =
  realna krawędź `border-radius`, którą `blur` tylko zmiękcza;
- blur obniżony do **45–48 px** (dolna połowa zakresu 45–85) — sylwetka czytelna;
- trzy różne sekwencje morphingu: `plama-ksztalt-a`, `-b`, `-c` (asymetryczne
  8-wartościowe promienie, 3–5 klatek), przypisane różnym plamom przez `--morph`.

**Pomiary po poprawce:**

| Metryka | Przed | Po |
|---|---|---|
| Różnica pikseli przy `border-radius: 0` | 0,123% | **2,28%** |
| Różnica dwóch klatek morphingu (4 s) | — | **13,3% pikseli** |

## 9. Chropowatość tła i cieniowanie (na prośbę właściciela)

- dodana **czwarta warstwa tekstury**: `--chropowatosc-papieru` (`baseFrequency 0.62`,
  4 oktawy, podbity kontrast przez `feComponentTransfer slope 2.2`), opacity 0.18
- podbite alfy: ziarno 0.16, włókna 0.12, plamki 0.09
- **cieniowanie papieru**: radialna winieta atramentowa (`rgba(26,26,26,0.045)` na brzegu)
- **cieniowanie plam**: gradient z ciemniejszym rdzeniem i jaśniejszą krawędzią
- **mocniejszy bloom nagłówka**: 4 warstwy rozmycia (10/22/36/52 px) + kontrolowany
  `drop-shadow(0 24px 42px rgba(26,26,26,0.1))`

Pomiar papieru (piksele neutralne, cały kadr): odchylenie jasności **1,9 → 12,05**,
średnia jasność 227,5.
