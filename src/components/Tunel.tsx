import { useEffect, useRef, useState } from 'react'
import './tunel.css'

/**
 * TUNEL — korytarz cudzych kampanii.
 *
 * Blok `gallery-tunnel` z rejestru HyperFrames leży w `public/tunel/tunel.html`
 * jako samodzielna kompozycja. Osadzamy go w iframe (ten sam origin), a scroll
 * steruje jego timeline'em przez `seek()` — tunel jedzie dokładnie wtedy, gdy
 * czytelnik jedzie. Zero wideo, zero kompresji, pełna ostrość.
 *
 * Gdy iframe nie wstanie (brak WebGL, blokada), sekcja zostaje jako pusta
 * papierowa tafla — nie wysypuje layoutu.
 */

const CZAS_TRWANIA = 12

type OknoTunelu = Window & {
  __tunel?: { duration: number; seek: (t: number) => boolean }
}

export function Tunel({ reducedMotion }: { reducedMotion: boolean }) {
  const ramka = useRef<HTMLDivElement>(null)
  const iframe = useRef<HTMLIFrameElement>(null)
  const [gotowy, setGotowy] = useState(false)

  useEffect(() => {
    const box = ramka.current
    const frame = iframe.current
    if (!box || !frame) return

    let raf = 0
    let widoczny = false

    const seek = (t: number) => {
      const w = frame.contentWindow as OknoTunelu | null
      w?.__tunel?.seek(t)
    }

    const update = () => {
      raf = 0
      if (!widoczny) return
      const r = box.getBoundingClientRect()
      const vh = window.innerHeight
      // 0 — sekcja wchodzi od dołu, 1 — wychodzi górą.
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)))
      seek(p * CZAS_TRWANIA)
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    // Bez ruchu: jedna klatka i koniec.
    if (reducedMotion) {
      frame.addEventListener('load', () => seek(0), { once: true })
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        widoczny = entries[0]?.isIntersecting ?? false
        if (widoczny) update()
      },
      { rootMargin: '200px 0px' }
    )
    io.observe(box)

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      io.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reducedMotion])

  return (
    <div className={`tunel__ramka${gotowy ? ' tunel__ramka--gotowa' : ''}`} ref={ramka}>
      <iframe
        ref={iframe}
        className="tunel__iframe"
        src="./tunel/tunel.html"
        title="Tunel — korytarz cudzych kampanii"
        loading="lazy"
        onLoad={() => setGotowy(true)}
        tabIndex={-1}
        aria-hidden="true"
      />
      {!gotowy && <div className="tunel__zapas" aria-hidden />}
    </div>
  )
}
