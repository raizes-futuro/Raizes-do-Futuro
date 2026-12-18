/* ---------------------------------------------------------------------------
   As regras do simulador do cofre (seção #cofre), sem nada de tela: o que o
   contrato prevê, para a página mostrar e o teste conferir.

   · O bônus é de R$ 30 por criança por mês.
   · Ele só sai com os três compromissos comprovados (vacinação, matrícula e
     frequência) E com pelo menos 2 das 3 assinaturas do cofre.
   · Se faltar algo, o valor fica guardado para a criança, nunca é perdido.
   · A receita do Relatório de Circularidade se divide em 60% renda direta,
     25% Fundo Infância e 15% operação.

   É uma simulação das regras, não uma projeção de receita.
--------------------------------------------------------------------------- */

export const BONUS_POR_CRIANCA = 30;
export const ASSINATURAS_MINIMAS = 2;
/** As crianças previstas na primeira fase (as metas da página). */
export const CRIANCAS_PRIMEIRA_FASE = 60;

export type Cofre =
  | { liberado: true; assinaturas: number }
  | { liberado: false; assinaturas: number; falta: 'compromisso' | 'assinatura' };

/** O cofre abre? Primeiro os compromissos da criança, depois as assinaturas. */
export function abrirCofre(compromissos: readonly boolean[], assinaturas: readonly boolean[]): Cofre {
  const quantas = assinaturas.filter(Boolean).length;
  if (!compromissos.every(Boolean)) return { liberado: false, assinaturas: quantas, falta: 'compromisso' };
  if (quantas < ASSINATURAS_MINIMAS) return { liberado: false, assinaturas: quantas, falta: 'assinatura' };
  return { liberado: true, assinaturas: quantas };
}

/** As três fatias, em pontos percentuais. Somam 100. */
export const PARTES = { renda: 60, fundo: 25, operacao: 15 } as const;

export type Divisao = {
  renda: number;
  fundo: number;
  operacao: number;
  /** Quantos bônus de R$ 30 o Fundo Infância paga. */
  bonus: number;
  /** Por quantos meses esses bônus cobrem as 60 crianças da primeira fase (0 se não chega a um mês). */
  meses: number;
};

/** Divide a receita. Conta em reais inteiros: o simulador anda de mil em mil. */
export function dividirReceita(receita: number): Divisao {
  const renda = Math.round((receita * PARTES.renda) / 100);
  const fundo = Math.round((receita * PARTES.fundo) / 100);
  const operacao = receita - renda - fundo;
  const bonus = Math.floor(fundo / BONUS_POR_CRIANCA);
  return { renda, fundo, operacao, bonus, meses: Math.floor(bonus / CRIANCAS_PRIMEIRA_FASE) };
}

/** "R$ 10.000", como no protótipo (sem centavos). */
export function reais(valor: number): string {
  return `R$ ${valor.toLocaleString('pt-BR')}`;
}
