import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { juntar } from './juntar';
import { Seta } from './Seta';
import { useMovimentoReduzido } from './useMovimentoReduzido';

type Props = {
  /** Os cartões (use `CartaoCarrossel`). Cada filho vira um slide. */
  children: ReactNode;
  /** Nome da região para o leitor de tela ("Como funciona, etapa por etapa"). */
  rotulo: string;
  rotuloAnterior?: string;
  rotuloProximo?: string;
  /**
   * Onde o primeiro cartão começa: `centro` (no meio da tela, como na mídia
   * dos Marcos) ou `margem` (alinhado ao texto da página, como no ciclo da
   * página inicial).
   */
  inicio?: 'centro' | 'margem';
  className?: string;
};

const ARREDONDAR = 2; // --ry em passos de 0,5°: evita reescrever o estilo por décimos

/**
 * Carrossel coverflow: o cartão do centro fica reto, os vizinhos giram e
 * encolhem. É um scroller nativo com snap, então dedo, trackpad e as setas do
 * teclado (com a região em foco) já funcionam; as setas na tela levam ao
 * cartão vizinho. A cada rolagem, num requestAnimationFrame:
 *
 *   d   = (centro do cartão − centro do scroller) / largura do scroller
 *   --ry = −d × 34deg
 *   --s  = 1 − min(|d| × 0,16, 0,12)
 *
 * Com menos movimento pedido, os cartões ficam retos e a rolagem é direta.
 */
export function Carrossel({
  children,
  rotulo,
  rotuloAnterior = 'Anterior',
  rotuloProximo = 'Próximo',
  inicio = 'centro',
  className,
}: Props) {
  const slides = Children.toArray(children);
  const total = slides.length;
  const scroller = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);
  const reduzido = useMovimentoReduzido();

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let quadro = 0;

    const medir = () => {
      quadro = 0;
      const caixa = el.getBoundingClientRect();
      const meio = caixa.left + caixa.width / 2;
      let melhor = 0;
      let menor = Infinity;

      Array.from(el.children).forEach((filho, i) => {
        if (!(filho instanceof HTMLElement)) return;
        const r = filho.getBoundingClientRect();
        const d = caixa.width ? (r.left + r.width / 2 - meio) / caixa.width : 0;
        if (reduzido) {
          filho.style.removeProperty('--ry');
          filho.style.removeProperty('--s');
        } else {
          const ry = `${Math.round(-d * 34 * ARREDONDAR) / ARREDONDAR}deg`;
          const s = (1 - Math.min(Math.abs(d) * 0.16, 0.12)).toFixed(3);
          if (filho.style.getPropertyValue('--ry') !== ry) filho.style.setProperty('--ry', ry);
          if (filho.style.getPropertyValue('--s') !== s) filho.style.setProperty('--s', s);
        }
        if (Math.abs(d) < menor) {
          menor = Math.abs(d);
          melhor = i;
        }
      });
      // Nas pontas, o cartão mais perto do meio pode não ser o primeiro ou o
      // último (com `inicio="margem"`, o segundo já está mais perto do meio).
      // No começo da rolagem conta o primeiro; no fim, o último.
      const fim = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft <= 2) melhor = 0;
      else if (el.scrollLeft >= fim - 2) melhor = total - 1;
      setAtual(melhor);
    };

    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };

    agendar();
    el.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    return () => {
      el.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, [reduzido, total]);

  const irPara = useCallback(
    (indice: number) => {
      const el = scroller.current;
      const alvo = el?.children[Math.max(0, Math.min(total - 1, indice))];
      if (!el || !(alvo instanceof HTMLElement)) return;
      el.scrollTo({
        left: alvo.offsetLeft - (el.clientWidth - alvo.offsetWidth) / 2,
        behavior: reduzido ? 'auto' : 'smooth',
      });
    },
    [reduzido, total],
  );

  const doisDigitos = (n: number) => String(n).padStart(2, '0');

  return (
    <div className={juntar('font-sans', className)}>
      <div
        ref={scroller}
        role="region"
        aria-label={rotulo}
        tabIndex={0}
        className={juntar(
          'relative flex snap-x snap-mandatory gap-5.5 overflow-x-auto sem-barra perspectiva-carrossel',
          inicio === 'centro' ? 'px-centro-carrossel' : 'px-gutter',
          'pb-10 pt-7.5',
          'focus-visible:outline focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-broto',
        )}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${total}`}
            className="flex w-cartao-carrossel flex-none snap-center coverflow motion-reduce:transition-none"
          >
            {slide}
          </div>
        ))}
      </div>

      <div className="mx-auto flex max-w-container items-center justify-between gap-4 px-gutter">
        <span className="text-contador tabular-nums text-ink">
          {doisDigitos(atual + 1)}
          <small className="text-contador-total text-mut">/{doisDigitos(total)}</small>
        </span>
        <div className="flex gap-2.5">
          <button
            type="button"
            aria-label={rotuloAnterior}
            disabled={atual === 0}
            onClick={() => irPara(atual - 1)}
            className={juntar(
              'm-0 grid size-13 cursor-pointer place-items-center rounded-full border border-solid border-line bg-transparent p-0 text-ink',
              'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-broto',
              'disabled:cursor-default disabled:opacity-35',
            )}
          >
            <Seta className="block -scale-x-100" />
          </button>
          <button
            type="button"
            aria-label={rotuloProximo}
            disabled={atual === total - 1}
            onClick={() => irPara(atual + 1)}
            className={juntar(
              'm-0 grid size-13 cursor-pointer place-items-center rounded-full border-0 bg-ink p-0 text-bg',
              'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-broto',
              'disabled:cursor-default disabled:opacity-35',
            )}
          >
            <Seta className="block" />
          </button>
        </div>
      </div>
    </div>
  );
}
