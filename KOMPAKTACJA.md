# KOMPAKTACJA SESJI — notboring.pl

Data: 2026-12-11
Cel: strona osobista o nieszablonowym marketingu (manifest, nie sprzedaż)

---

## 1. CO DZIAŁA (zweryfikowane)

**Link publiczny:** https://btmnv2.github.io/notboring/ — HTTP 200
**Repo:** https://github.com/BTMNv2/notboring (publiczne, gałąź main)
**Ostatni commit:** 48d974f (WIP fala)

### Online jest ta wersja:
Realistyczna scena przy drodze — niebo (Sky.js), trawa, asfalt, billboardy
na konstrukcjach z nogami, kinowy potok (ACES + bloom + winieta + ziarno).
Commit f5cc46f.

### Treść strony (sekcje):
1. Hero — "Nie zamierzam cię nudzić"
2. Historia "Kampania, która wygrała wszystko" — z twisttem (napisałem ja)
3. "Rzeczy, które powtarzam"
4. "Krótko o mnie"
5. Wyłom — "Nie ma tu nic."
6. CTA — czesc@notboring.pl

---

## 2. CO JEST W PRACY (lokalnie, nieopublikowane)

**Koncepcja fali** (commit 48d974f, gałąź main, NIE na gh-pages):
- `src/scene/falaShader.ts` — raymarching SDF, kompiluje się, trafia w powierzchnię
- `src/scene/Fala.tsx` — komponent
- `src/scene/Scene.tsx` — podmienione na falę (bez billboardów)

**Problem:** efekt wygląda jak płaski beżowy gradient, nie jak fala.
Kamera patrzy z góry na zbyt płaską formę. Nieukończone.

---

## 3. DECYZJA CZEKAJĄCA NA UŻYTKOWNIKA

Zapytałem o wybór koncepcji efektu — **brak odpowiedzi**:

**A. Metaballe** — miękkie organiczne formy (stopiony metal, gładkie bańki
   łączące się i rozpadające). Najbardziej "premium", najmniej przypadkowe.
**B. Fala z perspektywy bocznej** — poziomy horyzont, światło słońca na
   grzbietach fal. Efektowniejsze, wymaga zmiany kamery i otoczenia.
**C. Cząstki / pole siłowe** — tysiące punktów, reagują na kursor.

---

## 4. NARZĘDZIA ZAINSTALOWANE

### Skille (w ~/.dsh/skills/):
- `humanizer-pl` (clone147) — redakcja polskich tekstów, 53 wzorce
- `polish-humanizer` (waylooking-hub) — redakcja, 44 wzorce, tryby minimal/refuse
- `awwwards-3d` (tsogjavklann) — MIT, 6.3 MB, audyt czysty
  Kluczowe reguły:
  - ACESFilmicToneMapping **non-negotiable** (bez tego "WebGL-ish")
  - metalness > 0 wymaga envMap
  - Lerp wszystko, delta-based
  - 3D jako oprawa, nie centrum

### Audytowane i ODRZUCONE:
- `pielas-activy/install-bielik.sh` — `curl | sh`, nie używać
- MCP do 3D (Tripo, Meshy, Sloyd, Blender MCP) — generatory modeli,
  nie robią dobrej sceny

### Bezpieczeństwo:
- Klucz SSH: ~/.ssh/seohost (do h111.seohost.pl:57185, user srv133400)
- `sudo` w sandboxie NIE DZIAŁA, na serwerze brak NOPASSWD
- `~/.npm` ma pliki root-owned → `npm install` wymaga `npm_config_cache=/tmp/...`

---

## 5. INFRASTRUKTURA

### GitHub Pages:
- Włączone, publikuje z gałęzi `gh-pages`
- Adres: https://btmnv2.github.io/notboring/
- Publikacja: build → worktree gh-pages → commit → push
- **Gotcha:** `favicon.svg` znika z dist — trzeba `git checkout HEAD -- favicon.svg`

### Serwer SEOhost:
- Hosting współdzielony (LiteSpeed, cPanel/CageFS)
- Web root: `~/domains/notboring.pl/public_html/`
- **notboring.pl to PARKING SEOhost** — domena niepodpięta do konta
- HTTPS nie działa
- Pliki wgrane, ale serwer WWW ich nie oddaje (parking)
- **Wymaga użytkownika:** panel cPanel → Domeny → Dodaj domenę

---

## 6. GŁÓWNE LEKCJE Z SESJI

1. **Weryfikuj linki przed podaniem** — 4 razy dałem niedziałający
2. **Diagnozuj, nie zgaduj** — `getComputedStyle` i liczenie bloków
   pokazały prawdę, którego nie widziałem przez 10 iteracji
3. **Pytanie o wybór = obrazek** — user nie może wybierać czegoś,
   czego nie widzi
4. **Mów po ludzku** — "bundle", "shader", "R3F" do osoby nietechnicznej
5. **Benchmark ma pierwszeństwo** — dostałem 15 stron, wdrożyłem 2 z 6
6. **Nie walcz z medium** — jeśli koncepcja wymaga fotorealizmu,
   którego nie mam, zmień koncepcję

---

## 7. NASTĘPNY KROK

1. Czekam na wybór A/B/C koncepcji efektu
2. Zbudować wybrany efekt z poprawną kamerą
3. Opublikować, zweryfikować w przeglądarce
4. Potem: blog i quizy (użytkownik chce)

---

## 8. NAJWAŻNIEJSZE ZASADY Z AGENTS.md

- Komunikacja po polsku
- Bez pytania o zgodę w drobiazgach
- Weryfikuj, nie zgaduj — każdą zmianę sprawdź
- Zmiany w profilu DSH opisuj komentarzem (data, powód, wycofanie)
