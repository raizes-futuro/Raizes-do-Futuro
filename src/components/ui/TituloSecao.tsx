import type { ReactNode } from 'react';
import { juntar } from './juntar';

type Props = {
  titulo: ReactNode;
  /** Uma ou duas frases de apoio, em cinza, logo abaixo. */
  subtitulo?: ReactNode;
  /** Centraliza (usado nas perguntas frequentes). */
  centro?: boolean;
  /** `h2` na maioria das seções; `h1` só no topo de uma página. */
  nivel?: 'h1' | 'h2';
  id?: string;
  className?: string;
};

/**
 * Título de seção: Geist 400 grande, espaçamento apertado, quebra equilibrada.
 * Só a primeira letra maiúscula e sem ponto final. Sem pílula, número de ordem
 * ou etiqueta em cima (regra da equipe).
 */
export function TituloSecao({ titulo, subtitulo, centro = false, nivel = 'h2', id, className }: Props) {
  const Titulo = nivel;
  return (
    <div className={juntar('flex flex-col', centro && 'items-center text-center', className)}>
      <Titulo id={id} className="m-0 max-w-titulo text-balance font-sans text-titulo-secao text-ink">
        {titulo}
      </Titulo>
      {subtitulo && <p className="mb-0 mt-4.5 max-w-texto font-sans text-corpo text-mut">{subtitulo}</p>}
    </div>
  );
}
