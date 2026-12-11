/**
 * Shader tafli wody z atramentem — paleta A (fiolet + ciepły pomarańcz).
 *
 * Narracja: atrament (fiolet) pokrywa taflę na starcie. Scroll go rozrzedza,
 * odsłaniając ciepłą wodę pod spodem. To rdzeń strony: nuda się rozpływa.
 */

export const waterVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

export const waterFrag = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uInkLevel;

  // Do 12 kropel atramentu: xy = pozycja, z = promień, w = siła.
  uniform vec4 uDrops[12];
  uniform int uDropCount;

  // Ślad kursora: xy = pozycja uv, z = aktywność.
  uniform vec4 uPointer;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;

    // Delikatny ruch tafli
    vec2 flow = vec2(
      fbm(uv * 2.6 + uTime * 0.025),
      fbm(uv * 2.6 + 9.3 - uTime * 0.02)
    ) * 0.045;
    vec2 warped = uv + flow;

    // Kropelki atramentu — łączymy "screen", żeby się nie wypalały w czerń
    float ink = 0.0;
    for (int i = 0; i < 12; i++) {
      if (i >= uDropCount) break;
      vec4 d = uDrops[i];
      float dist = distance(warped, d.xy);
      float core = 1.0 - smoothstep(d.z * 0.35, d.z, dist);
      float halo = 1.0 - smoothstep(d.z, d.z * 1.7, dist);
      float blob = clamp(core * d.w + halo * d.w * 0.26, 0.0, 1.0);
      ink = 1.0 - (1.0 - ink) * (1.0 - blob);
    }

    // Ślad kursora miesza wodę (nie zostawia stałego śladu)
    float pdist = distance(uv, uPointer.xy);
    float pTouch = (1.0 - smoothstep(0.0, 0.1, pdist)) * uPointer.z;
    ink = clamp(ink + pTouch * 0.6, 0.0, 1.0);

    // Zdolność atramentu: pełny na starcie (1), zanika przy scrollu (0).
    // Sufit 0.9 — zawsze widać, że to woda, nie plama.
    float strength = clamp(ink * uInkLevel * 0.9, 0.0, 1.0);

    // Paleta A — woda musi być WIDOCZNA, nie ledwie jaśniejsza od tła.
    vec3 waterWarm = vec3(0.298, 0.176, 0.114);   // ciepła woda, bursztynowa
    vec3 waterDeep = vec3(0.129, 0.094, 0.176);   // głębia — wiśniowy fiolet
    vec3 violetInk = vec3(0.196, 0.145, 0.294);   // atrament fioletowy (jaśniejszy)
    vec3 lightAmber = vec3(0.949, 0.663, 0.231);  // odblask #F2A93B

    // Baza: woda ciepła przechodząca w fioletową głębię (falowanie)
    float depthMix = fbm(warped * 3.2 + uTime * 0.02);
    vec3 water = mix(waterDeep, waterWarm, depthMix);

    // Atrament: fioletowy, ale nie czarny — ma czytać się jako "farba w wodzie"
    vec3 color = mix(water, violetInk, strength);

    // Odblaski — falowanie daje drobne refleksy światła
    float spec = pow(fbm(warped * 7.0 + uTime * 0.05), 3.0);
    color += lightAmber * spec * (1.0 - strength * 0.7) * 0.55;

    // Winieta — skupia wzrok
    float v = smoothstep(1.25, 0.35, length(uv - 0.5));
    color *= mix(0.42, 1.0, v);

    gl_FragColor = vec4(color, 1.0);
  }
`
