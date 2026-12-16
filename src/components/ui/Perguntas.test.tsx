// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Perguntas } from './Perguntas';

afterEach(cleanup);

const itens = [
  { pergunta: 'O que é o Raízes do Futuro?', resposta: 'Uma plataforma.' },
  { pergunta: 'O projeto já está funcionando?', resposta: 'Ainda não.' },
];

describe('Perguntas', () => {
  it('usa <details> nativo, com só a primeira aberta', () => {
    const { container } = render(<Perguntas itens={itens} />);
    const detalhes = Array.from(container.querySelectorAll('details'));
    expect(detalhes).toHaveLength(2);
    expect(detalhes.map(d => d.open)).toEqual([true, false]);
    expect(detalhes[0]?.querySelector('summary')?.textContent).toBe('O que é o Raízes do Futuro?');
  });

  it('pode começar com tudo fechado', () => {
    const { container } = render(<Perguntas itens={itens} primeiraAberta={false} />);
    expect(Array.from(container.querySelectorAll('details')).some(d => d.open)).toBe(false);
  });
});
