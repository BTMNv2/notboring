import { useEffect, useRef } from 'react'
import { PoleLinii } from './poleLinii'

/**
 * PoleLineii — tło strony: chaos linii na górze, cisza na dole.
 *
 * Przywiązane do całego okna (position: fixed), reaguje na scroll:
 * postep 0 (góra) = chaos, 1 (dół) = cisza.
 */
export function PoleLineii({ postep }: { postep: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const poleRef = useRef<PoleLinii | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const pole = new PoleLinii(canvas, 64)
    poleRef.current = pole
    pole.zmienRozmiar(window.innerWidth, window.innerHeight)

    const onResize = () => pole.zmienRozmiar(window.innerWidth, window.innerHeight)
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      pole.zatrzymaj()
      poleRef.current = null
    }
  }, [])

  // Przekazywanie postępu scrolla do pola
  useEffect(() => {
    poleRef.current?.ustawSpokoj(postep)
  }, [postep])

  return (
    <div
      aria-hidden
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </div>
  )
}
