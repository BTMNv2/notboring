/**
 * FALA — raymarchingowa tafla płynu.
 *
 * Dlaczego raymarching, a nie geometria:
 * Gładkie, organiczne formy (ciecz, fala, metal) to dokładnie ten przypadek,
 * w którym shader bije siatkę wielokątów. Nie potrzebujemy tekstur, modeli,
 * asfaltu ani trawy — wszystko liczy się z równań. To dlatego strony
 * "premium" wybierają ten kierunek: nie mają udawać świata, tylko pokazać
 * materię.
 *
 * Narracja sterowana uInk:
 *   1.0 — burzliwa, zmarszczona tafla (tłum reklam, chaos)
 *   0.0 — gładka, lustrzana powierzchnia (pomysł, spokój)
 *
 * Kursor deformuje falę — dotyk miota wodę, jak w prawdziwym płynie.
 */

export const vertexFali = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0); // pełnoekranowy trójkąt/kwadrat
  }
`

export const fragmentFali = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2  uResolution;
  uniform vec2  uKursor;     // pozycja kursora w UV (0..1)
  uniform float uKursorSila; // 0..1, zanika gdy kursor stoi
  uniform float uInk;        // 1 = burzliwa, 0 = lustrzana

  // --- Szum ---
  float rand(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(rand(i), rand(i + vec2(1.0, 0.0)), u.x),
      mix(rand(i + vec2(0.0, 1.0)), rand(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * valueNoise(p);
      p = rot * p * 2.02;
      a *= 0.52;
    }
    return v;
  }

  // --- SDF: faliste, miękkie wzniesienia ---
  float fala(vec3 p) {
    // Wysokość: suma kilku warstw szumu, modulowana przez uInk
    float t = uTime * 0.16;

    float h = 0.0;
    h += sin(p.x * 0.72 + t * 1.3) * cos(p.z * 0.55 - t * 0.9) * 0.30;
    h += fbm(p.xz * 0.42 + t * 0.45) * 0.62;
    h += valueNoise(p.xz * 1.35 - t * 0.6) * 0.16;

    // Burzliwość: im wyższe uInk, tym większa amplituda i drobniejsze zmarszczki.
    float amplituda = mix(0.26, 0.85, uInk);
    h *= amplituda;

    // Dodatkowe drobne zmarszczki przy burzy — subtelne, ale czytelne
    h += uInk * fbm(p.xz * 4.0 + t * 1.1) * 0.05;

    // Wzniesienie "pomysłu": w centrum, gdy uInk dąży do 0 — mierzchołek
    // Potrzebny, żeby po ustaniu burzy coś WYRAŻNEGO zostało zamiast płaskiej tafli.
    float odSrodka = length(p.xz - vec2(0.0, -1.0));
    h += (1.0 - uInk) * smoothstep(2.4, 0.1, odSrodka) * 0.22;

    // Skorupa: odcinamy przy dolnym poziomie, żeby dostać grzbiet fali
    float skorupa = -(p.y - 0.0) + h;
    return skorupa;
  }

  // --- Normalna przez gradient SDF ---
  vec3 normalna(vec3 p) {
    const vec2 e = vec2(0.0015, 0.0);
    float d = fala(p);
    return normalize(vec3(
      fala(p + e.xyy) - d,
      fala(p + e.yxy) - d,
      fala(p + e.yyx) - d
    ));
  }

  // --- Odbicia i odblaski ---
  vec3 otoczenie(vec3 dir) {
    // Proste "niebo studyjne": ciemny górny pułap, ciepły horyzont,
    // chłodny dół. To daje tej kokonowej, metalicznej głębi.
    vec3 gora = vec3(0.16, 0.15, 0.24);
    vec3 horyzont = vec3(0.72, 0.52, 0.34);
    vec3 dol = vec3(0.06, 0.05, 0.09);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 c = mix(dol, horyzont, smoothstep(0.0, 0.52, h));
    c = mix(c, gora, smoothstep(0.5, 1.0, h));
    // Ciepłe światło "od okna" po prawej — charakterystyczny błysk
    float okno = smoothstep(0.55, 0.95, dot(dir, normalize(vec3(0.75, 0.35, 0.55))));
    c += vec3(1.0, 0.72, 0.42) * okno * 0.85;
    return c;
  }

  float fresnel(float cosTheta) {
    return pow(clamp(1.0 - cosTheta, 0.0, 1.0), 4.0);
  }

  void main() {
    // Współrzędne z zachowaniem proporcji
    vec2 uv = vUv;
    vec2 p = (uv * uResolution - uResolution * 0.5) / uResolution.y;

    // KAMERA: z góry pod kątem, patrzy na taflę.
    // Wcześniej stała nisko (y=2.05) i patrzyła poziomo — promienie
    // nigdy nie opadały do powierzchni fali, więc trafienia było zero
    // i widać było tylko tło. Teraz kamera jest wysoko, a promień idzie w dół.
    vec3 ro = vec3(0.0, 2.6, 4.2);
    ro.xz += vec2(uKursor.x - 0.5, uKursor.y - 0.5) * 0.35;
    // cel: środek tafli, lekko poniżej kamery
    vec3 cel = vec3(0.0, -0.35, -1.4);
    vec3 rd = normalize(cel - ro + vec3(p.x * 1.35, p.y * 1.35, 0.0));
    rd = normalize(rd + vec3((uKursor.x - 0.5) * 0.06, 0.0, 0.0));

    // Marsz przez pole odległości: 90 kroków, dokładność 0.002
    float t = 0.0;
    float trafienie = -1.0;
    vec3 pozycja = vec3(0.0);
    for (int i = 0; i < 90; i++) {
      pozycja = ro + rd * t;
      float d = fala(pozycja);
      if (d < 0.0016) { trafienie = 1.0; break; }
      t += d * 0.72;           // lekki "overshoot" — szybszy marsz
      if (t > 26.0) break;
    }

    // Gładki gradient tła: ciepły horyzont w dole, chłodny mrok w górze
    float gradientTla = vUv.y;
    vec3 kolTla = mix(vec3(0.055, 0.045, 0.075), vec3(0.13, 0.10, 0.17), gradientTla);

    vec3 kol = kolTla;

    if (trafienie > 0.0) {
      vec3 n = normalna(pozycja);

      // Odbicie: patrzymy, gdzie promień odbity trafia "w otoczenie"
      vec3 odbicie = reflect(rd, n);
      vec3 env = otoczenie(odbicie);

      // Fresnel: przy krawędziach tafla odbija mocniej (jak woda)
      float cosT = clamp(dot(-rd, n), 0.0, 1.0);
      float f = fresnel(cosT);

      // Wierzchołek fali: na grzbietach dodajemy światło
      float swiatlo = clamp(dot(n, normalize(vec3(0.6, 0.8, 0.3))), 0.0, 1.0);
      swiatlo = pow(swiatlo, 1.6) * 0.5;

      // Głębia: im dalej od kamery, tym ciemniej (mgła głębi)
      float glebia = smoothstep(0.0, 20.0, t);

      // Kolor tafli: ciemny fiolet z ciepłym odbiciem
      vec3 bazowa = vec3(0.10, 0.075, 0.14);
      kol = mix(bazowa + swiatlo, env, 0.55 + f * 0.45);
      kol = mix(kol, kolTla, glebia * 0.55);

      // Kursor "dotyka" wody: lokalny błysk w miejscu kursora
      float odKursora = length(uv - uKursor);
      kol += vec3(1.0, 0.72, 0.42) * uKursorSila * smoothstep(0.22, 0.0, odKursora) * 0.35;

      // Im mniejsze uInk (spokój), tym większy blask "pomysłu"
      float blask = (1.0 - uInk) * smoothstep(0.55, 0.0, length(p - vec2(0.0, -0.18)));
      kol += vec3(1.0, 0.62, 0.28) * blask * 0.22;
    }

    // Winieta — delikatna, wbudowana w shader (post-processing dodaje drugą)
    float v = 1.0 - dot(vUv - 0.5, vUv - 0.5) * 0.85;
    kol *= clamp(v, 0.0, 1.0);

    gl_FragColor = vec4(kol, 1.0);
  }
`
