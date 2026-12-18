// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import PaginaMarcos from './PaginaMarcos';

/* O jsdom não tem matchMedia: o sistema "está" no claro e sem pedido de menos movimento. */
beforeAll(() => {
  window.matchMedia = ((consulta: string) => ({
    matches: false,
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(cleanup);

describe('página dos marcos', () => {
  it('tem o título da página e os cinco marcos, na ordem', () => {
    render(<PaginaMarcos />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('O que o Raízesjá conquistou');
    const marcos = within(screen.getByRole('region', { name: 'Marcos do projeto' }));
    expect(marcos.getAllByRole('heading', { level: 3 }).map(h => h.textContent)).toEqual([
      'Youth Challenge Blockchain',
      'Hackathon Global UNICEF',
      'Brazil Conference',
      'NASA Space Apps Challenge',
      'CNN Brasil Money',
    ]);
    expect(marcos.getByText(/1º lugar/)).toBeTruthy();
    expect(marcos.getByText(/AI4GOOD/)).toBeTruthy();
  });

  it('"Ver mais" e "Assistir" abrem a fonte em nova aba, sem dar acesso à página', () => {
    render(<PaginaMarcos />);
    const verMais = screen.getByRole('link', { name: /Ver mais/ });
    expect(verMais.getAttribute('href')).toBe(
      'https://www.generationunlimited.org/stories/imagen-ventures-global-winners-2026',
    );
    const assistir = screen.getByRole('link', { name: /Assistir/ });
    // A entrevista começa em 50:28 da transmissão.
    expect(assistir.getAttribute('href')).toBe('https://www.youtube.com/live/egksPanPd2o?t=3028');
    for (const link of [verMais, assistir]) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.textContent).toContain('(abre em nova aba)');
    }
  });

  it('as seis matérias abrem o original em nova aba', () => {
    render(<PaginaMarcos />);
    const midia = within(document.getElementById('midia')!);
    const links = midia.getAllByRole('link').filter(l => l.getAttribute('target') === '_blank');
    expect(links).toHaveLength(6);
    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/^https:\/\//);
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }
  });

  it('termina com o convite para o contato e tem o menu e o rodapé do site', () => {
    render(<PaginaMarcos />);
    expect(screen.getByRole('link', { name: /Fazer parte/ }).getAttribute('href')).toBe('/contato');
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeTruthy();
    expect(screen.getByRole('navigation', { name: 'Rodapé' })).toBeTruthy();
  });
});
