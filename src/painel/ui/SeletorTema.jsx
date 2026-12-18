import { Icon } from './Icones';
import { useTema } from '../../lib/tema.js';
import './seletor-tema.css';

/* ---------------------------------------------------------------------------
   O botão de tema, igual ao do menu do site: um círculo só, com o sol no tema
   escuro (para voltar ao claro) e a lua no claro. O nome diz o que o clique
   faz; o ícone fica fora da árvore de acessibilidade.
--------------------------------------------------------------------------- */
export function SeletorTema() {
  const { efetivo, escolher } = useTema();
  const escuro = efetivo === 'dark';
  const rotulo = escuro ? 'Mudar para modo claro' : 'Mudar para modo escuro';

  return (
    <button
      type="button"
      className="seletor-tema"
      aria-label={rotulo}
      title={escuro ? 'Modo claro' : 'Modo escuro'}
      onClick={() => escolher(escuro ? 'light' : 'dark')}
    >
      <Icon name={escuro ? 'sun' : 'moon'} />
    </button>
  );
}

export default SeletorTema;
