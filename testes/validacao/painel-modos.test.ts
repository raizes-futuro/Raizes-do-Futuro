/* ---------------------------------------------------------------------------
   Os dois modos do painel: /painel (real, lê a base) e /painel/teste (exemplo).
   Aqui ficam as regras que decidem o que cada modo mostra, sem subir a tela.
--------------------------------------------------------------------------- */
import { describe, expect, it } from 'vitest';
import { modoDoPainel } from '../../src/navegacao/rotas';
// @ts-expect-error módulo JS sem tipos
import { juntarConsentimentos } from '../../src/lib/sincronizacao.js';
// @ts-expect-error módulo JSX sem tipos
import { estadoVazio, estadoInicial } from '../../src/estado/store.jsx';
// @ts-expect-error módulo JSX sem tipos
import { resumirPesquisa } from '../../src/views/PedidosFamilias.jsx';
// @ts-expect-error módulo JSX sem tipos
import { quilosPorSemana } from '../../src/views/VisaoGeralReal.jsx';

describe('modoDoPainel', () => {
  it('/painel é o real e /painel/teste é o exemplo', () => {
    expect(modoDoPainel('/painel')).toBe('real');
    expect(modoDoPainel('/painel/')).toBe('real');
    expect(modoDoPainel('/painel/teste')).toBe('teste');
    expect(modoDoPainel('/painel/teste?x=1')).toBe('teste');
  });
});

describe('estadoVazio', () => {
  it('o modo real não começa com nenhum dado de exemplo', () => {
    const s = estadoVazio();
    for (const lista of ['familias', 'coletas', 'vendas', 'transacoes', 'propostas', 'relatorios', 'contestacoes']) {
      expect(s[lista], lista).toEqual([]);
    }
    expect(s.caixas).toEqual({ renda: 0, fundo: 0, operacao: 0, fundoLiberado: 0 });
  });

  it('o modo teste continua com o exemplo', () => {
    expect(estadoInicial().familias.length).toBeGreaterThan(0);
  });
});

describe('juntarConsentimentos', () => {
  const base = { versaoTermo: 'v1', coletadoEm: '2026-12-01T10:00:00Z', revogadoEm: null };

  it('junta o que só o aparelho tem com o que só a base tem', () => {
    const juntos = juntarConsentimentos([{ ...base, id: 1 }], [{ ...base, id: 2, coletadoEm: '2026-12-02T10:00:00Z' }]);
    expect(juntos.map((c: { id: number }) => c.id)).toEqual([1, 2]);
  });

  it('revogado em qualquer lado continua revogado', () => {
    const daBase = juntarConsentimentos([{ ...base, id: 1 }], [{ ...base, id: 1, revogadoEm: '2026-12-10T00:00:00Z' }]);
    expect(daBase[0].revogadoEm).toBe('2026-12-10T00:00:00Z');
    const doAparelho = juntarConsentimentos([{ ...base, id: 1, revogadoEm: '2026-12-11T00:00:00Z' }], [{ ...base, id: 1 }]);
    expect(doAparelho[0].revogadoEm).toBe('2026-12-11T00:00:00Z');
  });

  it('sem nada dos dois lados, lista vazia', () => {
    expect(juntarConsentimentos(undefined, undefined)).toEqual([]);
  });
});

describe('resumirPesquisa', () => {
  it('agrupa por mês e calcula prazo e médias', () => {
    const [m] = resumirPesquisa([
      { respostas: { mes: 'dezembro', ano: 2026, prazo: 'sim', ajuda: 5, facil: 4, texto: 'mais mutirões' }, criada_em: 'x' },
      { respostas: { mes: 'dezembro', ano: 2026, prazo: 'nao', ajuda: 3, facil: 2, texto: '' }, criada_em: 'y' },
    ]);
    expect(m.total).toBe(2);
    expect(m.noPrazo).toBe(1);
    expect(m.comPrazo).toBe(2);
    expect(m.ajuda).toBe(4);
    expect(m.facil).toBe(3);
    expect(m.sugestoes.map((s: { texto: string }) => s.texto)).toEqual(['mais mutirões']);
  });
});

describe('quilosPorSemana', () => {
  it('soma só o validado, na semana certa', () => {
    const hoje = new Date('2026-12-17T12:00:00'); // quinta
    const semanas = quilosPorSemana([
      { status: 'validada', kg: 10, data: '2026-12-14' }, // segunda desta semana
      { status: 'validada', kg: 5, data: '2026-12-17' },
      { status: 'pendente', kg: 99, data: '2026-12-15' },
      { status: 'validada', kg: 7, data: '2026-12-08' }, // semana anterior
    ], 8, hoje);
    expect(semanas).toHaveLength(8);
    expect(semanas[7]).toEqual(['2026-12-14', 15]);
    expect(semanas[6]).toEqual(['2026-12-07', 7]);
  });
});
