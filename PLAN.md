# PLAN — notboring.pl

Stan: zaakceptowany 2026-12-12. Wykonanie: faza 0 → 5.

## Koncepcja
Strona jako **arkusz korekty**: kolumna główna + margines z dopiskami autora,
linie cięcia i znaczniki spadu zamiast wycentrowanych nagłówków, rytm ekranów
gęsty/lekki. Hero zostaje bez zmian (dopracowanie, nie przeprojektowanie).

Paleta: papier `#faf8f5`, tusz `#1a1a1a`, pomarańcz `#ff5722` jako jedyny akcent.
Zakazy: ALL-CAPS eyebrow, numerowanie treści niesekwencyjnej, fiolet, gradient hero,
podpisy pod obrazkami, siatki kart.

## Sekcje
1. **Hero** — „Nie zamierzam cię nudzić" (bez zmian)
2. **Teza** — po co ta strona; margines: „Rzeczy, które powtarzam"
3. **Sprawa** — „Kampania, która wygrała wszystko" jako akta
4. **Tunel** — `gallery-tunnel` (HyperFrames) zamiast Wylomu
5. **Margines** — blog
6. **Próba** — quizy
7. **Maszyna** — gry
8. **CTA** — „Jeśli chcesz pogadać"; margines: „Krótko o mnie"

## Tunel
- Block `gallery-tunnel` (HyperFrames, 1920×1080, 12 s, loop).
- Montaż: **scroll-scrub** (`currentTime` od postępu scrolla), fallback: pętla.
- Kolory przerobione na papier/tusz/pomarańcz.
- Zdjęcia: 8 × 1:1 od użytkownika (prompty w rozmowie), katalog `public/tunel/`.

## Praca
- Teksty PL: lead (nie subagenty).
- Agenci: layout, 3D, komponenty (Próba, Maszyna).
- Deploy: `rsync` na notboring.pl (chmod 644/755 po synchronizacji!) + gh-pages.

## Znane pułapki
- `rsync -a` przenosi lokalne uprawnienia 600 → LiteSpeed daje 403. Po deployu: `chmod -R`.
- GitHub Pages cache: weryfikować z `?v=`.
- Render wideo: brak systemowego ffmpeg; użyć `~/.cache/ms-playwright/ffmpeg-1011/ffmpeg-linux`.
- Model nie ma wejścia obrazu: zdjęcia weryfikować programowo + okiem użytkownika.
