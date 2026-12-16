/* Tipos do símbolo 3D (raizes-logo-3d.js vem do kit de marca em JS puro). */

export type OpcoesLogo3D = {
  /** Gira devagar. Padrão: true. */
  spin?: boolean;
  /** Flutua para cima e para baixo. Padrão: true. */
  float?: boolean;
};

/**
 * Desenha o símbolo no canvas com o three.js recebido e devolve a função que
 * desmonta (para o laço de animação e libera a memória da GPU).
 * Com `prefers-reduced-motion`, fica parado.
 */
export function mountRaizesLogo3D(
  canvas: HTMLCanvasElement,
  three: typeof import('three'),
  opcoes?: OpcoesLogo3D,
): () => void;
