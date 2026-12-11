import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

/**
 * POTOK RENDEROWANIA — to jest różnica między "Three.js demo" a sceną,
 * która wygląda kinowo.
 *
 * Wcześniej renderer był domyślny: bez tone mappingu, bez odbić, bez
 * post-processingu. Wszystko wyglądało płasko ("WebGL-ish").
 *
 * Warstwy w kolejności (według awwwards-3d):
 *  1. ACESFilmicToneMapping + sRGB — filmowa odpowiedź koloru
 *  2. RoomEnvironment jako scene.environment — odbicia dla metali (bez tego
 *     każdy metal to czarna plama)
 *  3. EffectComposer: render → bloom → winieta → grain → output
 */

/** Winieta + ziarno: jeden shader, dwa efekty, tanie. */
const VignetteGrainShader = {
  uniforms: {
    tDiffuse: { value: null },
    vignette: { value: 0.42 },
    grain: { value: 0.045 },
    czas: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision mediump float;
    uniform sampler2D tDiffuse;
    uniform float vignette;
    uniform float grain;
    uniform float czas;
    varying vec2 vUv;

    float losowe(vec2 p) {
      return fract(sin(dot(p, vec2(12.9898, 78.233)) + czas) * 43758.5453);
    }

    void main() {
      vec4 kolor = texture2D(tDiffuse, vUv);

      // Winieta: przyciemnia brzegi, skupia wzrok na środku.
      vec2 srodek = vUv - 0.5;
      float v = 1.0 - dot(srodek, srodek) * vignette * 2.4;
      kolor.rgb *= clamp(v, 0.0, 1.0);

      // Ziarno: filmowa niedoskonałość. Bardzo delikatne.
      float n = losowe(vUv * 1000.0) - 0.5;
      kolor.rgb += n * grain;

      gl_FragColor = kolor;
    }
  `,
}

/**
 * Tworzy kompletny potok renderowania: odbiorca+scena+kamera.
 * Zwraca composer i funkcję renderującą.
 */
export function utworzPotok(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  opcje: { bloom?: number; vignette?: number; grain?: number } = {}
) {
  // 1. TONE MAPPING — non-negotiable
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  renderer.outputColorSpace = THREE.SRGBColorSpace

  // 2. ŚRODOWISKO — dla metali i szkła
  const pmrem = new THREE.PMREMGenerator(renderer)
  const srodowisko = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = srodowisko.texture
  scene.environmentIntensity = 0.85
  pmrem.dispose()

  // 3. COMPOSER
  const composer = new EffectComposer(renderer)
  composer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  composer.setSize(window.innerWidth, window.innerHeight)

  const render = new RenderPass(scene, camera)
  composer.addPass(render)

  // Bloom — tylko jasne miejsca (słońce, odbicia na metalach)
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    opcje.bloom ?? 0.42, // strength
    0.5, // radius
    0.85 // threshold — poniżej tego nie świeci
  )
  composer.addPass(bloom)

  // Winieta + ziarno
  const wignetaZiarno = new ShaderPass(VignetteGrainShader)
  wignetaZiarno.uniforms.vignette.value = opcje.vignette ?? 0.42
  wignetaZiarno.uniforms.grain.value = opcje.grain ?? 0.045
  composer.addPass(wignetaZiarno)

  // OutputPass — aplikuje tone mapping i kolor sRGB na końcu
  composer.addPass(new OutputPass())

  return {
    composer,
    bloom,
    wignetaZiarno,
    renderuj: (czas: number) => {
      wignetaZiarno.uniforms.czas.value = czas
      composer.render()
    },
    zmienRozmiar: (w: number, h: number) => {
      composer.setSize(w, h)
      bloom.setSize(w, h)
    },
  }
}
