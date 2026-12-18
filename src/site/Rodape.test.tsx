// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Rodape } from './Rodape';

afterEach(cleanup);

describe('Rodape', () => {
  it('leva ao mapa, ao contato com o assunto certo e ao e-mail', () => {
    render(<Rodape />);
    const nav = within(screen.getByRole('navigation', { name: 'Rodapé' }));
    expect(nav.getByRole('link', { name: 'Mapa' }).getAttribute('href')).toBe('/mapa');
    expect(nav.getByRole('link', { name: 'Marcos' }).getAttribute('href')).toBe('/marcos');
    expect(nav.getByRole('link', { name: 'Investir' }).getAttribute('href')).toBe('/contato?tipo=investimento');
    expect(nav.getByRole('link', { name: 'Perguntas frequentes' }).getAttribute('href')).toBe('/#faq');
    // Pilares e Fundo Infância levam à seção dos compromissos (id do protótipo).
    expect(nav.getByRole('link', { name: 'Pilares' }).getAttribute('href')).toBe('/#pilares');
    expect(nav.getByRole('link', { name: 'Fundo Infância' }).getAttribute('href')).toBe('/#pilares');
    expect(nav.getByRole('link', { name: 'Enviar e-mail' }).getAttribute('href')).toBe('mailto:faleconosco.raizesdofuturo@gmail.com');
    // LinkedIn e Instagram ainda não têm endereço: aparecem, mas não são link.
    expect(nav.getByRole('img', { name: 'LinkedIn' })).toBeTruthy();
    expect(nav.queryByRole('link', { name: 'Instagram' })).toBeNull();
  });

  it('diz que o projeto está em implantação, sem "open source"', () => {
    render(<Rodape />);
    expect(screen.getByText('Em implantação')).toBeTruthy();
    expect(screen.queryByText(/open source/i)).toBeNull();
  });
});
