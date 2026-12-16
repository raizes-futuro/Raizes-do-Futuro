import type { ReactNode } from 'react';
import { juntar } from './juntar';

type Imagem = { src: string; alt: string };

type Props = {
  titulo: ReactNode;
  texto?: ReactNode;
  /** Foto (`{ src, alt }`) ou um desenho pronto (SVG), no topo do cartão. */
  imagem?: Imagem | ReactNode;
  /** Linha pequena em cima do título: o veículo, numa matéria. Nunca data ou número. */
  rotulo?: ReactNode;
  /**
   * Cartão inteiro vira link externo: o cartão de matéria ("Raízes na mídia").
   * Abre em nova aba, e o leitor de tela ouve isso.
   */
  href?: string;
  /** Texto do convite no pé do cartão-link. */
  chamada?: string;
  className?: string;
};

function ehImagem(valor: unknown): valor is Imagem {
  return typeof valor === 'object' && valor !== null && 'src' in valor && 'alt' in valor;
}

/** A seta do convite: sobe na diagonal quando o cartão recebe o mouse. */
function SetaExterna() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
    >
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

/**
 * Um cartão do `Carrossel`: imagem em cima, texto embaixo. Sem tags nem numeração.
 *
 * - Sem `href`: uma etapa (título forte, texto de apoio), como no ciclo.
 * - Com `href`: uma matéria. A foto fica mais larga (11:6), o veículo aparece
 *   em verde, em letra técnica, e o título é mais leve.
 */
export function CartaoCarrossel({ titulo, texto, imagem, rotulo, href, chamada = 'Ler matéria', className }: Props) {
  const materia = Boolean(href);

  const foto =
    imagem !== undefined &&
    (ehImagem(imagem) ? (
      <img
        src={imagem.src}
        alt={imagem.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 block size-full object-cover"
      />
    ) : (
      imagem
    ));

  if (materia) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={juntar(
          'group flex size-full flex-col overflow-hidden rounded-carrossel bg-soft font-sans text-ink no-underline',
          'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-broto',
          className,
        )}
      >
        {foto && <div className="relative aspect-materia flex-none overflow-hidden bg-foto-vazia">{foto}</div>}
        <div className="flex flex-1 flex-col gap-2 px-5 pb-5.5 pt-4.5">
          {rotulo && (
            <span className="font-mono text-rotulo font-medium uppercase text-mata dark:text-broto-claro">{rotulo}</span>
          )}
          <h3 className="m-0 mt-0.5 text-balance text-titulo-materia">{titulo}</h3>
          {texto && <p className="m-0 text-apoio text-mut">{texto}</p>}
          <span className="mt-auto inline-flex items-center gap-2 pt-2 text-pequeno font-semibold">
            {chamada}
            <SetaExterna />
            <span className="sr-only">(abre em nova aba)</span>
          </span>
        </div>
      </a>
    );
  }

  return (
    <article className={juntar('flex size-full flex-col overflow-hidden rounded-carrossel bg-soft font-sans', className)}>
      {foto && <div className="relative h-60 flex-none overflow-hidden">{foto}</div>}
      <div className="flex flex-1 flex-col gap-2 px-5 pb-5.5 pt-4.5">
        {rotulo && <span className="font-mono text-rotulo uppercase text-mut">{rotulo}</span>}
        <b className="text-titulo-carrossel text-ink">{titulo}</b>
        {texto && <p className="m-0 text-apoio text-mut">{texto}</p>}
      </div>
    </article>
  );
}
