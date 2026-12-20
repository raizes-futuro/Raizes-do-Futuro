import { useEffect, useState, useSyncExternalStore } from 'react';
import { Botao, Logo, juntar } from '../components/ui';
import { IDIOMAS, definirIdioma, idiomaAtual, ouvirIdioma } from '../lib/idioma.js';
import { useTema } from '../lib/tema.js';
import { URL_APP } from '../config.js';
import { ENDERECOS } from '../navegacao/rotas';

/* ---------------------------------------------------------------------------
   O menu do site: pílula fixa no topo, igual ao protótipo.

   Dois estados:
     · sobre a capa (vídeo escuro): vidro esverdeado e texto branco;
     · depois da capa, ou numa página sem capa: o fundo da página a 86%.

   Abaixo de 861px os links somem e ficam só a logo, o idioma, o tema e o
   botão. Abaixo de 640px o botão vira só o círculo com a seta, e abaixo de
   401px o nome ao lado do símbolo some (continua para o leitor de tela).
--------------------------------------------------------------------------- */

type Props = {
  /** Endereço da página inicial. As âncoras do menu (#ciclo) apontam para ela. */
  inicio?: string;
  /** `id` da capa em vídeo. Sem ela, o menu já nasce no estado sólido. */
  idCapa?: string;
};

const links = (inicio: string) => [
  { href: `${inicio}#ciclo`, rotulo: 'Como funciona' },
  { href: ENDERECOS.app, rotulo: 'App' },
  { href: ENDERECOS.marcos, rotulo: 'Marcos' },
  { href: ENDERECOS.contato, rotulo: 'Contato' },
];

/** Verdadeiro enquanto a capa ainda está atrás do menu. */
function useSobreCapa(idCapa?: string): boolean {
  const [sobre, setSobre] = useState(Boolean(idCapa));

  useEffect(() => {
    if (!idCapa) return undefined;
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const capa = document.getElementById(idCapa);
      // O menu fica sólido 90px antes do fim da capa, como no protótipo.
      setSobre(Boolean(capa) && window.scrollY <= (capa?.offsetHeight ?? 0) - 90);
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
    };
  }, [idCapa]);

  return Boolean(idCapa) && sobre;
}

function useIdiomaAtual() {
  return useSyncExternalStore(ouvirIdioma, idiomaAtual, () => 'pt' as const);
}

function SeletorIdioma() {
  const atual = useIdiomaAtual();
  return (
    // translate="no": cada idioma se apresenta no próprio nome.
    <div role="group" aria-label="Idioma" translate="no" className="ml-auto mr-1.5 flex flex-none items-center max-sm:mr-0.5">
      {IDIOMAS.map((idioma, i) => (
        <span key={idioma.id} className="flex items-center">
          {i > 0 && (
            <span aria-hidden="true" className="text-idioma font-normal opacity-30 max-sm:text-mini">
              /
            </span>
          )}
          <button
            type="button"
            lang={idioma.html}
            aria-label={idioma.nome}
            aria-pressed={atual === idioma.id}
            onClick={() => void definirIdioma(idioma.id)}
            className={juntar(
              'm-0 h-11 cursor-pointer border-0 bg-transparent px-1.25 font-sans text-idioma text-inherit',
              'opacity-45 transition-opacity duration-rapido hover:opacity-80 aria-pressed:opacity-100',
              'focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-foco',
              'max-sm:px-0.75 max-sm:text-mini max-sm:font-semibold',
            )}
          >
            {idioma.rotulo}
          </button>
        </span>
      ))}
    </div>
  );
}

function BotaoTema() {
  const { efetivo, escolher } = useTema();
  const escuro = efetivo === 'dark';
  const rotulo = escuro ? 'Mudar para modo claro' : 'Mudar para modo escuro';
  return (
    <button
      type="button"
      aria-label={rotulo}
      title={escuro ? 'Modo claro' : 'Modo escuro'}
      onClick={() => escolher(escuro ? 'light' : 'dark')}
      className={juntar(
        'm-0 mr-2 grid size-11 flex-none cursor-pointer place-items-center rounded-full fundo-translucido',
        'border border-solid border-line p-0 text-ink transition-colors duration-rapido hover:bg-soft',
        'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco',
        'max-sm:mr-1.5 max-sm:size-9.5',
      )}
    >
      {escuro ? (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
        </svg>
      )}
    </button>
  );
}

export function Menu({ inicio = ENDERECOS.site, idCapa }: Props) {
  const sobreCapa = useSobreCapa(idCapa);

  return (
    <nav
      aria-label="Principal"
      className={juntar(
        'fixed inset-x-3.5 top-3.5 z-50 mx-auto flex max-w-pilha items-center justify-between gap-4',
        'rounded-full border border-solid p-2.5 pl-4.5 backdrop-blur-menu',
        'transition-colors duration-medio max-xs:pl-3',
        sobreCapa ? 'border-white/20 bg-vidro text-white' : 'border-line text-ink menu-solido',
      )}
    >
      <a href={inicio} className="flex flex-none items-center gap-2 whitespace-nowrap text-marca text-inherit no-underline max-sm:text-marca-celular">
        <Logo forma="simbolo" largura={28} alt="" className="max-sm:w-6" />
        <span className="max-xs:sr-only">Raízes do Futuro</span>
      </a>

      {/* Com a letra aumentada no botão de acessibilidade, os links não cabem na pílula (ela tem largura
          máxima) ao lado do idioma: somem, como no celular. Continuam no rodapé. */}
      <div className="mx-auto hidden gap-5 text-pequeno letra-grande:hidden menu:flex menu-largo:absolute menu-largo:left-1/2 menu-largo:m-0 menu-largo:-translate-x-1/2 menu-largo:gap-6.5">
        {links(inicio).map((link) => (
          <a key={link.href} href={link.href} className="text-inherit no-underline opacity-90 hover:underline hover:opacity-100">
            {link.rotulo}
          </a>
        ))}
      </div>

      <SeletorIdioma />
      <BotaoTema />

      {/* Leva direto ao app de verdade, em nova aba (o mesmo link da página do app). */}
      <Botao
        variante="claro"
        href={URL_APP}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-none max-sm:gap-0 max-sm:p-1.5"
      >
        <span className="max-sm:sr-only">Acessar app</span>
        <span className="sr-only"> (abre em nova aba)</span>
      </Botao>
    </nav>
  );
}
