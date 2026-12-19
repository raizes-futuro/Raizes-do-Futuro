import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import { Interruptor, juntar } from '../../components/ui';
import {
  TAMANHOS_LETRA,
  mudarPreferencias,
  ouvirPreferencias,
  preferenciasAtuais,
  voltarAoPadrao,
  type Interruptor as ChaveInterruptor,
} from './preferencias';

/* ---------------------------------------------------------------------------
   O botão de acessibilidade do site: fica no canto inferior esquerdo (o do
   VLibras fica na lateral direita) e abre um painel com as opções de
   `preferencias.ts`.

   O painel não é modal: a página continua usável por trás, e cada escolha
   aparece na hora. Fecha com Esc (o foco volta ao botão), com o X ou com um
   toque fora dele.

   A fonte de leitura fácil (Atkinson Hyperlegible) é importada aqui, mas o
   navegador só baixa o arquivo dela quando alguém liga a opção: até lá,
   `@font-face` é só uma declaração.
--------------------------------------------------------------------------- */

const OPCOES: Array<{ chave: ChaveInterruptor; rotulo: string; descricao: string }> = [
  { chave: 'contraste', rotulo: 'Alto contraste', descricao: 'Texto mais escuro e linhas mais fortes' },
  { chave: 'movimento', rotulo: 'Pausar animações', descricao: 'Para o vídeo da capa e os movimentos da página' },
  { chave: 'espacamento', rotulo: 'Mais espaço no texto', descricao: 'Entre linhas, letras e palavras' },
  { chave: 'links', rotulo: 'Sublinhar links', descricao: 'Para achar o que é clicável' },
  { chave: 'legivel', rotulo: 'Letra mais fácil de ler', descricao: 'Uma fonte feita para leitura com dificuldade' },
  { chave: 'guia', rotulo: 'Guia de leitura', descricao: 'Uma faixa que acompanha a linha' },
  { chave: 'cursor', rotulo: 'Cursor grande', descricao: 'No computador' },
];

function usePreferencias() {
  return useSyncExternalStore(ouvirPreferencias, preferenciasAtuais, preferenciasAtuais);
}

/** Uma faixa clara que segue o mouse ou o dedo e marca a linha que a pessoa está lendo. */
function GuiaLeitura() {
  const [y, setY] = useState(() => (typeof window === 'undefined' ? 0 : window.innerHeight / 2));

  useEffect(() => {
    const mover = (e: PointerEvent) => setY(e.clientY);
    const tocar = (e: TouchEvent) => {
      const toque = e.touches[0];
      if (toque) setY(toque.clientY);
    };
    window.addEventListener('pointermove', mover, { passive: true });
    window.addEventListener('touchmove', tocar, { passive: true });
    return () => {
      window.removeEventListener('pointermove', mover);
      window.removeEventListener('touchmove', tocar);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-guia-leitura=""
      style={{ transform: `translateY(calc(${y}px - 50%))` }}
      className="pointer-events-none fixed inset-x-0 top-0 z-40 h-guia-leitura border-0 border-y-2 border-solid border-broto bg-broto/15"
    />
  );
}

function IconeAcessibilidade() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="4.5" r="1.6" />
      <path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1" />
      <path d="M12 9.5v4.5m0 0-3 6m3-6 3 6" />
    </svg>
  );
}

export function BotaoAcessibilidade() {
  const preferencias = usePreferencias();
  const [aberto, setAberto] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const painel = useRef<HTMLDivElement>(null);
  const idPainel = useId();
  const idTitulo = useId();

  // Ao abrir, o foco vai para o painel, para quem usa teclado ou leitor de tela já estar dentro dele.
  useEffect(() => {
    if (aberto) painel.current?.focus();
  }, [aberto]);

  useEffect(() => {
    if (!aberto) return undefined;
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAberto(false);
      botao.current?.focus();
    };
    const fora = (e: PointerEvent) => {
      const alvo = e.target as Node;
      if (!painel.current?.contains(alvo) && !botao.current?.contains(alvo)) setAberto(false);
    };
    document.addEventListener('keydown', tecla);
    document.addEventListener('pointerdown', fora);
    return () => {
      document.removeEventListener('keydown', tecla);
      document.removeEventListener('pointerdown', fora);
    };
  }, [aberto]);

  return (
    <>
      {preferencias.guia && <GuiaLeitura />}

      <button
        ref={botao}
        type="button"
        aria-label="Acessibilidade"
        title="Acessibilidade"
        aria-expanded={aberto}
        aria-controls={idPainel}
        onClick={() => setAberto(a => !a)}
        className={juntar(
          'fixed bottom-4 left-4 z-40 m-0 grid size-13 cursor-pointer place-items-center rounded-full border-0 bg-mata p-0 text-white shadow-lista',
          'transition-transform duration-rapido ease-saida hover:scale-105 motion-reduce:transition-none',
          'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-foco',
        )}
      >
        <IconeAcessibilidade />
      </button>

      {aberto && (
        <div
          ref={painel}
          id={idPainel}
          role="dialog"
          aria-labelledby={idTitulo}
          tabIndex={-1}
          className={juntar(
            'fixed bottom-20 left-4 z-40 max-h-painel-acessibilidade w-painel-acessibilidade overflow-y-auto',
            'rounded-lg border border-solid border-line bg-bg p-5 font-sans text-ink shadow-lista outline-none',
          )}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id={idTitulo} className="m-0 text-titulo-painel">
              Acessibilidade
            </h2>
            <button
              type="button"
              aria-label="Fechar"
              onClick={() => {
                setAberto(false);
                botao.current?.focus();
              }}
              className={juntar(
                'm-0 grid size-9.5 flex-none cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-ink hover:bg-soft',
                'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco',
              )}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <p className="m-0 mb-2 font-mono text-rotulo uppercase text-mut">Tamanho da letra</p>
          <div role="group" aria-label="Tamanho da letra" className="mb-4 grid grid-cols-4 gap-1.5">
            {TAMANHOS_LETRA.map(tamanho => (
              <button
                key={tamanho}
                type="button"
                aria-pressed={preferencias.letra === tamanho}
                onClick={() => mudarPreferencias({ letra: tamanho })}
                className={juntar(
                  'm-0 min-h-toque cursor-pointer rounded-sm border border-solid border-line bg-bg p-0 font-sans text-pequeno font-semibold text-ink',
                  'transition-colors duration-rapido hover:bg-soft motion-reduce:transition-none',
                  'aria-pressed:border-mata aria-pressed:bg-mata aria-pressed:text-white',
                  'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco',
                )}
              >
                {tamanho}%
              </button>
            ))}
          </div>

          <div className="border-0 border-t border-solid border-line pt-2">
            {OPCOES.map(opcao => (
              <Interruptor
                key={opcao.chave}
                rotulo={opcao.rotulo}
                descricao={opcao.descricao}
                checked={preferencias[opcao.chave]}
                onChange={e => mudarPreferencias({ [opcao.chave]: e.target.checked })}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={voltarAoPadrao}
            className={juntar(
              'm-0 mt-3 min-h-toque w-full cursor-pointer rounded-full border border-solid border-line bg-transparent px-4 font-sans text-botao text-ink',
              'transition-colors duration-rapido hover:bg-soft motion-reduce:transition-none',
              'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-foco',
            )}
          >
            Voltar ao padrão
          </button>
        </div>
      )}
    </>
  );
}
