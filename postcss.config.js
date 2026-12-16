/* O Vite lê este arquivo sozinho. O Tailwind só gera CSS onde encontra
   `@tailwind` (hoje, src/components/ui/estilos.css); os outros arquivos CSS
   passam por ele sem mudança. */
export default {
  plugins: { tailwindcss: {} },
};
