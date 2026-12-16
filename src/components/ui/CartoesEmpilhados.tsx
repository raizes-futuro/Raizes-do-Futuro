import { Children, useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { juntar } from './juntar';
import { useMovimentoReduzido } from './useMovimentoReduzido';

type Props = {
  /** Os cartões (use `CartaoEmpilhado`). */
  children: ReactNode;
  /** Espaço entre os cartões: 18vh nos dois, como o protótipo mostra na tela (ver pilha-equipe no tailwind.config). */
  variante?: 'equipe' | 'marcos';
  className?: string;
};

const limitar = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Cartões que grudam no topo e se empilham ao rolar: os de baixo encolhem e
 * escurecem. Para a pilha (topo da pilha na tela, altura, janela):
 *
 *   p = limitar(−topo / (altura − janela))
 *   para o cartão i de n: a = i / n,  t = limitar((p − a) / (1 − a)),  depois = n − 1 − i
 *   scale      = 1 − depois × 0,04 × t
 *   brightness = 1 − min(0,9, depois × 0,12) × t
 *
 * Com menos movimento pedido, nada gruda e nada encolhe: vira uma lista.
 */
export function CartoesEmpilhados({ children, variante = 'equipe', className }: Props) {
  const cartoes = Children.toArray(children);
  const total = cartoes.length;
  const pilha = useRef<HTMLDivElement>(null);
  const reduzido = useMovimentoReduzido();

  useEffect(() => {
    const el = pilha.current;
    if (!el) return;
    const internos = Array.from(el.querySelectorAll<HTMLElement>('[data-cartao-pilha]'));

    if (reduzido) {
      internos.forEach(c => {
        c.style.transform = '';
        c.style.filter = '';
      });
      return;
    }

    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const r = el.getBoundingClientRect();
      const percurso = r.height - window.innerHeight;
      const p = percurso > 0 ? limitar(-r.top / percurso) : 0;
      internos.forEach((c, i) => {
        const a = i / total;
        const t = limitar((p - a) / (1 - a));
        const depois = total - 1 - i;
        c.style.transform = `scale(${1 - depois * 0.04 * t})`;
        const escurece = Math.min(0.9, depois * 0.12) * t;
        c.style.filter = escurece > 0.001 ? `brightness(${(1 - escurece).toFixed(3)})` : '';
      });
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };

    agendar();
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    return () => {
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, [reduzido, total]);

  return (
    <div
      ref={pilha}
      className={juntar(
        'relative mx-auto grid max-w-pilha px-gutter-pilha pb-pilha-fim',
        variante === 'equipe' ? 'gap-pilha-equipe' : 'gap-pilha-marcos',
        className,
      )}
    >
      {cartoes.map((cartao, i) => (
        <div key={i} className="sticky topo-pilha motion-reduce:static" style={{ '--i': i } as CSSProperties}>
          <div data-cartao-pilha="" className="origin-top will-change-transform">
            {cartao}
          </div>
        </div>
      ))}
    </div>
  );
}

type Imagem = {
  src: string;
  alt: string;
  /** Que parte da foto fica à vista quando ela é cortada ("50% 28%": o rosto). */
  posicao?: string;
};

type CartaoProps = {
  titulo: ReactNode;
  /** Linha pequena no topo do texto: o cargo, ou a palavra-chave do marco. */
  topo?: ReactNode;
  /** O texto (bio ou descrição). */
  children?: ReactNode;
  /** Um botão ou link no pé do texto (LinkedIn, por exemplo). */
  acao?: ReactNode;
  imagem?: Imagem;
  /** Fundo mata e texto branco. Alterne claro e escuro numa pilha. */
  escuro?: boolean;
  className?: string;
};

/** Um cartão da pilha: texto à esquerda, foto à direita (no celular, foto em cima). */
export function CartaoEmpilhado({ titulo, topo, children, acao, imagem, escuro = false, className }: CartaoProps) {
  return (
    <article
      className={juntar(
        'grid grid-cols-1 overflow-hidden rounded-xl font-sans',
        'tablet:h-cartao-pilha tablet:min-h-cartao-pilha tablet:grid-cols-2',
        escuro ? 'bg-mata text-white' : 'bg-soft text-ink',
        className,
      )}
    >
      <div className="flex flex-col justify-between gap-6 p-cartao-pilha">
        <div>
          {topo && <div className={juntar('text-pequeno', escuro ? 'text-broto-claro' : 'text-mut')}>{topo}</div>}
          <h3 className={juntar('mb-0 text-balance text-titulo-destaque', topo ? 'mt-4.5' : 'mt-0')}>{titulo}</h3>
          {children && (
            <div className={juntar('mt-4.5 max-w-bio text-corpo', escuro ? 'text-sobre-mata' : 'text-mut')}>
              {children}
            </div>
          )}
        </div>
        {acao}
      </div>
      {imagem && (
        <div className="relative order-first aspect-foto tablet:order-none tablet:aspect-auto">
          <img
            src={imagem.src}
            alt={imagem.alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 block size-full object-cover"
            style={imagem.posicao ? { objectPosition: imagem.posicao } : undefined}
          />
        </div>
      )}
    </article>
  );
}
