import { useEffect } from 'react'

/**
 * AKTA — podstrona z pełnym case study.
 *
 * Na głównej stronie zostaje tylko zajawka („Akta" w arkuszu). Tutaj leży
 * cały materiał: akta sprawy, którą branża nagrodziła dwa razy, zanim
 * ktokolwiek sprawdził, czy nie jest kopią.
 *
 * Strona jest osobnym wejściem Vite (`akta/index.html`), więc ma własny URL:
 * /akta/ — da się ją wysłać komuś bez tłumaczenia „przewiń do sekcji".
 */
export function Akta() {
  useEffect(() => {
    document.title = 'Akta — kampania, która wygrała wszystko'
  }, [])

  return (
    <main className="akta">
      <nav className="akta__powrot" aria-label="Powrót">
        <a href="../">← wróć do arkusza</a>
      </nav>

      <article className="akta__tresc">
        <header className="akta__naglowek">
          <p className="akta__sygnatura">Akta</p>
          <h1>Kampania, która wygra<span className="litera">ł</span>a wszystko</h1>
          <p className="akta__lead">
            Sprawa z 2019 roku. Dwie nagrody branżowe, dwa tysiące na prawnika,
            trzydzieści spotkań. I jedno zdanie, którego nikt nie przeczytał
            do końca.
          </p>
        </header>

        <div className="akta__tekst">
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

          <p className="akta__zwrot">A teraz to, czego nie było w briefie.</p>

          <p>
            W 2022 usiadłem z człowiekiem, który tę kampanię zgłaszał na konkurs.
            Spytałem, co było w niej wyjątkowego.
          </p>
          <p>Popatrzył na mnie, jakby pytał o punkt, który wypadł z prezentacji.</p>
          <blockquote className="akta__cytat">
            — Że nikt nie zapytał, po co to robimy — powiedział. — Nie czytali.
            Klikali „zatwierdź" i szli na obiad.
          </blockquote>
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
          <blockquote className="akta__cytat">
            — Kiedyś tak — powiedział. — Teraz patrzę na półkę. Mam siedem nagród
            za jedną kampanię.
          </blockquote>
          <p className="akta__koniec">Ta kampania przestała istnieć w 2021. Półka nie.</p>
        </div>

        <aside className="akta__dopisek">
          <p>Skład jury czyta się do końca. Nikt nie czyta do końca.</p>
        </aside>
        <aside className="akta__dopisek">
          <p>Brief na dwanaście stron. Cel zmieścił się w jednym zdaniu.</p>
        </aside>
      </article>

      <footer className="akta__stopka">
        <p>
          <a href="../">← wróć do arkusza</a>
          <span aria-hidden>·</span>
          <a href="mailto:czesc@notboring.pl">czesc@notboring.pl</a>
        </p>
      </footer>
    </main>
  )
}
