import type { InputHTMLAttributes, ReactNode } from 'react';
import { juntar } from './juntar';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children' | 'className'> & {
  rotulo: ReactNode;
  /** Uma linha pequena embaixo do rótulo ("caderneta em dia"). */
  descricao?: ReactNode;
  className?: string;
};

/**
 * Liga/desliga. Por baixo é um checkbox de verdade (invisível, mas por cima
 * do trilho): teclado, leitor de tela e formulário funcionam sem truque.
 * Aceita tanto `checked` + `onChange` quanto `defaultChecked`.
 */
export function Interruptor({ rotulo, descricao, className, ...input }: Props) {
  return (
    <label className={juntar('flex min-h-toque cursor-pointer items-center gap-3 py-1.25 font-sans', className)}>
      <span className="relative h-6 w-10 flex-none">
        <input {...input} type="checkbox" className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0" />
        <span
          aria-hidden="true"
          className={juntar(
            'block size-full rounded-full bg-interruptor transition-colors duration-rapido ease-saida',
            'peer-checked:bg-mata peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-broto',
            'peer-disabled:opacity-35 motion-reduce:transition-none',
          )}
        />
        <span
          aria-hidden="true"
          className={juntar(
            'pointer-events-none absolute left-0.75 top-0.75 size-4.5 rounded-full bg-white',
            'transition-transform duration-rapido ease-saida peer-checked:translate-x-4 motion-reduce:transition-none',
          )}
        />
      </span>
      {/* A descrição fica na linha do texto de 16px, como no protótipo: cada
          interruptor tem a mesma altura do protótipo (e do simulador do cofre). */}
      <span className="text-corpo">
        <b className="block text-pequeno font-semibold leading-corpo text-ink">{rotulo}</b>
        {descricao && <small className="text-mini text-mut">{descricao}</small>}
      </span>
    </label>
  );
}
