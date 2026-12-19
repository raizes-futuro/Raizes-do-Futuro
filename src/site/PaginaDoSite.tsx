import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import '../components/ui/estilos.css';
import { useMovimentoReduzido } from '../components/ui';
import { ENDERECOS } from '../navegacao/rotas';
import { BotaoAcessibilidade } from './acessibilidade/BotaoAcessibilidade';
import { VLibras } from './acessibilidade/VLibras';
import { Menu } from './Menu';
import { Rodape } from './Rodape';

/* ---------------------------------------------------------------------------
   A moldura das páginas do site novo (página inicial, marcos e as próximas):
   menu no topo, rodapé no fim, rolagem suave das âncoras e a entrada dos
   blocos ao rolar. Cada página só escreve o próprio conteúdo.
--------------------------------------------------------------------------- */

/** Endereço da página inicial: os links do menu e do rodapé apontam para as seções dela. */
const INICIO = ENDERECOS.site;

/**
 * Entrada ao rolar: cada bloco com a classe `revelar` sobe e se endireita na
 * primeira vez que 15% dele aparece. A raiz ganha `data-revelando` só quando
 * isso vai rodar; sem JavaScript ou com menos movimento, tudo já está no lugar.
 */
function useRevelar(raiz: RefObject<HTMLElement>) {
  const reduzido = useMovimentoReduzido();

  useEffect(() => {
    const el = raiz.current;
    if (!el || reduzido || typeof IntersectionObserver === 'undefined') return;
    const blocos = Array.from(el.querySelectorAll<HTMLElement>('.revelar:not([data-revelado])'));
    const observador = new IntersectionObserver(
      entradas => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          entrada.target.setAttribute('data-revelado', '');
          observador.unobserve(entrada.target);
        }
      },
      { threshold: 0.15 },
    );
    blocos.forEach(b => observador.observe(b));
    el.setAttribute('data-revelando', '');
    return () => {
      observador.disconnect();
      el.removeAttribute('data-revelando');
    };
  }, [raiz, reduzido]);
}

type Props = {
  /**
   * `id` da capa em vídeo, se a página tiver uma. Com ela, o menu começa em
   * vidro sobre o vídeo; sem ela, já nasce sólido.
   */
  idCapa?: string;
  children: ReactNode;
};

export function PaginaDoSite({ idCapa, children }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);

  /* Âncoras rolam suave e param abaixo do menu fixo, só nas páginas do site. */
  useEffect(() => {
    const documento = document.documentElement;
    const antes = { comportamento: documento.style.scrollBehavior, folga: documento.style.scrollPaddingTop };
    documento.style.scrollBehavior = 'smooth';
    documento.style.scrollPaddingTop = '80px';
    return () => {
      documento.style.scrollBehavior = antes.comportamento;
      documento.style.scrollPaddingTop = antes.folga;
    };
  }, []);

  return (
    // data-identidade-nova: medidas com borda incluída (ver components/ui/estilos.css).
    // flow-root: a margem do rodapé fica dentro do fundo da página.
    <div
      ref={raiz}
      data-identidade-nova
      className="flow-root min-h-screen overflow-x-clip bg-bg font-sans text-corpo text-ink"
    >
      {/* Para quem navega pelo teclado: o primeiro Tab mostra este link, que pula o menu. */}
      <a
        href="#conteudo"
        className="sr-only rounded-full bg-mata text-botao text-white no-underline focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-pular focus:px-4.5 focus:py-3 focus:outline focus:outline-3 focus:outline-offset-2 focus:outline-foco"
      >
        Pular para o conteúdo
      </a>
      <Menu inicio={INICIO} idCapa={idCapa} />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Rodape inicio={INICIO} />
      <BotaoAcessibilidade />
      <VLibras />
    </div>
  );
}
