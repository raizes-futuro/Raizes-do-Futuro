import { useEffect, useRef, type RefObject } from 'react';
import '../components/ui/estilos.css';
import { useMovimentoReduzido } from '../components/ui';
import { ENDERECOS } from '../navegacao/rotas';
import { Capa } from './Capa';
import { Menu } from './Menu';
import { Rodape } from './Rodape';
import { Ciclo } from './secoes/Ciclo';
import { Cofre } from './secoes/Cofre';
import { Compromissos } from './secoes/Compromissos';
import { Equipe } from './secoes/Equipe';
import { Metas } from './secoes/Metas';
import { PerguntasFrequentes } from './secoes/PerguntasFrequentes';
import { Problema } from './secoes/Problema';
import { ProximoPasso } from './secoes/ProximoPasso';
import { SecaoApp } from './secoes/SecaoApp';

/* ---------------------------------------------------------------------------
   A página inicial, conforme o protótipo e a skill de design.

   A ordem segue a regra da equipe para explicar o projeto: capa → problema →
   compromissos → como funciona (ciclo) → Fundo Infância (cofre) → app →
   metas → próximo passo → equipe → perguntas.
--------------------------------------------------------------------------- */

/** Endereço desta página: os links do menu e do rodapé apontam para as seções dela. */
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

export default function PaginaInicial() {
  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);

  /* Âncoras rolam suave e param abaixo do menu fixo, só nesta página. */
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
      <Menu inicio={INICIO} idCapa="inicio" />
      <main>
        <Capa id="inicio" />
        <Problema />
        <Compromissos />
        <Ciclo />
        <Cofre />
        <SecaoApp />
        <Metas />
        <ProximoPasso />
        <Equipe />
        <PerguntasFrequentes />
      </main>
      <Rodape inicio={INICIO} />
    </div>
  );
}
