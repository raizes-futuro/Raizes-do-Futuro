import { juntar } from './juntar';

export type FormaLogo = 'horizontal' | 'vertical' | 'simbolo';

/**
 * Escolha pelo FUNDO, não pelo gosto:
 * - `claro`: fundo claro → versão positiva;
 * - `escuro`: fundo escuro, mata ou foto escura → versão negativa;
 * - `auto`: segue o tema da página (positiva no claro, negativa no escuro).
 */
export type FundoLogo = 'claro' | 'escuro' | 'auto';

/** Proporção de cada arquivo (viewBox dos SVGs em public/brand/logos/SVG). */
const PROPORCAO: Record<FormaLogo, number> = {
  horizontal: 95 / 562.046,
  vertical: 179.854 / 136.532,
  simbolo: 95 / 82,
};

/** Largura padrão de cada forma, já acima do tamanho mínimo da marca. */
const LARGURA_PADRAO: Record<FormaLogo, number> = { horizontal: 168, vertical: 88, simbolo: 28 };

/** Tamanho mínimo do manual: abaixo disso, a forma deixa de ser legível. */
const LARGURA_MINIMA: Record<FormaLogo, number> = { horizontal: 120, vertical: 44, simbolo: 14 };

type Props = {
  forma?: FormaLogo;
  fundo?: FundoLogo;
  /** Largura em px. A altura sai da proporção do arquivo. */
  largura?: number;
  /** Texto alternativo. Use `""` quando o nome já está escrito ao lado. */
  alt?: string;
  className?: string;
};

function caminho(forma: FormaLogo, cor: 'positivo' | 'negativo'): string {
  return `${import.meta.env.BASE_URL}brand/logos/SVG/raizes-${forma}-${cor}.svg`;
}

/**
 * A logo, sempre a partir dos arquivos da marca: nunca redigitar o nome,
 * recolorir ou aplicar sombra. A área de proteção (1x a largura da haste) fica
 * por conta de quem posiciona: deixe espaço livre em volta.
 */
export function Logo({ forma = 'horizontal', fundo = 'auto', largura, alt = 'Raízes do Futuro', className }: Props) {
  const w = Math.max(largura ?? LARGURA_PADRAO[forma], LARGURA_MINIMA[forma]);
  const h = Math.round(w * PROPORCAO[forma] * 10) / 10;
  const comum = { width: w, height: h, decoding: 'async' as const };

  if (fundo !== 'auto') {
    const cor = fundo === 'claro' ? 'positivo' : 'negativo';
    return <img {...comum} alt={alt} src={caminho(forma, cor)} className={juntar('block h-auto max-w-full', className)} />;
  }

  // As duas versões no HTML; o CSS mostra uma. A escondida (display: none)
  // sai da árvore de acessibilidade, então o leitor de tela lê o nome uma vez.
  return (
    <>
      <img {...comum} alt={alt} src={caminho(forma, 'positivo')} className={juntar('block h-auto max-w-full dark:hidden', className)} />
      <img {...comum} alt={alt} src={caminho(forma, 'negativo')} className={juntar('hidden h-auto max-w-full dark:block', className)} />
    </>
  );
}
