import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { juntar } from './juntar';
import { Seta } from './Seta';

/**
 * - `escuro`: o primário. Fundo ink, círculo invertido. Em superfícies claras.
 * - `claro`: fundo branco, círculo tinta. Sobre vídeo, mata e rodapé.
 * - `contorno`: só a borda. Ações secundárias.
 * - `contorno-claro`: o contorno sobre fundo mata ou escuro.
 */
export type VarianteBotao = 'escuro' | 'claro' | 'contorno' | 'contorno-claro';

type Comum = {
  variante?: VarianteBotao;
  /** Mostra a seta no círculo. Padrão: sim no escuro e no claro, não nos contornos. */
  seta?: boolean;
  children: ReactNode;
  className?: string;
};

type ComoLink = Comum & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Comum> & { href: string };
type ComoBotao = Comum & Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Comum> & { href?: undefined };

export type BotaoProps = ComoLink | ComoBotao;

const base = juntar(
  'group m-0 box-border inline-flex min-h-botao cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full',
  'font-sans text-botao no-underline',
  'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-broto',
  'disabled:pointer-events-none disabled:opacity-35',
);

const porVariante: Record<VarianteBotao, string> = {
  escuro: 'border-0 bg-ink text-bg',
  claro: 'border-0 bg-white text-tinta',
  contorno: 'border border-solid border-line bg-transparent text-ink',
  'contorno-claro': 'border border-solid border-white/35 bg-transparent text-white',
};

const circulo: Record<VarianteBotao, string> = {
  escuro: 'bg-bg text-ink',
  claro: 'bg-tinta text-white',
  contorno: 'bg-ink text-bg',
  'contorno-claro': 'bg-white text-tinta',
};

/**
 * O único formato de botão do site: pílula com a seta num círculo, que gira
 * −45° no hover. Com `href` vira link (`<a>`); sem, é `<button type="button">`.
 * O texto é sempre um verbo curto: "Ver demo", "Enviar mensagem".
 */
export function Botao(props: BotaoProps) {
  const { variante = 'escuro', seta, children, className, ...resto } = props;
  const comSeta = seta ?? (variante === 'escuro' || variante === 'claro');
  // Com seta: 6px em volta do círculo e 18px antes do texto. Sem: 18px dos dois lados.
  const classes = juntar(base, porVariante[variante], comSeta ? 'py-1.5 pl-4.5 pr-1.5' : 'px-4.5', className);

  const conteudo = (
    <>
      {children}
      {comSeta && (
        <i
          className={juntar(
            'grid size-8.5 flex-none place-items-center rounded-full not-italic',
            'transition-transform duration-medio ease-saida group-hover:-rotate-45 motion-reduce:transition-none',
            circulo[variante],
          )}
        >
          <Seta className="block flex-none" />
        </i>
      )}
    </>
  );

  if (resto.href !== undefined) {
    const link = resto as Omit<ComoLink, keyof Comum>;
    return (
      <a {...link} className={classes}>
        {conteudo}
      </a>
    );
  }

  const { type = 'button', ...botao } = resto as Omit<ComoBotao, keyof Comum>;
  // O padrão é "button"; quem precisa de "submit" passa `type`.
  return (
    <button {...botao} type={type} className={classes}>
      {conteudo}
    </button>
  );
}
