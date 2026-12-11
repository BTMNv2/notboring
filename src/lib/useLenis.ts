import { useEffect } from 'react'
import Lenis from 'lenis'

/**
 * Płynny scroll (Lenis).
 *
 * Ważne: szanujemy reduced motion — wtedy w ogóle nie instalujemy.
 * To nie "ukryte" Lenis: scroll ma działać natywnie, Lenis tylko go wygładza,
 * więc dostępność (klawiatura, skróty, znajdź) pozostaje.
 */
export function useLenis(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      // Nie przechwytujemy touchpada na mobile — tam natywny scroll jest lepszy.
      syncTouch: false,
    })

    let raf = 0
    const loop = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
    }
  }, [enabled])
}
