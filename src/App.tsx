import { useEffect, useState } from 'react'
import './styles.css'
import { Scene } from './scene/Scene'
import { Tunel } from './components/Tunel'
import { useScrollProgress, usePrefersReducedMotion, useSupportsWebGL } from './lib/hooks'
import { useLenis } from './lib/useLenis'

/**
 * Spis treści — jedyny nawigacyjny element strony.
 * Kolejność jest kolejnością arkusza, nie ważnością.
 */
const SPIS = [
  { id: 'teza', nazwa: 'Teza' },
  { id: 'sprawa', nazwa: 'Sprawa' },
  { id: 'tunel', nazwa: 'Tunel' },
  { id: 'margines', nazwa: 'Margines' },
  { id: 'proba', nazwa: 'Próba' },
  { id: 'maszyna', nazwa: 'Maszyna' },
] as const

export default function App() {
  const progress = useScrollProgress()
  const reducedMotion = usePrefersReducedMotion()
  const hasWebGL = useSupportsWebGL()

  const showScene = hasWebGL && !reducedMotion

  useLenis(!reducedMotion)

  // Spis treści pojawia się dopiero po przewinięciu hero.
  const [poHero, setPoHero] = useState(false)
  // Aktywna sekcja — tylko te, które są w spisie.
  const [aktywna, setAktywna] = useState<string>('teza')

  useEffect(() => {
    const hero = document.querySelector('.hero')
    const sprawdz = () => {
      const dol = hero ? hero.getBoundingClientRect().bottom : 0
      setPoHero(dol < window.innerHeight * 0.12)
    }
    sprawdz()
    window.addEventListener('scroll', sprawdz, { passive: true })
    window.addEventListener('resize', sprawdz)
    return () => {
      window.removeEventListener('scroll', sprawdz)
      window.removeEventListener('resize', sprawdz)
    }
  }, [])

  useEffect(() => {
    const sekcje = [
      ...SPIS.map(({ id }) => document.getElementById(id)),
      // Kontakt nie ma pozycji w spisie, ale gdy wchodzi w kadr,
      // żaden link nie powinien już być podświetlony.
      document.getElementById('kontakt'),
    ].filter((el): el is HTMLElement => el !== null)
    if (sekcje.length === 0) return
    const obserwator = new IntersectionObserver(
      (wpisy) => {
        for (const wpis of wpisy) {
          if (!wpis.isIntersecting) continue
          setAktywna(wpis.target.id === 'kontakt' ? '' : wpis.target.id)
        }
      },
      // Wąski pas w środku ekranu: aktywna jest ta sekcja, która go przecina.
      { rootMargin: '-45% 0px -50% 0px' }
    )
    sekcje.forEach((el) => obserwator.observe(el))
    return () => obserwator.disconnect()
  }, [])

  return (
    <>
      {showScene ? <Scene postep={progress} /> : <div className="scena-zapasowa" aria-hidden />}

      <a className="skip-link" href="#teza">
        Przejdź do treści
      </a>

      <nav className="spis" aria-label="Spis treści" data-widoczny={poHero ? 'true' : 'false'}>
        <ul className="spis__lista">
          {SPIS.map(({ id, nazwa }) => (
            <li key={id}>
              <a
                className={`spis__link${aktywna === id ? ' spis__link--aktywny' : ''}`}
                href={`#${id}`}
                aria-current={aktywna === id ? 'location' : undefined}
              >
                {nazwa}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="layer">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__content">
            <h1 id="hero-title">
              Nie zamierzam cię nudzić
            </h1>
            <p className="lead">
              Po dwudziestu latach w marketingu mam jedną tezę: jeśli twoja
              komunikacja nie potrafi znieść sceptycyzmu, to zanim ją napisałeś,
              już była nudna.
            </p>
            <p className="lead lead--small">
              Ta strona niczego nie sprzedaje. Jest tu, żeby to powiedzieć.
            </p>
          </div>

          <div className="scroll-hint" aria-hidden>
            <span>dalej</span>
            <span className={progress > 0.02 ? 'scroll-hint__bar' : 'scroll-hint__bar scroll-hint__bar--idle'} />
          </div>
        </section>

        <section
          id="teza"
          className="arkusz arkusz--teza arkusz--ciezki"
          aria-labelledby="teza-tytul"
        >
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="teza-tytul">Po co kolejna strona</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Przez dwadzieścia lat oglądałem ten sam slajd: logo w lewym rogu,
                czcionka bezpieczna, zdanie, które nic nie mówi. W branży nazywa
                się to profesjonalizmem. Ja nazywam to ostrożnością doprowadzoną
                do nieobecności.
              </p>
              <p>
                Ta strona nie ma portfolio ani cennika. Jest miejscem na rzeczy,
                których nie da się zmieścić w poście na LinkedIn.
              </p>
            </div>

            <aside className="marginalia marginalia--uwaga arkusz__dopisek">
              <p>
                Pierwsza wersja tego tekstu miała trzy akapity więcej. Usunąłem
                je, bo brzmiały jak brief.
              </p>
            </aside>
          </div>
        </section>

        <section
          id="reguly"
          className="arkusz arkusz--reguly arkusz--gesty"
          aria-labelledby="reguly-tytul"
        >
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="reguly-tytul">Rzeczy, które powtarzam</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Odpowiedz jednym zdaniem, co to jest i dla kogo. Jeśli nie umiesz
                — nie masz produktu, masz pomysł w głowie.
              </p>
              <p>
                Zostaw slajd o synergii. On nikogo nie przekonał, nawet autora.
              </p>
              <p>Pisz tak, jakbyś tego sam kupił.</p>
            </div>
          </div>
        </section>

        <section
          id="sprawa"
          className="arkusz arkusz--sprawa"
          aria-labelledby="sprawa-tytul"
        >
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="sprawa-tytul">Kampania, która wygrała wszystko</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Rok 2019. Brief na dwanaście stron. Cel z pierwszej linijki:
                „wyróżnić się na tle konkurencji". Wszyscy zgodziliśmy się, że to
                najważniejszy brief roku. Nikt nie zapytał, dlaczego.
              </p>
              <p>
                Wynik był taki: billboard z uśmiechniętą kobietą, produktem w dłoni
                i błękitnym tłem. Hasło rymowało się z nazwą marki, co prawnicy i tak
                musieli sprawdzić przez trzy tygodnie.
              </p>
              <p>
                Sześć tygodni pracy, dwa tysiące na prawnika, trzydzieści spotkań.
                Najczęstsze zdanie na tych spotkaniach: „no, to nam się ładnie układa".
              </p>
              <p>
                Kampania zdobyła nagrodę branżową. Dwa razy. W jury siedział dyrektor
                kreatywny agencji, która ją zrobiła — ale to wiedzieli tylko ci,
                którzy czytali skład jury do końca. Nikt nie czyta do końca.
              </p>
              <p>
                Rok później konkurencja zrobiła to samo. Ten sam układ, inne zdjęcie.
                Czerwone tło zamiast błękitnego, bo był nowy klient i nowy brief, ale
                ten sam zestaw stocków. Zgarnęła nagrodę w tym samym konkursie.
              </p>
              <p>
                Przez dwa lata branża klaskała temu samemu plakatowi, nazywając go
                odważnym wyborem koloru.
              </p>

              <p className="panel__zwrot">A teraz to, czego nie było w briefie.</p>

              <p>
                W 2022 usiadłem z człowiekiem, który tę kampanię zgłaszał na konkurs.
                Spytałem, co było w niej wyjątkowego.
              </p>
              <p>
                Popatrzył na mnie, jakby pytał o punkt, który wypadł z prezentacji.
              </p>
              <p className="panel__cytat">
                — Że nikt nie zapytał, po co to robimy — powiedział. — Nie czytali.
                Klikali „zatwierdź" i szli na obiad.
              </p>
              <p>
                Okazało się, że hasło od początku było zapożyczone. Jeden
                z copywriterów usłyszał je w reklamie na lotnisku w Oslo i wpisał do
                dokumentu jako „inspirację". Nikt nie sprawdził, czy lotnisko w Oslo
                to poziom „inspiracji", czy raczej dowód w sprawie.
              </p>
              <p>
                Agencja zdążyła sprzedać tę samą kampanię dwóm klientom w dwóch
                krajach. Obaj byli zachwyceni. Obaj dostali nagrodę.
              </p>
              <p>Zapytałem go wtedy, czy to go wkurza.</p>
              <p className="panel__cytat">
                — Kiedyś tak — powiedział. — Teraz patrzę na półkę. Mam siedem nagród
                za jedną kampanię.
              </p>
              <p>Ta kampania przestała istnieć w 2021. Półka nie.</p>
            </div>

            <aside className="marginalia arkusz__dopisek arkusz__dopisek--gora">
              <p>Skład jury czyta się do końca. Nikt nie czyta do końca.</p>
            </aside>

            <aside className="marginalia arkusz__dopisek">
              <p>Brief na dwanaście stron. Cel zmieścił się w jednym zdaniu.</p>
            </aside>
          </div>
        </section>

        <section
          id="tunel"
          className="arkusz arkusz--tunel arkusz--ciezki"
          aria-labelledby="tunel-tytul"
        >
          <div className="arkusz__siatka tunel__siatka">
            <div className="tunel__tekst">
              <h2 id="tunel-tytul">Tunel</h2>
              <p>
                Korytarz cudzych kampanii. Każda chce, żebyś się zatrzymał.
                Przewiń do końca — tam nic nie ma, i o to chodzi.
              </p>
            </div>

            <div className="tunel__montaz" data-tunel>
              <Tunel reducedMotion={reducedMotion} />
            </div>
          </div>
        </section>

        <section
          id="margines"
          className="arkusz arkusz--margines arkusz--gesty"
          aria-labelledby="margines-tytul"
        >
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="margines-tytul">Margines</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Notatki, które nie zmieściły się w manifeście. Jedna na tydzień,
                czasem rzadziej.
              </p>

              <ul className="margines__lista">
                <li className="margines__wpis">
                  <h3 className="margines__tytul">Jak wygląda brief, który nie kłamie</h3>
                  <p className="margines__opis">
                    Trzy pytania, które zabijają połowę pomysłów przed startem.
                  </p>
                </li>
                <li className="margines__wpis">
                  <h3 className="margines__tytul">
                    Siedem sposobów, w jakie reklama mówi „jesteśmy inni"
                  </h3>
                  <p className="margines__opis">Wszystkie siedem robi to samo.</p>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section
          id="proba"
          className="arkusz arkusz--proba arkusz--ciezki"
          aria-labelledby="proba-tytul"
        >
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="proba-tytul">Próba</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Test na oko, nie na wiedzę. Dwie reklamy, jedna wybrana. Sprawdź,
                czy widzisz różnicę, kiedy jej nie ma.
              </p>
              <button type="button" className="akcja">
                Próba 1: Dwa plakaty
              </button>
            </div>
          </div>
        </section>

        <section
          id="maszyna"
          className="arkusz arkusz--maszyna arkusz--gesty"
          aria-labelledby="maszyna-tytul"
        >
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="maszyna-tytul">Maszyna</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Małe maszyny do psucia schematów. Ułóż nagłówek, który nie brzmi
                jak nagłówek.
              </p>
              <button type="button" className="akcja">
                Maszyna 1: Złóż nagłówek
              </button>
            </div>
          </div>
        </section>

        <section id="kontakt" className="cta" aria-labelledby="cta-title">
          <div className="cta__siatka">
            <div className="cta__blok">
              <h2 id="cta-title">Jeśli chcesz pogadać</h2>
              <p>
                Nie sprzedaję usług, nie szukam klientów, nie mam oferty. Jeśli widzisz
                w tym coś dla siebie albo masz coś do powiedzenia, napisz. Odpowiem,
                jak będę miał coś do dodania.
              </p>
              <a className="cta__mail" href="mailto:czesc@notboring.pl">
                czesc@notboring.pl
              </a>
            </div>

            <aside className="marginalia marginalia--uwaga cta__dopisek">
              <p>
                Pracuję w marketingu od prawie dwudziestu lat. Zaczynałem, kiedy
                event miał trafić do gazety; kończę, kiedy to samo zdanie istnieje
                w tysiącu wersji generowanych na zawołanie.
              </p>
            </aside>
          </div>
        </section>
      </main>

      <footer className="footer layer">
        <p>notboring.pl — teksty po polsku, bez pośpiechu. Tekst redagowany ręcznie.</p>
      </footer>
    </>
  )
}
