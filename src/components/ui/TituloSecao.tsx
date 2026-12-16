import type { ReactNode } from 'react';
import { juntar } from './juntar';

type Props = {
  titulo: ReactNode;
  /** Uma ou duas frases de apoio, em cinza. */
  subtitulo?: ReactNode;
  /** Centraliza (usado nas perguntas frequentes). */
  centro?: boolean;
  /**
   * Título à esquerda e apoio à direita, alinhados pela base, e o apoio mais
   * estreito (o cabeçalho das seções da página inicial). Em tela estreita, o
   * apoio desce para baixo do título. Com `centro`, os dois ficam empilhados e
   * centralizados, 40px um do outro.
   */
  lado?: boolean;
  /** `leve` (400) é o título de seção da skill; `medio` (500), o dos cabeçalhos lado a lado do protótipo. */
  peso?: 'leve' | 'medio';
  /** `h2` na maioria das seções; `h1` só no topo de uma página. */
  nivel?: 'h1' | 'h2';
  id?: string;
  className?: string;
};

/**
 * Título de seção: Geist grande, espaçamento apertado, quebra equilibrada.
 * Só a primeira letra maiúscula e sem ponto final. Sem pílula, número de ordem
 * ou etiqueta em cima (regra da equipe).
 */
export function TituloSecao({
  titulo,
  subtitulo,
  centro = false,
  lado = false,
  peso = 'leve',
  nivel = 'h2',
  id,
  className,
}: Props) {
  const Titulo = nivel;

  let disposicao: string;
  if (lado && centro) disposicao = 'flex-col items-center gap-10 text-center';
  else if (lado) disposicao = 'flex-wrap items-end justify-between gap-10';
  else disposicao = juntar('flex-col', centro && 'items-center text-center');

  return (
    <div className={juntar('flex', disposicao, className)}>
      <Titulo
        id={id}
        className={juntar(
          'm-0 max-w-titulo text-balance font-sans text-ink',
          peso === 'medio' ? 'text-titulo-cabecalho' : 'text-titulo-secao',
        )}
      >
        {titulo}
      </Titulo>
      {subtitulo && (
        <p
          className={juntar(
            'font-sans text-corpo text-mut',
            lado ? 'm-0 max-w-bio' : 'mb-0 mt-4.5 max-w-texto',
          )}
        >
          {subtitulo}
        </p>
      )}
    </div>
  );
}
