import type { ReactNode } from 'react';
import { juntar } from './juntar';

export type Pergunta = {
  pergunta: string;
  /** Só o que o site já afirma. Texto simples vira parágrafo. */
  resposta: ReactNode;
};

type Props = {
  itens: Pergunta[];
  /** O primeiro item já vem aberto (padrão do protótipo). */
  primeiraAberta?: boolean;
  /** Ocupa a largura toda (página do app), em vez de no máximo 780px. */
  cheia?: boolean;
  className?: string;
};

/**
 * Perguntas frequentes com `<details>` nativo: abre e fecha pelo teclado e
 * pelo leitor de tela sem JavaScript nenhum. O ícone de mais vira menos e a
 * resposta desliza (grid 0fr → 1fr); com menos movimento, abre direto.
 */
export function Perguntas({ itens, primeiraAberta = true, cheia, className }: Props) {
  return (
    <div className={juntar('w-full font-sans', !cheia && 'max-w-perguntas', className)}>
      {itens.map((item, i) => (
        <details
          key={item.pergunta}
          open={primeiraAberta && i === 0}
          className="group border-0 border-b border-solid border-line"
        >
          <summary
            className={juntar(
              'flex cursor-pointer items-center justify-between gap-5 py-5.5 text-item-lista text-ink sem-marcador',
              'focus-visible:rounded-xs focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-broto',
            )}
          >
            {item.pergunta}
            <i
              aria-hidden="true"
              className={juntar(
                'relative size-8 flex-none rounded-full border border-solid border-line text-ink',
                'transition-colors duration-medio ease-saida motion-reduce:transition-none',
                'group-open:border-ink group-open:bg-ink group-open:text-bg',
              )}
            >
              <span className="absolute left-1/2 top-1/2 h-0.375 w-3 -translate-x-1/2 -translate-y-1/2 bg-current" />
              <span
                className={juntar(
                  'absolute left-1/2 top-1/2 h-0.375 w-3 -translate-x-1/2 -translate-y-1/2 rotate-90 bg-current',
                  'transition-transform duration-medio ease-saida group-open:rotate-0 motion-reduce:transition-none',
                )}
              />
            </i>
          </summary>
          <div
            className={juntar(
              'grid grid-rows-fechado transition-linhas duration-medio ease-saida group-open:grid-rows-aberto',
              'motion-reduce:transition-none',
            )}
          >
            <div className="overflow-hidden">
              <div className="mb-6 max-w-texto text-corpo leading-relaxed text-mut">
                {typeof item.resposta === 'string' ? <p className="m-0">{item.resposta}</p> : item.resposta}
              </div>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
