import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { juntar } from '../components/ui';
import { Icone } from './secoes/comum';

/* ---------------------------------------------------------------------------
   As peças dos formulários do site novo (contato e pedido de acesso ao
   painel): o cartão, o campo com rótulo e erro, a lista de escolha e o
   botão principal.
--------------------------------------------------------------------------- */

export const classeCampo = juntar(
  'block w-full rounded-sm border border-solid bg-campo px-4 py-3.5 font-sans text-corpo leading-campo text-ink',
  'transition-colors duration-200 placeholder:text-mut',
  'focus:border-broto focus:outline-none focus:ring-4 focus:ring-broto/25',
);

/** O botão principal do formulário: no tema escuro, broto claro, como no protótipo. */
export const classePrincipal = 'dark:bg-broto-claro';

export const classeCartao =
  'rounded-lg border border-solid border-line bg-formulario-claro p-formulario dark:border-borda-formulario dark:bg-formulario-escuro';

export function Campo({
  id,
  rotulo,
  erro,
  textoDoErro,
  children,
}: {
  id: string;
  rotulo: string;
  erro?: boolean;
  textoDoErro?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label id={`${id}-rotulo`} htmlFor={id} className="mb-2 block text-pequeno font-semibold leading-corpo">
        {rotulo}
      </label>
      {children}
      {erro && textoDoErro && (
        <span id={`${id}-erro`} className="mt-1.5 block text-legal leading-corpo text-erro">
          {textoDoErro}
        </span>
      )}
    </div>
  );
}

/**
 * Lista de escolha no estilo do site. O <select> do navegador abre uma lista
 * que não dá para estilizar, então esta segue o padrão "combobox só de
 * escolha" do W3C: o foco fica no campo, as setas andam pela lista, Enter ou
 * espaço escolhem, Esc fecha. O rótulo vem do `Campo` com o mesmo `id`.
 */
export function Escolha({
  id,
  valor,
  opcoes,
  aoMudar,
}: {
  id: string;
  valor: string;
  opcoes: readonly string[];
  aoMudar: (_valor: string) => void;
}) {
  const [aberta, setAberta] = useState(false);
  const [ativo, setAtivo] = useState(Math.max(0, opcoes.indexOf(valor)));
  const campo = useRef<HTMLDivElement>(null);

  /* A opção em destaque fica sempre visível dentro da lista. */
  useEffect(() => {
    if (aberta) document.getElementById(`${id}-op-${ativo}`)?.scrollIntoView?.({ block: 'nearest' });
  }, [aberta, ativo, id]);

  const abrir = () => {
    setAtivo(Math.max(0, opcoes.indexOf(valor)));
    setAberta(true);
  };
  const escolher = (i: number) => {
    aoMudar(opcoes[i]!);
    setAberta(false);
    campo.current?.focus();
  };

  function tecla(e: KeyboardEvent) {
    const ultimo = opcoes.length - 1;
    if (!aberta) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        abrir();
      }
      return;
    }
    if (e.key === 'ArrowDown') setAtivo(a => Math.min(ultimo, a + 1));
    else if (e.key === 'ArrowUp') setAtivo(a => Math.max(0, a - 1));
    else if (e.key === 'Home') setAtivo(0);
    else if (e.key === 'End') setAtivo(ultimo);
    else if (e.key === 'Enter' || e.key === ' ') escolher(ativo);
    else if (e.key === 'Escape') setAberta(false);
    else if (e.key === 'Tab') {
      setAberta(false);
      return;
    } else return;
    e.preventDefault();
  }

  return (
    <div className="relative">
      <div
        ref={campo}
        id={id}
        role="combobox"
        tabIndex={0}
        aria-labelledby={`${id}-rotulo`}
        aria-haspopup="listbox"
        aria-controls={`${id}-lista`}
        aria-expanded={aberta}
        aria-activedescendant={aberta ? `${id}-op-${ativo}` : undefined}
        onClick={() => (aberta ? setAberta(false) : abrir())}
        onKeyDown={tecla}
        onBlur={() => setAberta(false)}
        className={juntar(
          classeCampo,
          'relative cursor-pointer select-none pr-12',
          aberta ? 'border-broto ring-4 ring-broto/25' : 'border-campo-borda',
        )}
      >
        {valor}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={juntar(
            'absolute right-4 top-1/2 size-4.5 -translate-y-1/2 text-mut transition-transform duration-rapido motion-reduce:transition-none',
            aberta && 'rotate-180',
          )}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </div>
      {/* O mousedown não tira o foco do campo: assim a lista não fecha antes do clique. */}
      <ul
        id={`${id}-lista`}
        role="listbox"
        aria-labelledby={`${id}-rotulo`}
        hidden={!aberta}
        onMouseDown={e => e.preventDefault()}
        className="absolute inset-x-0 top-full z-20 m-0 mt-2 max-h-72 list-none overflow-auto rounded-sm border border-solid border-campo-borda bg-campo p-1.5 shadow-lista"
      >
        {opcoes.map((opcao, i) => (
          // As setas e o Enter ficam no campo (padrão combobox); aqui é só o clique.
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={opcao}
            id={`${id}-op-${i}`}
            role="option"
            aria-selected={opcao === valor}
            onClick={() => escolher(i)}
            onMouseEnter={() => setAtivo(i)}
            className={juntar(
              'flex cursor-pointer items-center justify-between gap-3 rounded-xs px-3 py-2.5 text-corpo',
              i === ativo && 'bg-soft dark:bg-formulario-escuro',
              opcao === valor && 'font-medium',
            )}
          >
            {opcao}
            {opcao === valor && <Icone nome="visto" traco={2} className="size-4.5 flex-none text-mata dark:text-broto-claro" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
