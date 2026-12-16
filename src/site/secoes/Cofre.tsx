import { useEffect, useRef, useState } from 'react';
import { Interruptor, juntar, useMovimentoReduzido } from '../../components/ui';
import { abrirCofre, BONUS_POR_CRIANCA, CRIANCAS_PRIMEIRA_FASE, dividirReceita, PARTES, reais } from './regras-do-cofre';

/* ---------------------------------------------------------------------------
   "Ninguém abre sozinho": o simulador do Fundo Infância.

   À esquerda, os compromissos da criança e as assinaturas do cofre (dá para
   desligar e ver o valor ficar guardado). À direita, a divisão da receita.
   As regras estão em regras-do-cofre.ts.

   Em tela de 768px ou mais, a moldura vem deitada (rotateX 20°) e levanta
   enquanto a seção passa, e o título sobe 100px. No celular, ou com menos
   movimento pedido, tudo fica parado. A tela do simulador é sempre clara,
   como no protótipo (data-theme="light").
--------------------------------------------------------------------------- */

const COMPROMISSOS = [
  { rotulo: 'Vacinação', descricao: 'caderneta em dia' },
  { rotulo: 'Matrícula', descricao: 'confirmada na escola' },
  { rotulo: 'Frequência', descricao: 'presença mínima no mês' },
];

const ASSINATURAS = [
  { rotulo: 'Equipe de território', descricao: 'presença no território' },
  { rotulo: 'Verificação ambiental', descricao: 'validação da coleta' },
  { rotulo: 'Representante comunitário', descricao: 'voz da comunidade' },
];

const FATIAS = [
  {
    chave: 'renda',
    rotulo: `Renda direta · ${PARTES.renda}%`,
    cor: 'bg-mata',
    legenda: 'direto para as famílias que fazem a coleta, sem condição',
  },
  {
    chave: 'fundo',
    rotulo: `Fundo Infância · ${PARTES.fundo}%`,
    cor: 'bg-broto',
    legenda: 'reservado para o bônus, liberado pelo cofre 2-de-3',
  },
  {
    chave: 'operacao',
    rotulo: `Operação · ${PARTES.operacao}%`,
    cor: 'bg-operacao',
    legenda: 'validação em campo, logística e infraestrutura',
  },
] as const;

const RECEITA = { minima: 1000, maxima: 60000, passo: 1000, inicial: 10000 };

const LARGO = '(min-width: 768px)';

/** O texto depois do número de bônus. */
function legendaDoBonus(meses: number): string {
  const base = `bônus de R$ ${BONUS_POR_CRIANCA} por criança`;
  if (meses === 0) return base;
  return `${base}, ou as ${CRIANCAS_PRIMEIRA_FASE} crianças da primeira fase cobertas por ${meses} ${meses > 1 ? 'meses' : 'mês'}`;
}

/** Troca um item de uma lista de liga/desliga. */
const trocar = (lista: boolean[], i: number, valor: boolean) => lista.map((v, j) => (j === i ? valor : v));

