// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Botao } from './Botao';

afterEach(cleanup);

describe('Botao', () => {
  it('com href vira link, com a seta escondida do leitor de tela', () => {
    render(<Botao href="/contato">Fazer parte</Botao>);
    const link = screen.getByRole('link', { name: 'Fazer parte' });
    expect(link.getAttribute('href')).toBe('/contato');
    expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('sem href é <button type="button">, para não enviar formulário sem querer', () => {
    const clique = vi.fn();
    render(<Botao onClick={clique}>Ver demo</Botao>);
    const botao = screen.getByRole('button', { name: 'Ver demo' });
    expect(botao.getAttribute('type')).toBe('button');
    fireEvent.click(botao);
    expect(clique).toHaveBeenCalledOnce();
  });

  it('aceita type="submit" quando pedido', () => {
    render(<Botao type="submit">Enviar mensagem</Botao>);
    expect(screen.getByRole('button').getAttribute('type')).toBe('submit');
  });

  it('o contorno vem sem seta; a seta gira no hover nos que têm', () => {
    const { rerender } = render(<Botao variante="contorno">Copiar</Botao>);
    expect(screen.getByRole('button').querySelector('svg')).toBeNull();
    rerender(<Botao>Investir</Botao>);
    expect(screen.getByRole('button').querySelector('i')?.className).toContain('group-hover:-rotate-45');
  });
});
