/* Tipos do símbolo 3D (raizes-logo-3d.js vem do kit de marca em JS puro). */

export type OpcoesLogo3D = {
  /** Gira devagar. Padrão: true. */
  spin?: boolean;
  /** Flutua para cima e para baixo. Padrão: true. */
  float?: boolean;
};

/** A cena montada, para quem comanda o símbolo quadro a quadro. */
export type Simbolo3D = {
  /** O grupo que gira, escala e se move. Nasce com escala (1, -1, 1). */
  suporte: import('three').Group;
  camera: import('three').PerspectiveCamera;
  /** Desenha um quadro. */
  renderizar: () => void;
  /** Libera a memória da GPU e para de observar o tamanho do canvas. */
  desmontar: () => void;
};

/**
 * Só monta a cena, sem laço de animação. `distancia` afasta a câmera
 * (padrão 400, que enche o canvas com a folha).
 */
export function criarSimbolo3D(
  canvas: HTMLCanvasElement,
  three: typeof import('three'),
  opcoes?: { distancia?: number },
): Simbolo3D;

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
