import type { ReactNode } from 'react';
import { juntar } from '../../components/ui';

/* ---------------------------------------------------------------------------
   Peças que as seções da página inicial dividem: a largura do conteúdo e os
   ícones de traço fino do protótipo.
--------------------------------------------------------------------------- */

/** O conteúdo centralizado, com no máximo 1240px e a margem lateral do site. */
export function Largura({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={juntar('mx-auto max-w-container px-gutter', className)}>{children}</div>;
}

/* Os desenhos (24×24, traço 1,6, pontas arredondadas, sem preenchimento),
   copiados do protótipo. */
const DESENHOS = {
  coracao: <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />,
  familia: (
    <>
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="9" r="2.4" />
      <path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4M15 14.8c2.6-.3 4.8 1.4 5.4 4.2" />
    </>
  ),
  territorio: (
    <>
      <path d="M3 19l6-9 4 5 3-3 5 7z" />
      <circle cx="17" cy="6" r="2" />
    </>
  ),
  conexao: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
      <path d="M10 6.5h4.5a2 2 0 0 1 2 2V14M14 17.5H9.5a2 2 0 0 1-2-2V10" />
    </>
  ),
  ouvir: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
  aviso: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 7.5v.5" />
    </>
  ),
};

export type NomeIcone = keyof typeof DESENHOS;

/** Um ícone decorativo (o texto ao lado já diz o que ele é). O tamanho vem da classe. */
export function Icone({ nome, className, traco = 1.6 }: { nome: NomeIcone; className?: string; traco?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={traco}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={juntar('block flex-none', className)}
    >
      {DESENHOS[nome]}
    </svg>
  );
}
