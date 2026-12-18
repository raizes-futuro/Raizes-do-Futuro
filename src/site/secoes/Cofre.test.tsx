// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Cofre } from './Cofre';
import { abrirCofre, dividirReceita, reais } from './regras-do-cofre';

afterEach(cleanup);

describe('regras do cofre', () => {
  it('libera com os três compromissos e 2 de 3 assinaturas', () => {
    expect(abrirCofre([true, true, true], [true, true, false])).toEqual({ liberado: true, assinaturas: 2 });
    expect(abrirCofre([true, true, true], [true, true, true])).toEqual({ liberado: true, assinaturas: 3 });
  });

  it('guarda o valor se falta um compromisso, mesmo com todas as assinaturas', () => {
    expect(abrirCofre([true, false, true], [true, true, true])).toMatchObject({ liberado: false, falta: 'compromisso' });
  });

  it('ninguém abre sozinho: uma assinatura não basta', () => {
    expect(abrirCofre([true, true, true], [false, true, false])).toMatchObject({
      liberado: false,
      falta: 'assinatura',
      assinaturas: 1,
    });
  });

  it('divide 60/25/15 sem perder um real', () => {
    for (let receita = 1000; receita <= 60000; receita += 1000) {
      const d = dividirReceita(receita);
      expect(d.renda + d.fundo + d.operacao).toBe(receita);
    }
    expect(dividirReceita(10000)).toEqual({ renda: 6000, fundo: 2500, operacao: 1500, bonus: 83, meses: 1 });
    expect(dividirReceita(1000)).toMatchObject({ bonus: 8, meses: 0 });
  });

  it('escreve o valor como no protótipo', () => {
    expect(reais(10000)).toBe('R$ 10.000');
  });
});

describe('Cofre (tela)', () => {
  it('começa liberado e fica "Reservado" ao desligar a vacinação', () => {
    render(<Cofre />);
    expect(screen.getByText('R$ 30')).toBeTruthy();
    fireEvent.click(screen.getByRole('checkbox', { name: /Vacinação/ }));
    expect(screen.getByText('Reservado')).toBeTruthy();
    expect(screen.getByText(/Falta comprovar um compromisso/)).toBeTruthy();
  });

  it('a barra de receita muda a divisão e os bônus', () => {
    render(<Cofre />);
    fireEvent.change(screen.getByRole('slider', { name: 'Receita gerada' }), { target: { value: '30000' } });
    expect(screen.getByText('R$ 30.000')).toBeTruthy();
    expect(screen.getByText('R$ 18.000')).toBeTruthy();
    expect(screen.getByText(/as 60 crianças da primeira fase cobertas por 4 meses/)).toBeTruthy();
  });
});
