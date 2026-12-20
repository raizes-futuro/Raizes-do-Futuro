// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { URL_APP } from '../config.js';
import { definirIdioma } from '../lib/idioma.js';
import { Menu } from './Menu';

/* O jsdom não tem matchMedia: o sistema "está" no claro. */
beforeAll(() => {
  window.matchMedia = ((consulta: string) => ({
    matches: false,
    media: consulta,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(async () => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
  await act(() => definirIdioma('pt'));
});

describe('Menu', () => {
  it('tem os links do site, com as âncoras na página inicial', () => {
    render(<Menu />);
    const menu = screen.getByRole('navigation', { name: 'Principal' });
    expect(menu).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Como funciona' }).getAttribute('href')).toBe('/#ciclo');
    expect(screen.getByRole('link', { name: 'App' }).getAttribute('href')).toBe('/app');
    expect(screen.getByRole('link', { name: 'Marcos' }).getAttribute('href')).toBe('/marcos');
    expect(screen.getByRole('link', { name: 'Contato' }).getAttribute('href')).toBe('/contato');
    const app = screen.getByRole('link', { name: /Acessar app/ });
    expect(app.getAttribute('href')).toBe(URL_APP);
    expect(app.getAttribute('target')).toBe('_blank');
  });

  it('troca o tema, salva a escolha e muda o nome do botão', () => {
    render(<Menu />);
    fireEvent.click(screen.getByRole('button', { name: 'Mudar para modo escuro' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('rf-tema')).toBe('dark');
    fireEvent.click(screen.getByRole('button', { name: 'Mudar para modo claro' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('marca o idioma escolhido', async () => {
    render(<Menu />);
    expect(screen.getByRole('button', { name: 'Português' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: 'Español' }));
    // O dicionário de espanhol chega sob demanda.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Español' }).getAttribute('aria-pressed')).toBe('true'), {
      timeout: 5000,
    });
    expect(screen.getByRole('button', { name: 'Português' }).getAttribute('aria-pressed')).toBe('false');
  });
});
