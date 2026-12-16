import { defineConfig } from 'vitest/config';

/* Testes do módulo de Validação de Coleta.
   Ficam separados do runner antigo (`npm test`, que empacota JSX com esbuild à
   mão): aquele roda o app no navegador, este roda lógica pura e IndexedDB em
   Node. Misturar os dois só faria um esconder a falha do outro.

   Os componentes da identidade nova (src/components e src/site) também rodam aqui, cada
   teste ao lado do componente. Eles precisam de DOM: o arquivo de teste pede
   `// @vitest-environment jsdom` na primeira linha, e o resto continua em Node. */
export default defineConfig({
  test: {
    include: [
      'testes/validacao/**/*.test.ts',
      'src/components/**/*.test.tsx',
      'src/site/**/*.test.tsx',
      'src/navegacao/**/*.test.ts',
    ],
    environment: 'node',
    setupFiles: ['testes/validacao/preparo.ts'],
  },
});
