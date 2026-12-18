/* Tipos de tema.js, para o site novo (TypeScript) usar a mesma escolha de tema do painel. */

export type Tema = 'light' | 'dark';

export function useTema(): {
  /** O que a pessoa escolheu, ou `null` quando segue o sistema. */
  escolha: Tema | null;
  /** O tema que está de fato na tela. */
  efetivo: Tema;
  /** Salva a escolha. `null` volta a seguir o sistema. */
  escolher: (valor: Tema | null) => void;
};
