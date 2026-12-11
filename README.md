# notboring.pl

Strona o nieszablonowym marketingu. Manifest, nie oferta.

Autor pracuje w marketingu od prawie 20 lat. Strona mówi, że jesteśmy otoczeni
mnóstwem identycznych, coraz gorszych kampanii — i że nie warto iść tą drogą.
Liczy się pomysł, podejście i kreacja, która nie jest nudna.

## Co jest w środku

- React + Vite + TypeScript
- Scena 3D (three.js): tafla wody z atramentem, sterowana scrollem i kursorem
- Paleta: fiolet `#6B4E9B` + ciepły pomarańcz `#FF8A3D`
- Płynny scroll (Lenis), z poszanowaniem `prefers-reduced-motion`
- Fallback bez WebGL: strona działa jako sam tekst na tle

## Uruchomienie

```bash
npm install
npm run dev      # podgląd na http://localhost:5173
npm run build    # wersja produkcyjna do katalogu dist/
```

## Wersja dla jednego pliku

Żeby obejrzeć stronę bez serwera (klik-klik z dysku):

```bash
npm run build:jeden   # tworzy strona-jednym-plikiem/index.html
```

## Publikacja

Docelowo: `notboring.pl` (LiteSpeed, hosting współdzielony).
Zawartość `dist/` wgrywana przez `rsync` do `public_html` domeny.

## Zasady, których się trzymamy

- Na pomarańczowym tle tylko ciemny tekst (kontrast 7.97:1; biały daje 2.01:1)
- Po polsku, prosto, bez żargonu
- Teksty redagowane ręcznie — bez „AI slopu"
- Strona jest czytelna bez JavaScriptu i przy ograniczonym ruchu
