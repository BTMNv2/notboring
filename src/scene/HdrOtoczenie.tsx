import { useLoader, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'

/**
 * Oświetlenie studyjne z prawdziwego HDR.
 *
 * Dlaczego prawdziwy HDR, a nie RoomEnvironment:
 * Skill awwwards-3d: "The HDRI you choose is a STRONGER COLOR DECISION
 * than your material colors". RoomEnvironment daje ~80% efektu i to
 * widac: metal i szklo wychodza plaskie jak landrynka.
 *
 * Uzywamy studio_small_03 (Polyhaven, CC0) - "soft three-point feel,
 * the default for product showcase".
 *
 * HDR używamy jako:
 *  1. scene.environment - odbicia na materiale
 *  2. jest przyciemniony, żeby tło strony pozostało ciemne
 */
export function HdrOtoczenie({ intensywnosc = 1.0 }: { intensywnosc?: number }) {
  const { gl, scene } = useThree()
  const hdr = useLoader(RGBELoader, './hdri/studio_small_03_1k.hdr')

  useEffect(() => {
    if (!hdr) return

    // PMREM: przepakowuje HDR tak, żeby materiał się o niego odbijał.
    const pmrem = new THREE.PMREMGenerator(gl)
    pmrem.compileEquirectangularShader()

    hdr.mapping = THREE.EquirectangularReflectionMapping
    const otoczenie = pmrem.fromEquirectangular(hdr)
    scene.environment = otoczenie.texture
    scene.environmentIntensity = intensywnosc

    // Tło sceny zostaje papierowe — ustawia je <color attach="background">
    // w Scene.tsx. Wcześniej było tu `scene.background = null`, co przy
    // `alpha: false` czyściło canvas na czarno i hero robiło się ciemne.

    return () => {
      otoczenie.dispose()
      pmrem.dispose()
      scene.environment = null
    }
  }, [gl, scene, hdr, intensywnosc])

  return null
}
