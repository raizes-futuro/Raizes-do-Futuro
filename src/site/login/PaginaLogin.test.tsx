// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import PaginaLogin from './PaginaLogin';

/* O jsdom não tem matchMedia nem rolagem de verdade. */
beforeAll(() => {
  window.matchMedia = ((consulta: string) => ({
    matches: false,
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  window.scrollTo = (() => {}) as typeof window.scrollTo;
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

describe('porta do painel (/login)', () => {
  it('mostra o painel e as duas abas', () => {
    window.history.replaceState(null, '', '/login');
    render(<PaginaLogin />);
    expect(screen.getByRole('heading', { level: 1, name: 'Painel do projeto' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeTruthy();
    expect(screen.getByLabelText('Senha')).toBeTruthy();
  });

  it('entrar: sem projeto de nuvem neste endereço, avisa e não entra', async () => {
    window.history.replaceState(null, '', '/login');
    const buscar = vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 404 }));
    render(<PaginaLogin />);
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@exemplo.org' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'segredo' } });
    await act(async () => {
      fireEvent.submit(screen.getByLabelText('Senha').closest('form')!);
    });
    expect(screen.getByRole('alert').textContent).toContain('ainda não está disponível');
    expect(window.location.pathname).toBe('/login');
    buscar.mockRestore();
  });

  it('cadastrar: pede nome e e-mail e depois o pedido fica pronto', async () => {
    window.history.replaceState(null, '', '/login');
    render(<PaginaLogin />);
    fireEvent.click(screen.getByRole('button', { name: 'Cadastrar' }));
    const enviar = async () => {
      const avisoDoJsdom = vi.spyOn(console, 'error').mockImplementation(() => {});
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: /Pedir cadastro/ }));
      });
      avisoDoJsdom.mockRestore();
    };
    await enviar();
    expect(screen.getByText('Diga seu nome.')).toBeTruthy();
    expect(screen.getByText('Informe um e-mail válido.')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@exemplo.org' } });
    await enviar();
    expect(screen.getByRole('status').textContent).toContain('Falta só enviar o e-mail');
  });
});
