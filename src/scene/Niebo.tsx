import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { Sky } from 'three/examples/jsm/objects/Sky.js'
import * as THREE from 'three'

/**
 * Niebo: fizyczna atmosfera Three.js (Sky.js).
 *
 * To daje to, czego brakowało najbardziej: błękitne niebo z zachodzącym
 * słońcem, horyzont, poświatę. Wcześniej miałem płaskie tło — dlatego
 * bannery wyglądały jak naklejki, a nie jak billboardy przy drodze.
 *
 * Parametry dobrane pod "złotą godzinę": nisko nad horyzontem, ciepłe
 * światło, długie cienie — tak jak na zdjęciach z Twojego zrzutu.
 */
export function Niebo({ wschodSerca = 2.6 }: { wschodSerca?: number }) {
  const { scene } = useThree()

  useEffect(() => {
    const sky = new Sky()
    sky.scale.setScalar(450)

    const uniforms = sky.material.uniforms
    uniforms.turbidity.value = 6.5 // więcej mgiełki = cieplejsze, mniej "graficzne"
    uniforms.rayleigh.value = 1.8 // rozpraszanie — reguluje błękit
    uniforms.mieCoefficient.value = 0.006
    uniforms.mieDirectionalG.value = 0.8

    // Słońce nisko nad horyzontem — "złota godzina"
    const phi = THREE.MathUtils.degToRad(90 - wschodSerca)
    const theta = THREE.MathUtils.degToRad(115)
    const pozycjaSlonca = new THREE.Vector3().setFromSphericalCoords(1, phi, theta)
    uniforms.sunPosition.value.copy(pozycjaSlonca)

    scene.add(sky)
    scene.background = null // niebo rysuje się jako obiekt, nie tło

    return () => {
      scene.remove(sky)
      sky.geometry.dispose()
      sky.material.dispose()
    }
  }, [scene, wschodSerca])

  return null
}
