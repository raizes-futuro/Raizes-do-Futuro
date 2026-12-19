// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BotaoAcessibilidade } from './BotaoAcessibilidade';
import { voltarAoPadrao } from './preferencias';

const raiz = () => document.documentElement;

afterEach(() => {
  cleanup();
  voltarAoPadrao();
});

function abrir() {
  render(<BotaoAcessibilidade />);
  fireEvent.click(screen.getByRole('button', { name: 'Acessibilidade' }));
  return screen.getByRole('dialog', { name: 'Acessibilidade' });
}

describe('BotaoAcessibilidade', () => {
  it('abre o painel e aumenta a letra da página, guardando a escolha', () => {
    abrir();
    const maior = screen.getByRole('button', { name: '130%' });
    fireEvent.click(maior);
    expect(raiz().getAttribute('data-a11y-letra')).toBe('130');
    expect(maior.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem('rf-acessibilidade-v1')).toContain('"letra":130');
  });

  it('cada interruptor liga e desliga a regra na página', () => {
    abrir();
    const contraste = screen.getByRole('checkbox', { name: /Alto contraste/ });
    fireEvent.click(contraste);
    expect(raiz().hasAttribute('data-a11y-contraste')).toBe(true);
    fireEvent.click(contraste);
    expect(raiz().hasAttribute('data-a11y-contraste')).toBe(false);
  });

  it('o guia de leitura aparece só quando ligado', () => {
    abrir();
    expect(document.querySelector('[data-guia-leitura]')).toBeNull();
    fireEvent.click(screen.getByRole('checkbox', { name: /Guia de leitura/ }));
    expect(document.querySelector('[data-guia-leitura]')).not.toBeNull();
  });

  it('Voltar ao padrão desfaz tudo e apaga o que estava guardado', () => {
    abrir();
    fireEvent.click(screen.getByRole('button', { name: '150%' }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Sublinhar links/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao padrão' }));
    expect(raiz().hasAttribute('data-a11y-letra')).toBe(false);
    expect(raiz().hasAttribute('data-a11y-links')).toBe(false);
    expect(localStorage.getItem('rf-acessibilidade-v1')).toBeNull();
  });

  it('Esc fecha o painel e devolve o foco ao botão', () => {
    abrir();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Acessibilidade' }));
  });
});
