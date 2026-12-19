import type { ReactNode } from 'react';
import { juntar } from './juntar';

type Props = {
  /** O conteúdo da tela. */
  children: ReactNode;
  /** Nome do app no topo da tela. */
  titulo?: ReactNode;
  /** Algo pequeno no canto direito do topo (o "A+" de letra maior). */
  canto?: ReactNode;
  /** O aviso no pé da tela. Valores de demonstração são sempre marcados. */
  nota?: ReactNode;
  /** Descreve a imagem para o leitor de tela ("Tela do app com o saldo da família"). */
  rotulo: string;
  /** A versão menor (230px), da demonstração na página do app. */
  pequeno?: boolean;
  /** Algo por cima da tela, preso a ela (a confirmação que sobe na capa da página do app). */
  sobreposicao?: ReactNode;
  className?: string;
};

/**
 * Moldura de celular para mostrar telas do app Raízes Família.
 *
 * A tela é sempre clara, como no protótipo: ela recebe `data-theme="light"`,
 * então os tokens (`text-ink`, `text-mut`, `border-line`) voltam aos valores
 * claros lá dentro mesmo com a página no escuro. Variantes `dark:` ainda
 * valem lá dentro: não use `dark:` no conteúdo da tela.
 */
export function Celular({
  children,
  titulo = 'Raízes Família',
  canto,
  nota = 'valores de exemplo',
  rotulo,
  pequeno,
  sobreposicao,
  className,
}: Props) {
  return (
    // Sem role="img": a tela pode ter controles de verdade (interruptores,
    // botões), e role="img" os esconderia do leitor de tela.
    <figure
      aria-label={rotulo}
      className={juntar(
        'm-0 aspect-celular flex-none rounded-celular bg-celular-corpo p-2.5 shadow-celular',
        pequeno ? 'w-celular-pequeno' : 'w-celular',
        className,
      )}
    >
      <div
        data-theme="light"
        className="relative flex h-full flex-col gap-3 overflow-hidden rounded-tela bg-celular-tela px-4 pb-4 pt-5.5 font-sans text-celular text-tinta letra-grande:overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <b className="flex items-center gap-2 text-pequeno tracking-tight">
            <img
              src={`${import.meta.env.BASE_URL}brand/logos/SVG/raizes-simbolo-positivo.svg`}
              width={17}
              height={20}
              alt=""
              className="block flex-none"
            />
            {titulo}
          </b>
          {canto}
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-3">{children}</div>
        {nota && <p className="m-0 text-center text-nota text-operacao">{nota}</p>}
        {sobreposicao}
      </div>
    </figure>
  );
}
