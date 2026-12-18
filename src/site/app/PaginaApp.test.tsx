// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import PaginaApp from './PaginaApp';

/* O jsdom não tem matchMedia nem rolagem de verdade. */
beforeAll(() => {
  window.matchMedia = ((consulta: string) => ({
    matches: false,
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
  Element.prototype.scrollIntoView = () => {};
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

function abrir() {
  window.history.replaceState(null, '', '/app');
  return render(<PaginaApp />);
}

const demo = () => within(document.getElementById('demo')!);
const proximo = () =>
  act(() => {
    fireEvent.click(demo().getByRole('button', { name: /Próximo passo/ }));
  });

describe('página do app', () => {
  it('mostra a capa e abre o app em nova aba', () => {
    abrir();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('O Raízes na palma da mão');
    const abrirApp = screen.getAllByRole('link', { name: /Abrir o app/ });
    expect(abrirApp.length).toBeGreaterThan(0);
    for (const link of abrirApp) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }
    expect(screen.getByRole('link', { name: /Testar a demonstração/ }).getAttribute('href')).toBe('#demo');
  });

  it('a demonstração anda pelos seis passos e chega ao bônus liberado', () => {
    abrir();
    expect(demo().getByRole('heading', { level: 3 }).textContent).toBe('Coleta');
    for (let i = 0; i < 5; i++) proximo();
    expect(demo().getByRole('heading', { level: 3 }).textContent).toBe('Na mão da família');
    // A venda de R$ 2.500: 60% para as famílias. O cofre assinou duas vezes: o bônus saiu.
    expect(demo().getByText('R$ 1.500')).toBeTruthy();
    expect(demo().getByText('liberado')).toBeTruthy();
    expect(demo().queryByRole('button', { name: /Próximo passo/ })).toBeNull();
  });

  it('no cofre, o bônus só sai com duas assinaturas', () => {
    abrir();
    for (let i = 0; i < 4; i++) proximo();
    expect(demo().getByText('Nenhuma assinatura ainda. Marque duas.')).toBeTruthy();
    fireEvent.click(demo().getAllByRole('checkbox')[0]!);
    expect(demo().getByText('1 de 3 assinaturas. Falta uma.')).toBeTruthy();
    // O "Próximo passo" do cofre completa a segunda assinatura.
    proximo();
    expect(demo().getByText('liberado')).toBeTruthy();
  });
});
