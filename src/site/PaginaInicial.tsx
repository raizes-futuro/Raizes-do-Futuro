import { useEffect } from 'react';
import '../components/ui/estilos.css';
import { ENDERECOS } from '../navegacao/rotas';
import { Capa } from './Capa';
import { Menu } from './Menu';
import { Rodape } from './Rodape';

/* ---------------------------------------------------------------------------
   A página inicial nova, conforme o protótipo e a skill de design.

   Etapa 3a: o menu, a capa em vídeo, o rodapé e a troca de tema. As seções do
   meio (problema, compromissos, ciclo, cofre, app, metas, próximo passo,
   equipe e perguntas) chegam na 3b. Até lá, esta página mora em /novo e a
   raiz continua com o site atual. Ver docs/ROTAS.md.
--------------------------------------------------------------------------- */

/** Endereço desta página enquanto ela não ocupa a raiz (etapa 3b). */
const INICIO = ENDERECOS.siteNovo;

export default function PaginaInicial() {
  /* Âncoras rolam suave e param abaixo do menu fixo, só nesta página. */
  useEffect(() => {
    const raiz = document.documentElement;
    const antes = { comportamento: raiz.style.scrollBehavior, folga: raiz.style.scrollPaddingTop };
    raiz.style.scrollBehavior = 'smooth';
    raiz.style.scrollPaddingTop = '80px';
    return () => {
      raiz.style.scrollBehavior = antes.comportamento;
      raiz.style.scrollPaddingTop = antes.folga;
    };
  }, []);

  return (
    // data-identidade-nova: medidas com borda incluída (ver components/ui/estilos.css).
    // flow-root: a margem do rodapé fica dentro do fundo da página.
    <div data-identidade-nova className="flow-root min-h-screen overflow-x-clip bg-bg font-sans text-corpo text-ink">
      <Menu inicio={INICIO} idCapa="inicio" />
      <main>
        <Capa id="inicio" />
      </main>
      <Rodape inicio={INICIO} />
    </div>
  );
}
