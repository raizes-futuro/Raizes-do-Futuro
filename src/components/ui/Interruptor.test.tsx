// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Interruptor } from './Interruptor';

afterEach(cleanup);

describe('Interruptor', () => {
  it('é um checkbox de verdade, achado pelo rótulo', () => {
    const mudar = vi.fn();
    render(<Interruptor rotulo="Vacinação" descricao="caderneta em dia" onChange={mudar} />);
    const caixa = screen.getByRole('checkbox', { name: /Vacinação/ });
    expect((caixa as HTMLInputElement).checked).toBe(false);
    fireEvent.click(caixa);
    expect((caixa as HTMLInputElement).checked).toBe(true);
    expect(mudar).toHaveBeenCalledOnce();
  });

  it('clicar no texto também liga', () => {
    render(<Interruptor rotulo="Matrícula" />);
    fireEvent.click(screen.getByText('Matrícula'));
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
  });
});
