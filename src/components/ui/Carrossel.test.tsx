// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Carrossel } from './Carrossel';
import { CartaoCarrossel } from './CartaoCarrossel';

/* O jsdom não calcula layout nem rola: scrollTo é falso aqui, e o teste só
   confere que as setas pedem a rolagem. O efeito 3D é conferido na vitrine. */
const rolar = vi.fn();

beforeEach(() => {
  rolar.mockReset();
  Object.defineProperty(HTMLElement.prototype, 'scrollTo', { value: rolar, configurable: true, writable: true });
});
afterEach(cleanup);

function montar() {
  return render(
    <Carrossel rotulo="Como funciona" rotuloAnterior="Etapa anterior" rotuloProximo="Próxima etapa">
      <CartaoCarrossel titulo="Resíduo" />
      <CartaoCarrossel titulo="Coleta" />
      <CartaoCarrossel titulo="Validação" />
    </Carrossel>,
  );
}

describe('Carrossel', () => {
  it('é uma região rolável pelo teclado, com um slide por filho', () => {
    montar();
    const regiao = screen.getByRole('region', { name: 'Como funciona' });
    expect(regiao.getAttribute('tabindex')).toBe('0');
    expect(screen.getAllByRole('group').map(g => g.getAttribute('aria-label'))).toEqual(['1 de 3', '2 de 3', '3 de 3']);
  });

  it('mostra o contador e desativa a seta de voltar no primeiro cartão', () => {
    montar();
    expect(screen.getByText('01').textContent).toBe('01/03');
    expect((screen.getByRole('button', { name: 'Etapa anterior' }) as HTMLButtonElement).disabled).toBe(true);
  });

  it('a seta de avançar pede a rolagem até o próximo cartão', () => {
    montar();
    fireEvent.click(screen.getByRole('button', { name: 'Próxima etapa' }));
    expect(rolar).toHaveBeenCalledOnce();
  });

  it('cartão com href abre em nova aba sem dar acesso à página de origem', () => {
    render(<CartaoCarrossel titulo="Matéria" rotulo="UNICEF Brasil" href="https://www.unicef.org/brazil" />);
    const link = screen.getByRole('link');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
