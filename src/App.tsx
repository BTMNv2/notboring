import './styles.css'
import { Scene } from './scene/Scene'
import { useScrollProgress, usePrefersReducedMotion, useSupportsWebGL } from './lib/hooks'
import { useLenis } from './lib/useLenis'

export default function App() {
  // Postęp 0..1 w całym "filmie" strony — scena 3D steruje się nim.
  const progress = useScrollProgress()
  const reducedMotion = usePrefersReducedMotion()
  const hasWebGL = useSupportsWebGL()

  const showScene = hasWebGL && !reducedMotion

  useLenis(!reducedMotion)

  return (
    <>
      {/* Scena 3D jest tłem CAŁEJ strony — kamera przechodzi przez miasto
          reklam, gdy przewijasz. Treść czytelnicza jest nad nią, na ciemnej
          warstwie z lekkim zaciemnieniem. */}
      {showScene ? <Scene postep={progress} /> : <div className="scena-zapasowa" aria-hidden />}

      <main className="layer">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__content">
            <p className="eyebrow">manifest, nie oferta</p>
            <h1 id="hero-title">
              Nie zamierzam <span className="accent">cię nudzić</span>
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
            <span>scroll</span>
            <span className={progress > 0.02 ? 'scroll-hint__bar' : 'scroll-hint__bar scroll-hint__bar--idle'} />
          </div>
        </section>

        <section className="panel" aria-label="Po co to jest">
          <p className="panel__eyebrow">01</p>
          <h2>Po co pisać kolejną stronę</h2>
          <p>
            Przez dwadzieścia lat oglądałem ten sam slajd: logo w lewym rogu,
            czcionka bezpieczna, tekst, który nic nie mówi. Ludzie w branży
            nazywają to profesjonalnym. Ja nazywam to ostrożnym do granicy
            nieobecności.
          </p>
          <p>
            Ta strona jest inna. Nie ma portfolio, nie ma cennika, nie ma
            „skontaktuj się w sprawie współpracy". Jest za to miejsce na rzeczy,
            których nie da się upchnąć w post na LinkedIn: dlaczego większość
            komunikacji jest nudna, skąd ta nuda się bierze i co z tym zrobić.
          </p>
        </section>

        <section className="panel" aria-label="Kampania, która wygrała wszystko">
          <p className="panel__eyebrow">02</p>
          <h2>Kampania, która wygrała wszystko</h2>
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
          <p>
            Zapytałem go wtedy, czy to go wkurza.
          </p>
          <p className="panel__cytat">
            — Kiedyś tak — powiedział. — Teraz patrzę na półkę. Mam siedem nagród
            za jedną kampanię.
          </p>
          <p>
            Ta kampania przestała istnieć w 2021. Półka nie.
          </p>
        </section>

        <section className="panel" aria-label="Rzeczy, które powtarzam">
          <p className="panel__eyebrow">03</p>
          <h2>Rzeczy, które powtarzam</h2>
          <p>
            Odpowiedz jednym zdaniem, co to jest i dla kogo. Jeśli nie umiesz,
            nie masz produktu, masz pomysł w głowie.
          </p>
          <p>
            Zostaw w spokoju slajd numer 14 o synergii. On nikogo nie przekonał
            nigdy, nawet autora.
          </p>
          <p>
            Pisz tak, jakbyś tego sam kupił. Wszystkie inne zasady usunę, jeśli
            będą przeszkadzać.
          </p>
        </section>

        <section className="panel panel--wide" aria-label="Krótko o mnie">
          <p className="panel__eyebrow">04</p>
          <h2>Krótko o mnie</h2>
          <p>
            Pracuję w marketingu od prawie dwudziestu lat. Zaczynałem, kiedy event
            miał trafiać do gazety, a kończę, kiedy kryje się w tysiącu wersji tego
            samego reklamowego zdania, generowanych na zawołanie.
          </p>
          <p>
            Nie przeszedłem na emeryturę po wielkim sukcesie, bo takiego nie było.
            Przeszedłem do punktu, w którym wiem, co robię dobrze i czego nie robię
            wcale. Ten drugi spis jest dłuższy i to jest w porządku.
          </p>
        </section>

        {/* WYŁOM — moment ciszy. Pełny ekran, pusta rama, ani jednego słowa
            poza jednym. Tutaj historia zmienia kierunek: tłum zostaje za nami. */}
        <section className="wylom" aria-labelledby="wylom-title">
          <div className="wylom__rama" aria-hidden />
          <h2 id="wylom-title" className="wylom__tytul">
            Nie ma tu nic.
          </h2>
          <p className="wylom__opis">
            W całym tym tłumie reklam jedna jest pusta. Nie większa. Nie głośniejsza.
            Po prostu nie krzyczy.
          </p>
        </section>

        <section className="cta" aria-labelledby="cta-title">
          <h2 id="cta-title">Jeśli chcesz pogadać</h2>
          <p>
            Nie sprzedaję usług, nie szukam klientów, nie mam oferty. Jeśli widzisz
            w tym coś dla siebie albo masz coś do powiedzenia, napisz. Odpowiem,
            jak będę miał coś do dodania.
          </p>
          <a className="cta__mail" href="mailto:czesc@notboring.pl">
            czesc@notboring.pl
          </a>
        </section>
      </main>

      <footer className="footer layer">
        <p>notboring.pl — teksty po polsku, bez pośpiechu. Tekst redagowany ręcznie.</p>
      </footer>
    </>
  )
}
