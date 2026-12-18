// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CartaoEmpilhado, CartoesEmpilhados } from './CartoesEmpilhados';

afterEach(cleanup);

describe('CartoesEmpilhados', () => {
  it('cada cartão gruda 18px abaixo do anterior (variável --i)', () => {
    const { container } = render(
      <CartoesEmpilhados>
        <CartaoEmpilhado titulo="Milena Lopes Calasans" topo="Founder & CEO" />
        <CartaoEmpilhado escuro titulo="Maria Clara Bastos" topo="Founder & CTO" />
      </CartoesEmpilhados>,
    );
    const grudados = Array.from(container.querySelectorAll<HTMLElement>('.topo-pilha'));
    expect(grudados.map(g => g.style.getPropertyValue('--i'))).toEqual(['0', '1']);
    expect(screen.getAllByRole('heading', { level: 3 }).map(h => h.textContent)).toEqual([
      'Milena Lopes Calasans',
      'Maria Clara Bastos',
    ]);
  });

  it('o cartão escuro usa mata e texto branco', () => {
    render(<CartaoEmpilhado escuro titulo="Marco" />);
    expect(screen.getByRole('article').className).toContain('bg-mata');
  });
});
