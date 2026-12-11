import { useEffect, useState } from 'react'

/**
 * Śledzi scroll CAŁEJ strony jako wartość 0..1.
 *
 * Historia sceny 3D rozgrywa się przez całą stronę — kamera ma przejechać
 * przez miasto reklam, a potem przez wyłom, aż po finałową przestrzeń.
 * Dlatego liczymy postęp względem pełnej długości dokumentu, nie pierwszych
 * kilku ekranów.
 */
export function useScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    // Bez requestAnimationFrame: prosty odczyt na każdym zdarzeniu scrolla.
    // Wcześniejsza wersja z rAF nie aktualizowała stanu w tej przeglądarce —
    // a rAF nie jest tu do niczego potrzebny.
    const odczyt = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const raw = window.scrollY / Math.max(max, 1)
      setProgress(Math.min(1, Math.max(0, raw)))
    }
    odczyt()
    window.addEventListener('scroll', odczyt, { passive: true })
    window.addEventListener('resize', odczyt)
    // Lenis czasem nie wywołuje scroll na window — dodatkowy zapas na interwał.
    const timer = window.setInterval(odczyt, 250)
    return () => {
      window.removeEventListener('scroll', odczyt)
      window.removeEventListener('resize', odczyt)
      window.clearInterval(timer)
    }
  }, [])

  return progress
}

/**
 * 0..1 — jak bardzo dana sekcja jest w kadrze.
 * 0 = dopiero wchodzi od dołu, 1 = wychodzi górą.
 */
export function useSectionProgress(selektor: string) {
  const [v, setV] = useState(0)
  useEffect(() => {
    const el = document.querySelector(selektor) as HTMLElement | null
    if (!el) return
    const onScroll = () => {
      const r = el.getBoundingClientRect()
      const h = window.innerHeight
      // Środek sekcji względem środka ekranu. -1 = poniżej, +1 = powyżej.
      const srodek = r.top + r.height / 2
      const odchylenie = (srodek - h / 2) / (h / 2 + r.height / 2)
      setV(Math.max(0, Math.min(1, odchylenie)))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [selektor])
  return v
}

/** Czy użytkownik prosi o mniej ruchu (Accessibility / bateria / motion sickness). */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

/** Czy urządzenie wygląda na słabe (brak WebGL2 / mała pamięć). */
export function useSupportsWebGL() {
  const [ok, setOk] = useState(true)
  useEffect(() => {
    try {
      const c = document.createElement('canvas')
      const gl = c.getContext('webgl2') || c.getContext('webgl')
      setOk(Boolean(gl))
    } catch {
      setOk(false)
    }
  }, [])
  return ok
}
