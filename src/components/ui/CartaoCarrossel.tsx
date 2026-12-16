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
  /** Cartão inteiro vira link externo (matérias na mídia). Abre em nova aba. */
  href?: string;
  /** Texto do convite no pé do cartão-link. */
  chamada?: string;
  className?: string;
};

function ehImagem(valor: unknown): valor is Imagem {
  return typeof valor === 'object' && valor !== null && 'src' in valor && 'alt' in valor;
}

/** Um cartão do `Carrossel`: imagem em cima, texto embaixo. Sem tags nem numeração. */
export function CartaoCarrossel({ titulo, texto, imagem, rotulo, href, chamada = 'Ler matéria', className }: Props) {
  const corpo = (
    <>
      {imagem !== undefined && (
        <div className="relative h-60 flex-none overflow-hidden">
          {ehImagem(imagem) ? (
            <img
              src={imagem.src}
              alt={imagem.alt}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 block size-full object-cover"
            />
          ) : (
            imagem
          )}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-2 px-5 pb-5.5 pt-4.5">
        {rotulo && <span className="font-mono text-rotulo uppercase text-mut">{rotulo}</span>}
        <b className="text-titulo-carrossel text-ink">{titulo}</b>
        {texto && <p className="m-0 text-apoio text-mut">{texto}</p>}
        {href && (
          <span className="mt-auto inline-flex items-center gap-2 pt-2 text-pequeno font-semibold text-ink">
            {chamada}
            <span aria-hidden="true">↗</span>
          </span>
        )}
      </div>
    </>
  );

  const classes = juntar('flex size-full flex-col overflow-hidden rounded-carrossel bg-soft font-sans', className);

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={juntar(
          classes,
          'no-underline focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-broto',
        )}
      >
        {corpo}
      </a>
    );
  }
  return <article className={classes}>{corpo}</article>;
}
