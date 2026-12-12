import { useEffect, useRef, useState } from 'react'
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
  { id: 'akta', nazwa: 'Akta' },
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
  const heroRef = useRef<HTMLElement>(null)

  // Nachylenie nagłówka za kursorem — delikatne, 3D.
  useEffect(() => {
    const el = heroRef.current
    if (!el || reducedMotion) return
    let raf = 0
    const onMove = (e: PointerEvent) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const x = (e.clientX / window.innerWidth) * 2 - 1
        const y = (e.clientY / window.innerHeight) * 2 - 1
        el.style.setProperty('--tilt-x', x.toFixed(3))
        el.style.setProperty('--tilt-y', y.toFixed(4))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reducedMotion])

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
        <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
          <div className="hero__warstwa">
            {/* Slime za tekstem — organiczne, półprzezroczyste plamy */}
            <div className="hero__slime" aria-hidden>
              <span className="slime slime--1" />
              <span className="slime slime--2" />
              <span className="slime slime--3" />
            </div>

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

            {/* Druga warstwa slimów — PRZED tekstem, żeby plamy muskały litery */}
            <div className="hero__slime hero__slime--przod" aria-hidden>
              <span className="slime slime--4" />
              <span className="slime slime--5" />
            </div>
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
          id="akta"
          className="arkusz arkusz--akta"
          aria-labelledby="akta-tytul"
        >
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="akta-tytul">Akta</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Rok 2019. Brief na dwanaście stron. Cel z pierwszej linijki:
                „wyróżnić się na tle konkurencji". Kampania zdobyła nagrodę
                branżową. Dwa razy.
              </p>
              <p>
                Rok później konkurencja zrobiła to samo — ten sam układ, inne
                zdjęcie — i zgarnęła nagrodę w tym samym konkursie. Przez dwa lata
                branża klaskała temu samemu plakatowi.
              </p>
              <p className="akta__zajawka">
                <a href="./akta/">Czytaj akta →</a>
              </p>
            </div>

            <aside className="marginalia arkusz__dopisek arkusz__dopisek--gora">
              <p>Skład jury czyta się do końca. Nikt nie czyta do końca.</p>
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
