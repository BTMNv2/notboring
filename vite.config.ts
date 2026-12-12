import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

/**
 * Dwa tryby:
 *  - normalny (`vite build`)      -> dist/ z osobnymi plikami, do publikacji na serwerze
 *  - `vite build --mode jeden`    -> JEDEN plik HTML do otwarcia z dysku (klik-klik),
 *    ma w środku cały kod i scenę 3D, więc działa bez internetu i bez serwera.
 */
export default defineConfig(({ mode }) => {
  const jedenPlik = mode === 'jeden'

  return {
    base: './',
    plugins: [react(), ...(jedenPlik ? [viteSingleFile()] : [])],
    build: {
      outDir: jedenPlik ? 'strona-jednym-plikiem' : 'dist',
      emptyOutDir: true,
      assetsInlineLimit: jedenPlik ? 100_000_000 : 4096,
      cssCodeSplit: !jedenPlik,
      rollupOptions: jedenPlik
        ? {}
        : {
            input: {
              main: 'index.html',
              akta: 'akta/index.html',
            },
            output: {
              manualChunks: {
                three: ['three'],
                r3f: ['@react-three/fiber'],
                react: ['react', 'react-dom'],
              },
            },
          },
    },
  }
})
