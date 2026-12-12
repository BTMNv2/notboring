import { useEffect, useRef, useState } from 'react'
import './styles.css'
import { Tunel } from './components/Tunel'
import { Nitka } from './components/Nitka'
import { Laczenie } from './components/Laczenie'
import { usePrefersReducedMotion } from './lib/hooks'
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
  const reducedMotion = usePrefersReducedMotion()
  const heroRef = useRef<HTMLElement>(null)

  // Delikatny obrót nagłówka za kursorem — 3D na literach.
  useEffect(() => {
    const el = heroRef.current
    if (!el || reducedMotion) return
    let raf = 0
    const onMove = (e: PointerEvent) => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        el.style.setProperty('--tilt-x', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
        el.style.setProperty('--tilt-y', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reducedMotion])


  // Jeden CSS var na hero, aktualizowany z instancji Lenis (bez reflow).
  useLenis(!reducedMotion, (y) => {
    heroRef.current?.style.setProperty('--hero-scroll-przesuniecie', `${Math.round(y)}px`)
  })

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

      <Nitka />

      <main className="layer">
        <section className="hero" aria-labelledby="hero-title" ref={heroRef}>
          {/* Warstwa 0 — matowy papier bazowy (skośne cięcie = łączenie z Tezą) */}
          <div className="hero__papier" aria-hidden />

          {/* Warstwa 1 — miękkie pomarańczowe plamy, mogą wypływać pod sekcję */}
          <div className="hero__plamy" aria-hidden>
            <span className="plama plama--1" />
            <span className="plama plama--2" />
            <span className="plama plama--3" />
            <span className="plama plama--4" />
            <span className="plama plama--5" />
          </div>

          {/* Warstwa 2 — ziarno papieru nad plamami (dociska je do faktury) */}
          <div className="hero__ziarno" aria-hidden />

          <div className="hero__warstwa">
            <div className="hero__content">
            <h1 id="hero-title" data-napis="Nie zamierzam cię nudzić">
              Nie <span className="akcent">zamierzam</span> cię nudzić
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

          </div>

        </section>

        <section
          id="teza"
          className="arkusz arkusz--teza arkusz--ciezki"
          aria-labelledby="teza-tytul"
        >
          {/* Linia skosu hero — po zmianie na bazowy papier krawędź potrzebuje konturu */}
          <Laczenie ksztalt="skos-gory" />
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="teza-tytul">Po co <span className="litera">k</span>olejna strona</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Przez dwadzieścia lat oglądałem ten sam slajd: logo w lewym rogu,
                czcionka bezpieczna, zdanie, które nic nie mówi. W branży nazywa
                się to <span className="akcent">profesjonalizmem</span>. Ja nazywam to ostrożnością doprowadzoną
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
          <Laczenie ksztalt="stopien" />
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="reguly-tytul">Rzeczy, które po<span className="litera">w</span>tarzam</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Odpowiedz jednym zdaniem, co to jest i dla kogo. Jeśli nie umiesz
                — nie masz produktu, masz pomysł w głowie.
              </p>

              <p>
                Zostaw w spokoju slajd numer czternaście. <span className="akcent">Synergia</span>, omnichannel,
                holistyczne podejście do ekosystemu doświadczeń, big idea, insight,
                storytelling, purpose, customer journey. Każde z tych słów da się
                zastąpić zwykłym zdaniem, które ktoś zrozumie za pierwszym razem.
                Slajd nie dlatego nie przekonywał, że był brzydki — nie przekonywał,
                bo po przeczytaniu go do końca nikt nie wiedział, co zrobić w <span className="akcent">poniedziałek</span>.
              </p>

              <p>
                AI jest narzędziem, nie <span className="akcent">dyrektorem</span> kreatywnym. Większość ludzi
                w marketingu, których znam, pyta model, co ma zrobić — i potem to
                robi. Ja pytam go o wykonanie rzeczy, które sam wymyśliłem.
                Model napisze szybciej, ale nie wie, co chce powiedzieć twoja firma,
                ani komu. Wizję ma mieć człowiek; AI ma mu tylko skrócić drogę do niej.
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
          <Laczenie ksztalt="luk" />
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="akta-tytul">Ak<span className="litera">t</span>a</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Rok 2019. Brief na dwanaście stron. Cel z pierwszej linijki:
                „wyróżnić się na tle konkurencji". Kampania zdobyła nagrodę
                branżową. Dwa razy.
              </p>
              <p>
                Rok później konkurencja zrobiła to samo — ten sam układ, <span className="akcent">inne</span>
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
          <Laczenie ksztalt="zab" wypelnij />
          <div className="arkusz__siatka tunel__siatka">
            <div className="tunel__tekst">
              <h2 id="tunel-tytul">Tu<span className="litera">n</span>el</h2>
              <p className="tunel__napis">
                <span>Korytarz cudzych kampanii.</span>
                <span>Każda chce, żebyś się</span>
                <span>zatrzymał.</span>
                <span>Przewiń do końca —</span>
                <span>tam <span className="akcent">nic</span> nie ma,</span>
                <span>i o to chodzi.</span>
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
          <Laczenie ksztalt="zygzak" wypelnij />
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="margines-tytul">Ma<span className="litera">r</span>gines</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Notatki, które nie zmieściły się w manifeście. Jedna na tydzień,
                czasem <span className="akcent">rzadziej</span>.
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
          <Laczenie ksztalt="karb" wypelnij />
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="proba-tytul">Pr<span className="litera">ó</span>ba</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Test na <span className="akcent">oko</span>, nie na wiedzę. Dwie reklamy, jedna wybrana. Sprawdź,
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
          <Laczenie ksztalt="luk-wklesly" wypelnij />
          <div className="arkusz__siatka">
            <header className="arkusz__naglowek">
              <h2 id="maszyna-tytul">Masz<span className="litera">y</span>na</h2>
            </header>

            <div className="arkusz__tresc">
              <p>
                Małe maszyny do psucia <span className="akcent">schematów</span>. Pierwsza składa
                nagłówek: dostajesz brief, tackę słów i wskaźnik, który mierzy, jak
                bardzo Twoje zdanie brzmi jak zdanie z każdej innej kampanii.
              </p>
              <p>
                <a className="akcja" href="./maszyna/">
                  Maszyna 1: Złóż nagłówek
                </a>
              </p>
            </div>
          </div>
        </section>

        <section id="kontakt" className="cta" aria-labelledby="cta-title">
          <Laczenie ksztalt="szew" wypelnij />
          <div className="cta__siatka">
            <div className="cta__blok">
              <h2 id="cta-title">Jeśli chcesz po<span className="litera">g</span>adać</h2>
              <p>
                Nie sprzedaję usług, nie szukam klientów, nie mam oferty. Jeśli widzisz
                w tym coś dla siebie albo masz coś do powiedzenia, <span className="akcent">napisz</span>. Odpowiem,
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
