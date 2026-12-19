import { useEffect } from 'react';

/* ---------------------------------------------------------------------------
   VLibras, a tradução para Libras do governo federal (vlibras.gov.br).

   O arquivo do gov.br é pequeno: ele cria sozinho o botão na lateral direita
   da tela (dentro de um shadow DOM, fora do alcance do nosso CSS e da
   tradução de idioma). O intérprete em 3D, pesado, só é baixado quando a
   pessoa toca nesse botão.

   O script entra uma vez só, quando a primeira página do site abre. Depois
   disso o botão fica no <body> mesmo que a pessoa vá para o painel, então quem
   esconde é o CSS (`components/ui/estilos.css`): ele aparece só nas páginas do
   site novo e só em português, porque o VLibras só traduz do português.

   O acesso ao arquivo passa pelo servidor do governo, como em qualquer site
   que usa o VLibras.
--------------------------------------------------------------------------- */

export const ENDERECO_VLIBRAS = 'https://vlibras.gov.br/app/vlibras-plugin.js';

export function VLibras() {
  useEffect(() => {
    if (document.querySelector(`script[src="${ENDERECO_VLIBRAS}"]`)) return;
    const script = document.createElement('script');
    script.src = ENDERECO_VLIBRAS;
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return null;
}
