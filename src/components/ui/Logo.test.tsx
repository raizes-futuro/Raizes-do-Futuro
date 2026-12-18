// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Logo } from './Logo';

afterEach(cleanup);

describe('Logo', () => {
  it('usa o arquivo da marca certo para o fundo', () => {
    render(<Logo forma="simbolo" fundo="escuro" />);
    expect(screen.getByRole('img').getAttribute('src')).toBe('/brand/logos/SVG/raizes-simbolo-negativo.svg');
  });

  it('no automático, põe as duas versões e o CSS mostra uma por tema', () => {
    const { container } = render(<Logo />);
    const imagens = Array.from(container.querySelectorAll('img'));
    expect(imagens.map(i => i.getAttribute('src'))).toEqual([
      '/brand/logos/SVG/raizes-horizontal-positivo.svg',
      '/brand/logos/SVG/raizes-horizontal-negativo.svg',
    ]);
    expect(imagens[0]?.className).toContain('dark:hidden');
    expect(imagens[1]?.className).toContain('dark:block');
  });

  it('não deixa a logo ficar menor que o mínimo do manual e mantém a proporção', () => {
    render(<Logo fundo="claro" largura={60} />);
    const img = screen.getByRole('img');
    expect(img.getAttribute('width')).toBe('120');
    expect(img.getAttribute('height')).toBe('20.3');
  });
});
