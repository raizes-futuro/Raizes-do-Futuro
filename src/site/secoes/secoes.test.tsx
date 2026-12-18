// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Ciclo } from './Ciclo';
import { Compromissos } from './Compromissos';
import { Equipe } from './Equipe';
import { Metas } from './Metas';
import { PerguntasFrequentes } from './PerguntasFrequentes';
import { Problema } from './Problema';
import { ProximoPasso } from './ProximoPasso';
import { SecaoApp } from './SecaoApp';

afterEach(cleanup);

describe('seções da página inicial', () => {
  it('cada seção tem o id que o menu e o rodapé usam', () => {
    const { container } = render(
      <>
        <Problema />
        <Compromissos />
        <Ciclo />
        <SecaoApp />
        <Metas />
        <ProximoPasso />
        <Equipe />
        <PerguntasFrequentes />
      </>,
    );
    const ids = Array.from(container.querySelectorAll('section')).map(s => s.id);
    expect(ids).toEqual(['problema', 'pilares', 'ciclo', 'oapp', 'metas', 'proximo', 'equipe', 'faq']);
  });

  it('o Fundo Infância é o primeiro compromisso', () => {
    render(<Compromissos />);
    expect(screen.getAllByRole('heading', { level: 3 })[0]?.textContent).toBe('Infâncias protegidas');
  });

  it('o ciclo tem as sete etapas', () => {
    render(<Ciclo />);
    expect(screen.getAllByRole('group')).toHaveLength(7);
    expect(screen.getByRole('button', { name: 'Próxima etapa' })).toBeTruthy();
  });

  it('metas aparecem como metas, não como resultado', () => {
    render(<Metas />);
    expect(screen.getByText(/Metas da primeira fase. O projeto está em implantação/)).toBeTruthy();
    expect(screen.getByText('30+')).toBeTruthy();
  });

  it('o próximo passo leva ao contato com o assunto certo e ao mapa', () => {
    render(<ProximoPasso />);
    expect(screen.getByRole('link', { name: 'Quero investir' }).getAttribute('href')).toBe('/contato?tipo=investimento');
    expect(screen.getByRole('link', { name: 'Comprar o relatório' }).getAttribute('href')).toBe('/contato?tipo=relatorio');
    expect(screen.getByRole('link', { name: 'Levar para minha comunidade' }).getAttribute('href')).toBe(
      '/contato?tipo=territorio',
    );
    expect(screen.getByRole('link', { name: 'Ver o território no mapa' }).getAttribute('href')).toBe('/mapa');
  });

  it('o app leva à página do app e à demonstração', () => {
    render(<SecaoApp />);
    expect(screen.getByRole('link', { name: 'Conhecer o app' }).getAttribute('href')).toBe('/app');
    expect(screen.getByRole('link', { name: 'Testar a demonstração' }).getAttribute('href')).toBe('/app#demo');
    expect(screen.getByText('valores de exemplo')).toBeTruthy();
  });

  it('a equipe tem quatro pessoas, cada uma com foto e LinkedIn em nova aba', () => {
    render(<Equipe />);
    const links = screen.getAllByRole('link', { name: /^LinkedIn de / });
    expect(links).toHaveLength(4);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
    }
    expect(screen.getByRole('img', { name: 'Foto de Maria Clara Bastos' }).getAttribute('src')).toBe(
      '/brand/fotos/equipe/maria.jpg',
    );
  });

  it('as perguntas frequentes abrem a primeira e levam ao contato', () => {
    const { container } = render(<PerguntasFrequentes />);
    const detalhes = container.querySelectorAll('details');
    expect(detalhes).toHaveLength(6);
    expect(detalhes[0]?.open).toBe(true);
    expect(within(container).getByRole('link', { name: 'Fale com a equipe' }).getAttribute('href')).toBe('/contato');
  });
});