export function Cofre() {
  const [compromissos, setCompromissos] = useState([true, true, true]);
  const [assinaturas, setAssinaturas] = useState([true, true, false]);
  const [receita, setReceita] = useState(RECEITA.inicial);

  const cofre = abrirCofre(compromissos, assinaturas);
  const divisao = dividirReceita(receita);

  let explicacao: string;
  if (cofre.liberado)
    explicacao = `Liberado por criança/mês: ${cofre.assinaturas} de 3 assinaturas e compromissos comprovados.`;
  else if (cofre.falta === 'compromisso')
    explicacao = 'Falta comprovar um compromisso. O valor fica guardado para a criança, nunca é perdido.';
  else explicacao = `Só ${cofre.assinaturas} de 3 assinaturas. Ninguém abre o cofre sozinho: o valor continua guardado.`;

  const secao = useRef<HTMLElement>(null);
  const cabecalho = useRef<HTMLDivElement>(null);
  const moldura = useRef<HTMLDivElement>(null);
  const reduzido = useMovimentoReduzido();

  /* A moldura levanta com a rolagem: p vai de 0 (seção entrando por baixo)
     a 1 (seção saindo por cima). */
  useEffect(() => {
    const el = secao.current;
    const cab = cabecalho.current;
    const mol = moldura.current;
    if (!el || !cab || !mol) return;
    const largo = typeof window.matchMedia === 'function' ? window.matchMedia(LARGO) : null;
    let quadro = 0;

    const medir = () => {
      quadro = 0;
      if (reduzido || !largo?.matches) {
        mol.style.transform = '';
        cab.style.transform = '';
        return;
      }
      const r = el.getBoundingClientRect();
      const janela = window.innerHeight;
      const p = Math.min(1, Math.max(0, (janela - r.top) / (r.height + janela)));
      mol.style.transform = `rotateX(${(20 * (1 - p)).toFixed(2)}deg) scale(${(1.05 - 0.05 * p).toFixed(4)})`;
      cab.style.transform = `translateY(${(-100 * p).toFixed(1)}px)`;
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };

    medir();
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    largo?.addEventListener('change', agendar);
    return () => {
      window.removeEventListener('scroll', agendar);
      window.removeEventListener('resize', agendar);
      largo?.removeEventListener('change', agendar);
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, [reduzido]);

  return (
    <section
      ref={secao}
      id="cofre"
      aria-label="Simulador do cofre"
      className="relative flex items-center justify-center overflow-x-clip px-3 py-15 md:h-secao-cofre md:px-4 md:py-20"
    >
      <div className="relative w-full py-10 perspectiva-cofre">
        <div
          ref={cabecalho}
          className="mx-auto flex max-w-largo flex-col items-center gap-4 text-center will-change-transform"
        >
          <h2 className="m-0 text-balance text-titulo-cofre">Ninguém abre sozinho</h2>
          <p className="m-0 max-w-texto-cofre text-mut">
            O Fundo Infância fica num contrato inteligente: ele libera R$ 30 por criança por mês quando vacinação,
            matrícula e frequência forem comprovadas, e só com 2 de 3 assinaturas. Se faltar um compromisso, o valor
            fica reservado para a criança, nunca perdido. Desligue um compromisso ou tire uma assinatura e veja o que
            acontece.
          </p>
        </div>

        <div
          ref={moldura}
          className="mx-auto mt-7 max-w-moldura origin-top rounded-frame border-4 border-solid border-moldura-borda bg-moldura p-2 shadow-elevada will-change-transform md:-mt-3 md:h-moldura md:p-5.5"
        >
          <div data-theme="light" className="size-full rounded-painel bg-cofre-tela text-tinta md:overflow-auto">
            <div className="grid min-h-full grid-cols-1 gap-3.5 p-3 md:grid-cols-2 md:p-3.5">
              <div className="flex flex-col gap-2 rounded-painel border border-solid border-fio bg-white p-4.5">
                <h3 className="m-0 text-titulo-painel">Bônus da criança</h3>
                <small className="text-mini leading-corpo text-mut">Compromissos da criança</small>
                {COMPROMISSOS.map((item, i) => (
                  <Interruptor
                    key={item.rotulo}
                    rotulo={item.rotulo}
                    descricao={item.descricao}
                    checked={compromissos[i]}
                    onChange={e => setCompromissos(lista => trocar(lista, i, e.target.checked))}
                    className="border-0 border-t border-solid border-fio"
                  />
                ))}
                <small className="mt-1.5 text-mini leading-corpo text-mut">Assinaturas do cofre</small>
                {ASSINATURAS.map((item, i) => (
                  <Interruptor
                    key={item.rotulo}
                    rotulo={item.rotulo}
                    descricao={item.descricao}
                    checked={assinaturas[i]}
                    onChange={e => setAssinaturas(lista => trocar(lista, i, e.target.checked))}
                    className="border-0 border-t border-solid border-fio"
                  />
                ))}
                <div
                  aria-live="polite"
                  className={juntar(
                    'mt-auto flex flex-col gap-1 rounded-caixa p-4 transition-colors duration-300 motion-reduce:transition-none',
                    cofre.liberado ? 'bg-mata text-white' : 'bg-reservado text-tinta',
                  )}
                >
                  <b className="text-valor-cofre">
                    {cofre.liberado ? `R$ ${BONUS_POR_CRIANCA}` : 'Reservado'}
                  </b>
                  <span className="text-legal opacity-85">{explicacao}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 rounded-painel border border-solid border-fio bg-white p-4.5">
                <h3 className="m-0 text-titulo-painel">Para onde vai cada real</h3>
                <small className="text-mini leading-corpo text-mut">Receita gerada pelo Relatório de Circularidade</small>
                <div className="flex flex-col gap-2">
                  <output htmlFor="cofre-receita" className="text-valor-receita tabular-nums">
                    {reais(receita)}
                  </output>
                  <input
                    id="cofre-receita"
                    type="range"
                    min={RECEITA.minima}
                    max={RECEITA.maxima}
                    step={RECEITA.passo}
                    value={receita}
                    onChange={e => setReceita(Number(e.target.value))}
                    aria-label="Receita gerada"
                    className="m-0 h-7 w-full accent-mata"
                  />
                </div>
                <div className="flex flex-col gap-2.5">
                  {FATIAS.map(fatia => (
                    <div key={fatia.chave} className="grid grid-cols-rotulo-valor items-center gap-x-3 gap-y-1">
                      <b className="text-pequeno font-semibold leading-corpo">{fatia.rotulo}</b>
                      <em className="whitespace-nowrap font-semibold not-italic tabular-nums">
                        {reais(divisao[fatia.chave])}
                      </em>
                      <div className="col-span-full h-2.5 overflow-hidden rounded-full bg-trilho">
                        <i
                          className={juntar('block h-full rounded-full', fatia.cor)}
                          style={{ width: `${PARTES[fatia.chave]}%` }}
                        />
                      </div>
                      <small className="col-span-full text-mini leading-corpo text-mut">{fatia.legenda}</small>
                    </div>
                  ))}
                </div>
                <p className="mb-0 mt-auto rounded-caixa bg-sol-claro p-3.5 text-pequeno">
                  <b className="text-valor-bonus">{divisao.bonus.toLocaleString('pt-BR')}</b>
                  {/* Um texto só, para o tradutor achar a frase inteira. */}
                  {` ${legendaDoBonus(divisao.meses)}`}
                </p>
              </div>
            </div>
          </div>
        </div>
        <p className="mx-auto mb-0 mt-3.5 max-w-moldura text-center text-legal text-mut">
          Simulação com as regras previstas no contrato: divisão 60/25/15 e bônus de R$ 30 por criança/mês. Não é
          projeção de receita.
        </p>
      </div>
    </section>
  );
}
