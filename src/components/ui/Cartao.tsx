import type { ReactNode } from 'react';
import { juntar } from './juntar';

/**
 * - `simples`: fundo névoa, raio 12px. O cartão do dia a dia.
 * - `destaque`: fundo mata, texto branco, raio 22px. Um por seção, no máximo.
 *   Dentro dele, texto de apoio em `text-sobre-mata` e rótulos em `text-broto-claro`.
 */
export type VarianteCartao = 'simples' | 'destaque';

type Props = {
  variante?: VarianteCartao;
  elemento?: 'div' | 'article' | 'section' | 'li';
  children: ReactNode;
  className?: string;
};

const porVariante: Record<VarianteCartao, string> = {
  simples: 'rounded-md bg-soft p-5.5 text-ink',
  destaque: 'rounded-xl bg-mata p-cartao text-white',
};

/**
 * Antes de usar, veja se uma lista com filetes não resolve: a regra da equipe
 * é ter poucos cartões. Sem data, tag ou número dentro.
 */
export function Cartao({ variante = 'simples', elemento = 'div', children, className }: Props) {
  const Elemento = elemento;
  return <Elemento className={juntar('font-sans', porVariante[variante], className)}>{children}</Elemento>;
}
