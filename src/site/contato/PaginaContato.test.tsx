// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import PaginaContato from './PaginaContato';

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

function abrir() {
  window.history.replaceState(null, '', '/contato');
  return render(<PaginaContato />);
}

/** Envia o formulário. O jsdom não abre mailto: (só avisa no console). */
async function enviar() {
  const avisoDoJsdom = vi.spyOn(console, 'error').mockImplementation(() => {});
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: /Enviar mensagem/ }));
  });
  avisoDoJsdom.mockRestore();
}

describe('página de contato', () => {
  it('mostra o convite, o e-mail e o WhatsApp da equipe', () => {
    abrir();
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Vamos conversar');
    // Recolhido ou não, o texto continua no link: é o nome dele para o leitor de tela.
    expect(screen.getByRole('link', { name: /faleconosco\.raizesdofuturo@gmail\.com/ }).getAttribute('href')).toBe(
      'mailto:faleconosco.raizesdofuturo@gmail.com',
    );
    const whats = screen.getByRole('link', { name: /WhatsApp/ });
    expect(whats.getAttribute('href')).toBe(
      `https://wa.me/557199655820?text=${encodeURIComponent('Olá! Vim pelo site do Raízes do Futuro.')}`,
    );
    expect(whats.getAttribute('target')).toBe('_blank');
    expect(whats.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('o formulário tem só nome, e-mail e mensagem', () => {
    abrir();
    expect(screen.getByLabelText('Nome')).toBeTruthy();
    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    expect(screen.getByLabelText('Mensagem').tagName).toBe('TEXTAREA');
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('sem os campos, mostra os avisos e leva o foco ao primeiro', async () => {
    abrir();
    await enviar();
    expect(screen.getByText('Diga seu nome.')).toBeTruthy();
    expect(screen.getByText('Informe um e-mail válido.')).toBeTruthy();
    expect(screen.getByText('Escreva sua mensagem.')).toBeTruthy();
    expect(screen.getByLabelText('Nome').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(screen.getByLabelText('Nome'));

    // Ao digitar, o aviso daquele campo some.
    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Ana' } });
    expect(screen.queryByText('Diga seu nome.')).toBeNull();
    expect(screen.getByText('Informe um e-mail válido.')).toBeTruthy();
  });

  it('com tudo certo, abre o e-mail com a mensagem pronta e deixa editar', async () => {
    abrir();
    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Ana Souza' } });
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'ana@exemplo.com' } });
    fireEvent.change(screen.getByLabelText('Mensagem'), { target: { value: 'Quero saber mais.' } });
    await enviar();

    // A página não diz que recebeu: a mensagem está pronta no e-mail da pessoa.
    const pronta = screen.getByRole('status');
    expect(within(pronta).getByRole('heading', { level: 2 }).textContent).toBe('Sua mensagem está pronta');
    expect(document.activeElement).toBe(pronta);
    const link = screen.getByRole('link', { name: /Abrir no e-mail/ }).getAttribute('href') ?? '';
    expect(link.startsWith('mailto:faleconosco.raizesdofuturo@gmail.com?subject=')).toBe(true);
    expect(decodeURIComponent(link.split('subject=')[1]!.split('&')[0]!)).toBe('Contato pelo site · Ana Souza');
    const corpo = decodeURIComponent(link.split('body=')[1] ?? '');
    expect(corpo).toContain('Nome: Ana Souza');
    expect(corpo).toContain('E-mail: ana@exemplo.com');
    expect(corpo).toContain('Quero saber mais.');

    // "Editar" volta ao formulário com o que já foi escrito.
    fireEvent.click(screen.getByRole('button', { name: 'Editar' }));
    expect((screen.getByLabelText('Nome') as HTMLInputElement).value).toBe('Ana Souza');
    expect(document.activeElement).toBe(screen.getByLabelText('Nome'));
  });
});
