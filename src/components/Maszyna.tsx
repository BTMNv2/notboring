import { useEffect, useMemo, useState } from 'react'
import { BRIEFY, type Kafelek } from '../maszyna/dane'
import { ocen, type Ocena } from '../maszyna/ocena'
import './maszyna.css'

const KLUCZ_WYNIKOW = 'maszyna-wyniki-v1'

type Wpisy = Record<string, number>

export function Maszyna() {
  const [indeks, setIndeks] = useState(0)
  const [wybrane, setWybrane] = useState<string[]>([])
  const [ocena, setOcena] = useState<Ocena | null>(null)
  const [rubryka, setRubryka] = useState(false)
  const [ukonczone, setUkonczone] = useState<Wpisy>({})
  const [skopiowano, setSkopiowano] = useState(false)

  const brief = BRIEFY[indeks]
  const kafelki: Kafelek[] = brief.kafelki
  const wybraneKafelki = useMemo(
    () => wybrane.map((id) => kafelki.find((k) => k.id === id)).filter((k): k is Kafelek => Boolean(k)),
    [wybrane, kafelki]
  )

  useEffect(() => {
    document.title = 'Maszyna — złóż nagłówek, który nie brzmi jak nagłówek'
    try {
      const zapisane = localStorage.getItem(KLUCZ_WYNIKOW)
      if (zapisane) setUkonczone(JSON.parse(zapisane) as Wpisy)
    } catch {
      /* brak dostępu do localStorage nie jest błędem */
    }
  }, [])

  function dodaj(kafelek: Kafelek) {
    if (wybrane.includes(kafelek.id)) return
    if (wybrane.length >= 12) return
    setWybrane([...wybrane, kafelek.id])
    setOcena(null)
  }

  function usun(id: string) {
    setWybrane(wybrane.filter((x) => x !== id))
    setOcena(null)
  }

  function wyczysc() {
    setWybrane([])
    setOcena(null)
  }

  function sprawdz() {
    if (wybraneKafelki.length < 3) return
    const wynik = ocen(brief, wybraneKafelki)
    setOcena(wynik)
    if (wynik.wygrana) {
      const nowe = { ...ukonczone, [brief.id]: Math.max(ukonczone[brief.id] ?? 0, wynik.konkret) }
      setUkonczone(nowe)
      try {
        localStorage.setItem(KLUCZ_WYNIKOW, JSON.stringify(nowe))
      } catch {
        /* zapis lokalny jest opcjonalny */
      }
    }
  }

  function nastepny() {
    const kolejny = Math.min(indeks + 1, BRIEFY.length - 1)
    setIndeks(kolejny)
    setWybrane([])
    setOcena(null)
    setSkopiowano(false)
  }

  const wszystkieUkonczone = BRIEFY.every((b) => Boolean(ukonczone[b.id]))
  const protokol = ocena
    ? `Maszyna 1 — Złóż nagłówek\nBrief ${brief.numer}/3: ${brief.klient}\n„${wybraneKafelki.map((k) => k.slowo).join(' ')}"\nSzablon: ${ocena.szablon}/100 · AI-slop: ${ocena.slop}/100 · Konkret: ${ocena.konkret}/100 · Klarowność: ${ocena.klarownosc ? 'tak' : 'nie'}`
    : ''

  async function kopiuj() {
    try {
      await navigator.clipboard.writeText(protokol)
      setSkopiowano(true)
      window.setTimeout(() => setSkopiowano(false), 2200)
    } catch {
      setSkopiowano(false)
    }
  }

  return (
    <main className="maszyna">
      <nav className="maszyna__powrot" aria-label="Powrót">
        <a href="../">← wróć do arkusza</a>
      </nav>

      <article className="maszyna__tresc">
        <header className="maszyna__naglowek">
          <p className="maszyna__sygnatura">Maszyna 1</p>
          <h1>
            Złóż nagłówek, który nie <span className="litera">b</span>rzmi jak nagłówek
          </h1>
          <p className="maszyna__lead">
            Maszyna mierzy, jak bardzo Twoje zdanie wygląda jak zdanie z każdej innej
            kampanii. Wskaźniki liczy z konkretnych słów i wzorców, a nie z wrażenia —
            rubryka jest jawna, możesz ją podejrzeć przed grą.
          </p>
        </header>

        <section className="maszyna__brief" aria-labelledby="brief-tytul">
          <div className="maszyna__brief-naglowek">
            <h2 id="brief-tytul">Brief {brief.numer} z {BRIEFY.length}</h2>
            <p className="maszyna__poziom">poziom: {brief.trudnosc}</p>
          </div>
          <dl className="maszyna__brief-lista">
            <div>
              <dt>Klient</dt>
              <dd>{brief.klient}</dd>
            </div>
            <div>
              <dt>Produkt</dt>
              <dd>{brief.produkt}</dd>
            </div>
            <div>
              <dt>Adresat</dt>
              <dd>{brief.adresat}</dd>
            </div>
            <div>
              <dt>Jedna prawda</dt>
              <dd>{brief.prawda}</dd>
            </div>
          </dl>
        </section>

        <section className="maszyna__stol" aria-labelledby="tacka-tytul">
          <h2 id="tacka-tytul">Tacka słów</h2>
          <p className="maszyna__info">
            Klik dodaje kafel do nagłówka. W nagłówku klik usuwa. Słowa nie są
            oznaczone — ocena pokaże, co maszyna o nich myśli.
          </p>
          <div className="maszyna__tacka">
            {kafelki.map((kafelek) => {
              const uzyty = wybrane.includes(kafelek.id)
              const pelny = wybrane.length >= 12
              return (
                <button
                  key={kafelek.id}
                  type="button"
                  className={`maszyna__kafel${uzyty ? ' maszyna__kafel--uzyty' : ''}`}
                  onClick={() => (uzyty ? usun(kafelek.id) : dodaj(kafelek))}
                  aria-pressed={uzyty}
                  disabled={!uzyty && pelny}
                >
                  {kafelek.slowo}
                </button>
              )
            })}
          </div>
        </section>

        <section className="maszyna__sklada" aria-labelledby="sklada-tytul">
          <h2 id="sklada-tytul">Twój nagłówek</h2>
          <p className="maszyna__wynik-zdanie" aria-live="polite">
            {wybraneKafelki.length === 0 ? (
              <span className="maszyna__pusto">Tu pojawi się zdanie, gdy klikniesz kafle.</span>
            ) : (
              wybraneKafelki.map((kafelek) => (
                <button
                  key={kafelek.id}
                  type="button"
                  className="maszyna__slowo"
                  onClick={() => usun(kafelek.id)}
                  title="Usuń z nagłówka"
                >
                  {kafelek.slowo}
                </button>
              ))
            )}
          </p>

          <div className="maszyna__akcje">
            <button
              type="button"
              className="maszyna__sprawdz"
              onClick={sprawdz}
              disabled={wybraneKafelki.length < 3}
            >
              Sprawdź nagłówek
            </button>
            <button type="button" className="maszyna__drugi" onClick={wyczysc} disabled={wybrane.length === 0}>
              Wyczyść
            </button>
            <button
              type="button"
              className="maszyna__drugi"
              onClick={() => setRubryka(!rubryka)}
              aria-expanded={rubryka}
            >
              {rubryka ? 'Ukryj arkusz ocen' : 'Podejrzyj arkusz ocen'}
            </button>
          </div>

          {rubryka && (
            <div className="maszyna__rubryka">
              <h3>Jak maszyna liczy</h3>
              <ul>
                <li><strong>Szablon</strong> — udział słów i wzorców, które ma każda kampania. Cel: ≤ 30.</li>
                <li><strong>AI-slop</strong> — frazy typowe dla masowego tekstu („w dzisiejszych czasach", „kompleksowe rozwiązania"). Cel: ≤ 30.</li>
                <li><strong>Konkret</strong> — liczba, miejsce, czas, adresat. Cel: ≥ 45.</li>
                <li><strong>Klarowność</strong> — 3–12 słów, czasownik, konkret, bez frazy slopowej.</li>
                <li><strong>Kreatywność</strong> — nowość × trafność. Nowość: świeże pary słów, różne rodziny, rytm. Trafność: rdzeń briefu i adresat. Cel zależy od poziomu: łatwy 45, średni 52, trudny 60.</li>
              </ul>
            </div>
          )}
        </section>

        {ocena && (
          <section className="maszyna__wynik" aria-labelledby="wynik-tytul">
            <h2 id="wynik-tytul">Wynik maszyny</h2>

            <div className="maszyna__metry">
              <Meter nazwa="Szablon" wartosc={ocena.szablon} cel="≤ 30" odwrotnie />
              <Meter nazwa="AI-slop" wartosc={ocena.slop} cel="≤ 30" odwrotnie />
              <Meter nazwa="Konkret" wartosc={ocena.konkret} cel="≥ 45" />
              <Meter nazwa="Kreatywność" wartosc={ocena.kreatywnosc} cel={`≥ ${ocena.progKreatywnosci}`} />
            </div>

            <p className="maszyna__wzor">
              kreatywność = nowość {ocena.nowosc} × trafność {ocena.trafnosc} / 100 = <strong>{ocena.kreatywnosc}</strong>
            </p>

            <p className={`maszyna__klarownosc${ocena.klarownosc ? ' maszyna__klarownosc--ok' : ''}`}>
              Klarowność: {ocena.klarownosc ? 'zdanie przechodzi' : 'zdanie nie przechodzi'}
            </p>

            <p className="maszyna__werdykt">{ocena.werdykt}</p>
            <p className="maszyna__komentarz">{ocena.komentarz}</p>

            <div className="maszyna__korekta">
              <h3>Korekta</h3>
              <p className="maszyna__korekta-zdanie">
                {ocena.adnotacje.map(({ kafelek, typ }, i) => (
                  <span key={`${kafelek.id}-${i}`} className={`adn adn--${typ}`}>
                    {kafelek.slowo}
                  </span>
                ))}
              </p>
              <ul className="maszyna__legenda">
                <li><span className="adn adn--szablon">szablon</span> — słowo, które nie wnosi nic nowego</li>
                <li><span className="adn adn--slop">slop</span> — fraza, która brzmi jak masowo generowany tekst</li>
                <li><span className="adn adn--konkret">konkret</span> — liczba, miejsce, czas, adresat</li>
              </ul>
            </div>

            <div className="maszyna__redaktor">
              <h3>Co zobaczył redaktor</h3>
              <ul>
                {ocena.redaktor.swieze.length > 0 ? (
                  <li>Świeże pary: {ocena.redaktor.swieze.join(', ')}</li>
                ) : (
                  <li>Żadnej świeżej pary — wszystko, co tu jest, ktoś już powiedział.</li>
                )}
                {ocena.redaktor.utarte.length > 0 && (
                  <li>Utarte pary: {ocena.redaktor.utarte.join(', ')}</li>
                )}
                <li>Rodziny słów: {ocena.redaktor.rodziny.join(', ') || 'brak'}</li>
                <li>
                  Rdzeń briefu: {ocena.redaktor.rdzenTrafiony} z {brief.rdzen.length}
                  {ocena.redaktor.adresat ? ', adresat wskazany' : ', brak adresata'}
                </li>
              </ul>
            </div>

            {ocena.wzorce.length > 0 && (
              <div className="maszyna__wzorce">
                <h3>Wzorce, które złapała maszyna</h3>
                <ul>
                  {ocena.wzorce.map((w) => (
                    <li key={w.nazwa}>
                      {w.nazwa} <span className="maszyna__punkty">+{w.punkty}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!ocena.wygrana && <p className="maszyna__podpowiedz">{ocena.podpowiedz}</p>}

            <div className="maszyna__akcje">
              <button type="button" className="maszyna__sprawdz" onClick={() => setOcena(null)}>
                Jeszcze raz
              </button>
              {indeks < BRIEFY.length - 1 && (
                <button type="button" className="maszyna__drugi" onClick={nastepny}>
                  Następny brief
                </button>
              )}
              <button type="button" className="maszyna__drugi" onClick={kopiuj}>
                {skopiowano ? 'Skopiowano' : 'Skopiuj protokół'}
              </button>
            </div>
          </section>
        )}

        {wszystkieUkonczone && (
          <section className="maszyna__final" aria-labelledby="final-tytul">
            <h2 id="final-tytul">Werdykt maszyny</h2>
            <p>
              Trzy briefy, trzy nagłówki, które nie brzmią jak nagłówki. Wszystkie
              mają jedną wspólną cechę: mówią rzecz, której nie da się powiedzieć
              o konkurencji.
            </p>
            <p>
              Kreatywność nie jest osobną umiejętnością obok trafności — to ich
              iloczyn. Nowość bez sensu to dziwność, sens bez nowości to szablon.
              Maszyna liczy jedno i drugie, a nie ich sumę.
            </p>
            <p>
              Schemat nie bierze się z braku talentu. Bierze się z pośpiechu:
              łatwiej wybrać „innowacyjny" niż znaleźć jedno zdanie prawdy.
              Typowy tekst z AI robi dokładnie to — wybiera najprawdopodobniejsze
              słowo, a nie najprawdziwsze.
            </p>
            <p>
              <a href="../">← wróć do arkusza</a>
            </p>
          </section>
        )}
      </article>
    </main>
  )
}

function Meter({
  nazwa,
  wartosc,
  cel,
  odwrotnie = false,
}: {
  nazwa: string
  wartosc: number
  cel: string
  odwrotnie?: boolean
}) {
  const dobry = odwrotnie ? wartosc <= 30 : wartosc >= 45
  return (
    <div className={`meter${dobry ? ' meter--dobry' : ''}`}>
      <div className="meter__glowa">
        <span className="meter__nazwa">{nazwa}</span>
        <span className="meter__wartosc">
          {wartosc}
          <span className="meter__cel"> / cel {cel}</span>
        </span>
      </div>
      <div className="meter__tor" role="img" aria-label={`${nazwa}: ${wartosc} na 100`}>
        <span className="meter__slup" style={{ width: `${Math.max(2, wartosc)}%` }} />
      </div>
    </div>
  )
}
