import { useEffect, useRef, useState } from 'react'

/**
 * Śledzi scroll strony jako wartość 0..1, ale tylko przez pierwszy ekran-film.
 *
 * Celowo NIE nasłuchuję co piksela — cały scenariusz mieści się w pierwszych
 * ~2 ekranach. Dalsza strona to już treść, którą się czyta, i tam tło ma być spokojne.
 */
export function useScrollProgress(distanceVh = 200) {
  const [progress, setProgress] = useState(0)
  const raf = useRef<number | null>(null)

  useEffect(() => {
    const onScroll = () => {
      if (raf.current !== null) return
      raf.current = requestAnimationFrame(() => {
        const max = (distanceVh / 100) * window.innerHeight
        const raw = window.scrollY / Math.max(max, 1)
        setProgress(Math.min(1, Math.max(0, raw)))
        raf.current = null
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf.current !== null) cancelAnimationFrame(raf.current)
    }
  }, [distanceVh])

  return progress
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
