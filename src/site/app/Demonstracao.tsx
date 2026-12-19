import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Botao, juntar, useMovimentoReduzido } from '../../components/ui';
import { URL_APP, URL_PAINEL_TESTE } from '../../config.js';
import { traduzir } from '../../lib/idioma.js';
import { CelularDaFamilia } from '../secoes/SecaoApp';
import { Icone } from '../secoes/comum';

/* ---------------------------------------------------------------------------
   A demonstração do ciclo em seis passos (página do app), igual ao protótipo:
   uma entrega sai da coleta e chega à família. Cada passo tem uma ação só; o
   "Próximo passo" faz a ação do passo, se ninguém fez, e anda. Tudo com dados
   de exemplo, e a nota embaixo diz isso.
--------------------------------------------------------------------------- */

const PASSOS: Array<[string, string]> = [
  ['Coleta', 'A coletora registra a entrega no celular, mesmo sem internet.'],
  ['Conferência da IA', 'Quatro detectores revisam a entrega. A IA sinaliza, uma pessoa decide.'],
  ['Validação', 'A verificação ambiental confirma origem e volume e inclui a entrega no Relatório de Circularidade.'],
  ['Venda', 'A empresa compra o relatório ou o turista leva uma peça. O contrato divide na hora.'],
  ['Cofre 2-de-3', 'Para o bônus de uma criança sair, duas das três partes precisam assinar.'],
  ['Na mão da família', 'A família vê tudo no app: o dinheiro do trabalho e o bônus do filho.'],
];

const MATERIAIS = ['Plástico PET', 'Vidro', 'Alumínio'];
const CONFERENCIAS = ['Pilha recontada', 'Sequência das fotos', 'Foto reaproveitada', 'Peso coerente'];
const VENDAS = [
  {
    valor: 2500,
    quem: 'Empresa (ESG)',
    o_que: 'Relatório de Circularidade do mês',
  },
  { valor: 80, quem: 'Turista', o_que: 'Luminária de vidro reaproveitado' },
];
const DIVISAO: Array<[string, number, string]> = [
  ['Renda direta · 60%', 0.6, 'bg-mata'],
  ['Fundo Infância · 25%', 0.25, 'bg-broto'],
  ['Operação · 15%', 0.15, 'bg-operacao'],
];
const ASSINANTES: Array<[string, string]> = [
  ['Equipe de território', 'comprovou vacina, matrícula e frequência'],
  ['Verificação ambiental', 'validou a coleta'],
  ['Representante comunitário', 'voz da comunidade'],
];

const reais = (n: number) => `R$ ${Math.round(n).toLocaleString('pt-BR')}`;
const quilos = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

const NADA_FEITO = [false, false, false, false, false, false];

/* Igual à variante demo-fixo do tailwind.config.js: a demonstração fica parada e a rolagem da página anda os passos. */
const FIXO = '(min-width: 901px) and (min-height: 600px)';

/* Peças de estilo que se repetem. */
const caixa = 'rounded-caixa border border-solid border-line bg-bg';
const linha = 'rounded-md border border-solid border-line bg-bg';
const rotulo = 'text-pequeno font-semibold';

function Resultado({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className={juntar(caixa, 'flex items-start gap-3 p-4 text-apoio')}>
      <Icone nome="confere" traco={2} className="size-5.5 text-broto" />
      <div>
        <b>{titulo}</b>
        <br />
        {children}
      </div>
    </div>
  );
}

function Codigo({ children }: { children: ReactNode }) {
  return (
    <code translate="no" className="font-mono text-mini text-mut">
      {children}
    </code>
  );
}

function Estado({ ok, children }: { ok?: boolean; children: ReactNode }) {
  return <p className={juntar('m-0 text-lead-app font-medium', ok && 'text-mata dark:text-broto-claro')}>{children}</p>;
}

export function Demonstracao() {
  const reduzido = useMovimentoReduzido();
  const [passo, setPasso] = useState(0);
  const [feitos, setFeitos] = useState(NADA_FEITO);
  const [material, setMaterial] = useState(MATERIAIS[0]);
  const [kg, setKg] = useState(18.5);
  const [kgRegistrado, setKgRegistrado] = useState(18.5);
  const [conferidas, setConferidas] = useState(0);
  const [confianca, setConfianca] = useState(false);
  const [venda, setVenda] = useState(VENDAS[0]!.valor);
  const [assinaturas, setAssinaturas] = useState([false, false, false]);
  const raiz = useRef<HTMLDivElement>(null);
  const fixo = useRef<HTMLDivElement>(null);
  const tempos = useRef<number[]>([]);
  const passoAtual = useRef(0);
  const irPelaRolagem = useRef<(_j: number) => void>(() => {});

  useEffect(() => () => tempos.current.forEach(clearTimeout), []);

  const assinadas = assinaturas.filter(Boolean).length;
  const liberado = assinadas >= 2;

  /* A ação de cada passo. */
  const acoes: Array<() => void> = [
    () => setKgRegistrado(kg),
    () => {
      tempos.current.forEach(clearTimeout);
      tempos.current = [];
      setConferidas(0);
      setConfianca(false);
      if (reduzido) {
        setConferidas(4);
        setConfianca(true);
        return;
      }
      CONFERENCIAS.forEach((_, k) => tempos.current.push(window.setTimeout(() => setConferidas(k + 1), 250 * (k + 1))));
      tempos.current.push(window.setTimeout(() => setConfianca(true), 1100));
    },
    () => {},
    () => {},
    () =>
      setAssinaturas(atual => {
        let marcadas = atual.filter(Boolean).length;
        return atual.map(a => {
          if (a || marcadas >= 2) return a;
          marcadas += 1;
          return true;
        });
      }),
    () => {},
  ];

  /** Faz as ações dos passos indicados que ainda não foram feitas. */
  const fazer = (indices: number[], refazer = false) => {
    const novos = [...feitos];
    for (const i of indices) {
      if (refazer || !novos[i]) {
        acoes[i]!();
        novos[i] = true;
      }
    }
    setFeitos(novos);
  };

  const ir = (j: number) => {
    fazer(Array.from({ length: j }, (_, k) => k));
    setPasso(j);
  };

  /* Com a demonstração parada, o trecho rolado escolhe o passo: a página leva
     ao meio do trecho do passo j. Como tudo está parado, o pulo não aparece. */
  const medir = () => {
    const trilho = raiz.current;
    const caixaFixa = fixo.current;
    if (!trilho || !caixaFixa) return null;
    if (!window.matchMedia?.(FIXO).matches) {
      caixaFixa.style.top = '';
      return null;
    }
    // Para 110px abaixo do topo; em tela baixa, sobe o que precisar para o cartão caber inteiro.
    const topo = Math.max(0, Math.min(110, window.innerHeight - caixaFixa.offsetHeight - 16));
    caixaFixa.style.top = `${topo}px`;
    const distancia = trilho.offsetHeight - caixaFixa.offsetHeight;
    return distancia > 0 ? { trilho, topo, distancia } : null;
  };

  const rolarAte = (j: number) => {
    passoAtual.current = j;
    const m = medir();
    if (!m) return false;
    const inicio = m.trilho.getBoundingClientRect().top + window.scrollY - m.topo;
    window.scrollTo({
      top: inicio + (m.distancia * (j + 0.5)) / 6,
      behavior: 'auto',
    });
    return true;
  };

  useEffect(() => {
    passoAtual.current = passo;
    irPelaRolagem.current = ir;
    medir();
  });

  useEffect(() => {
    const aoRolar = () => {
      const m = medir();
      if (!m) return;
      const caixa = m.trilho.getBoundingClientRect();
      if (caixa.bottom < 0 || caixa.top > window.innerHeight) return;
      const andado = Math.min(Math.max(m.topo - caixa.top, 0), m.distancia);
      const j = Math.min(5, Math.floor((andado / m.distancia) * 6));
      if (j !== passoAtual.current) {
        passoAtual.current = j;
        irPelaRolagem.current(j);
      }
    };
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('resize', aoRolar);
    return () => {
      window.removeEventListener('scroll', aoRolar);
      window.removeEventListener('resize', aoRolar);
    };
  }, []);

  const proximo = () => {
    fazer([passo]);
    const j = Math.min(passo + 1, 5);
    setPasso(j);
    if (!rolarAte(j))
      raiz.current?.scrollIntoView({
        block: 'start',
        behavior: reduzido ? 'auto' : 'smooth',
      });
  };

  const recomecar = () => {
    tempos.current.forEach(clearTimeout);
    setFeitos(NADA_FEITO);
    setConferidas(0);
    setConfianca(false);
    setAssinaturas([false, false, false]);
    setPasso(0);
    rolarAte(0);
  };

  const ouvir = () => {
    try {
      const texto = `${traduzir('Dinheiro das entregas')}: 1.548 reais. ${traduzir('Bônus do filho')}: ${liberado ? 30 : 0} reais.`;
      const fala = new SpeechSynthesisUtterance(texto);
      const lingua = document.documentElement.lang || 'pt-BR';
      fala.lang = lingua.startsWith('pt') ? 'pt-BR' : lingua;
      speechSynthesis.cancel();
      speechSynthesis.speak(fala);
    } catch {
      /* Sem leitura em voz alta neste navegador. */
    }
  };

  const [titulo, descricao] = PASSOS[passo]!;
  const acao = (texto: string) => (
    <Botao type="button" className="self-start" onClick={() => fazer([passo], true)}>
      {texto}
    </Botao>
  );

  const paineis: ReactNode[] = [
    <>
      <span className={rotulo}>Material</span>
      <div className="flex flex-wrap gap-2">
        {MATERIAIS.map(m => (
          <button
            key={m}
            type="button"
            aria-pressed={material === m}
            onClick={() => setMaterial(m)}
            className={juntar(
              'min-h-10.5 cursor-pointer rounded-full border border-solid px-4 font-sans text-pequeno font-medium',
              material === m ? 'border-ink bg-ink text-bg' : 'border-line bg-bg text-ink',
              'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-broto',
            )}
          >
            {m}
          </button>
        ))}
      </div>
      <label htmlFor="demo-kg" className={rotulo}>
        Peso da entrega
      </label>
      <div className="flex items-center gap-4">
        <input
          id="demo-kg"
          type="range"
          min={5}
          max={60}
          step={0.5}
          value={kg}
          onChange={e => setKg(Number(e.target.value))}
          className="flex-1 accent-mata"
        />
        <b className="min-w-valor-demo text-right text-valor-demo tabular-nums">{quilos(kg)} kg</b>
      </div>
      {acao('Registrar entrega')}
      {feitos[0] && (
        <Resultado titulo="Entrega registrada">
          <span>Peso, local e foto guardados no celular. Aguardando conferência.</span>
          <br />
          <Codigo>foto 9f3a…c21e</Codigo>
        </Resultado>
      )}
    </>,
    <>
      <div className="grid gap-2">
        {CONFERENCIAS.map((c, k) => (
          <div key={c} className={juntar(linha, 'flex items-center justify-between px-3.5 py-3 text-apoio')}>
            <span>{c}</span>
            <em
              className={juntar(
                'font-mono text-mini not-italic',
                k < conferidas ? 'text-mata dark:text-broto-claro' : 'text-mut',
              )}
            >
              {k < conferidas ? '✓ ok' : 'aguardando'}
            </em>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3.5 text-pequeno text-mut">
        <span>Confiança</span>
        <span className="relative h-2 flex-1 overflow-hidden rounded-full bg-bg">
          <i
            aria-hidden="true"
            style={{ width: confianca ? '94%' : 0 }}
            className="absolute inset-y-0 left-0 bg-broto transition-largura duration-segurar motion-reduce:transition-none"
          />
          <s aria-hidden="true" className="absolute inset-y-0 left-3/4 w-0.5 bg-ink opacity-50" />
        </span>
        <b className="text-ink">{confianca ? '0,94' : '—'}</b>
      </div>
      {acao('Rodar conferência')}
      {confianca && (
        <Resultado titulo="Sem alertas">
          <span>
            Confiança acima do limite de 0,75. Se algo parecesse estranho, a entrega iria para uma pessoa revisar, sem
            punição automática.
          </span>
        </Resultado>
      )}
    </>,
    <>
      <div className="grid grid-cols-1 gap-2.5 desktop:grid-cols-3">
        {[
          ['Relatório de Circularidade', `${quilos(feitos[2] ? 1240 + kgRegistrado : 1240)} kg`],
          ['Entregas validadas no mês', feitos[2] ? '64' : '63'],
          ['Sua entrega', `${quilos(kgRegistrado)} kg`],
        ].map(([nome, valor]) => (
          <div key={nome} className={juntar(caixa, 'p-3.5')}>
            <small className="block text-rotulo-demo text-mut">{nome}</small>
            <b className="text-numero-demo">{valor}</b>
          </div>
        ))}
      </div>
      {acao('Validar entrega')}
      {feitos[2] && (
        <Resultado titulo="Validada e registrada na blockchain">
          <span>A entrega entrou no relatório do mês. A partir daqui, ela gera renda.</span>
          <br />
          <Codigo>lote 7bE4…41aC</Codigo>
        </Resultado>
      )}
    </>,
    <>
      <div className="grid grid-cols-1 gap-2.5 desktop:grid-cols-2">
        {VENDAS.map(v => (
          <button
            key={v.valor}
            type="button"
            aria-pressed={venda === v.valor}
            onClick={() => setVenda(v.valor)}
            className={juntar(
              caixa,
              'flex cursor-pointer flex-col gap-1 p-4 text-left font-sans text-corpo text-ink',
              venda === v.valor ? 'border-ink ring-1 ring-inset ring-ink' : '',
              'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-broto',
            )}
          >
            <small className="text-legal text-mut">{v.quem}</small>
            <b className="text-preco-demo">{reais(v.valor)}</b>
            <span>{v.o_que}</span>
          </button>
        ))}
      </div>
      {acao('Registrar venda')}
      <div className="grid gap-2.5">
        {DIVISAO.map(([nome, parte, cor]) => (
          <div key={nome} className="grid grid-cols-rotulo-valor gap-x-3 gap-y-1.5 text-pequeno">
            <strong>{nome}</strong>
            <span>{reais(feitos[3] ? venda * parte : 0)}</span>
            <div className="col-span-full h-2.5 overflow-hidden rounded-full bg-bg">
              <i
                aria-hidden="true"
                style={{ width: feitos[3] ? `${parte * 100}%` : 0 }}
                className={juntar(
                  'block h-full rounded-full transition-largura duration-800 ease-saida motion-reduce:transition-none',
                  cor,
                )}
              />
            </div>
          </div>
        ))}
      </div>
    </>,
    <>
      <div className="grid gap-2">
        {ASSINANTES.map(([quem, o_que], k) => (
          <label key={quem} className={juntar(linha, 'flex cursor-pointer items-center gap-3 px-3.5 py-3 text-apoio')}>
            <input
              type="checkbox"
              checked={assinaturas[k]}
              onChange={e => setAssinaturas(atual => atual.map((a, n) => (n === k ? e.target.checked : a)))}
              className="size-5 flex-none accent-mata"
            />
            <span>
              <b>{quem}</b>
              <small className="block text-rotulo-demo text-mut">{o_que}</small>
            </span>
          </label>
        ))}
      </div>
      {assinadas === 0 && <Estado>Nenhuma assinatura ainda. Marque duas.</Estado>}
      {assinadas === 1 && <Estado>1 de 3 assinaturas. Falta uma.</Estado>}
      {liberado && <Estado ok>R$ 30 liberados para a família.</Estado>}
    </>,
    <>
      <div className="grid grid-cols-1 items-center gap-6 desktop:grid-cols-familia-demo">
        <div className="demo-fixo:zoom-celular max-desktop:mx-auto">
          <CelularDaFamilia pequeno />
        </div>
        <div className="flex flex-col gap-3">
          <ul className="m-0 grid list-none gap-1 p-0 text-apoio">
            {[
              ['Renda desta venda para as famílias', reais(venda * 0.6)],
              ['Bônus do filho', liberado ? 'R$ 30' : 'R$ 0'],
              ['Situação do bônus', liberado ? 'liberado' : 'guardado, nunca perdido'],
            ].map(([nome, valor]) => (
              <li key={nome} className="flex justify-between gap-3 border-0 border-b border-solid border-line py-3">
                <span>{nome}</span>
                <b className="tabular-nums">{valor}</b>
              </li>
            ))}
          </ul>
          <Botao type="button" variante="contorno" className="self-start" onClick={ouvir}>
            Ouvir em voz alta
          </Botao>
          <div className="flex flex-col gap-3.5">
            <Estado ok>Pronto: você acompanhou um real do resíduo até a família.</Estado>
            <div className="flex flex-wrap gap-2.5">
              <Botao href={URL_PAINEL_TESTE}>Abrir o painel completo</Botao>
              <Botao variante="contorno" href={URL_APP} target="_blank" rel="noopener noreferrer">
                Abrir o app
              </Botao>
              <Botao type="button" variante="contorno" onClick={recomecar}>
                Recomeçar
              </Botao>
            </div>
          </div>
        </div>
      </div>
    </>,
  ];

  return (
    <>
      <div ref={raiz} className="mt-bloco demo-fixo:h-trilho-demo">
        <div
          ref={fixo}
          className="grid grid-cols-1 items-start gap-colunas-demo demo-fixo:sticky demo-fixo:top-topo-demo desktop:grid-cols-demo"
        >
          <ol className="sticky top-topo-demo m-0 hidden list-none gap-1 p-0 desktop:grid">
            {PASSOS.map(([nome], k) => (
              <li key={nome}>
                <button
                  type="button"
                  aria-current={k === passo ? 'step' : undefined}
                  onClick={() => {
                    ir(k);
                    rolarAte(k);
                  }}
                  className={juntar(
                    'grid w-full cursor-pointer grid-cols-icone-app items-center gap-2.5 rounded-md border-0 px-3 py-2.5 text-left font-sans text-apoio font-medium',
                    k === passo ? 'bg-soft text-ink' : 'bg-transparent text-mut',
                    'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-broto',
                  )}
                >
                  <i
                    className={juntar(
                      'grid size-7 place-items-center rounded-full border border-solid font-mono text-mini not-italic',
                      k === passo
                        ? 'border-ink bg-ink text-bg'
                        : feitos[k]
                          ? 'border-broto bg-broto text-white'
                          : 'border-line',
                    )}
                  >
                    {k + 1}
                  </i>
                  <span>{nome}</span>
                </button>
              </li>
            ))}
          </ol>

          <div>
            <div className="mb-4 h-1 overflow-hidden rounded-full bg-soft desktop:hidden">
              <i
                aria-hidden="true"
                style={{ width: `${((passo + 1) / 6) * 100}%` }}
                className="block h-full bg-broto transition-largura duration-medio motion-reduce:transition-none"
              />
            </div>
            <div className="flex flex-col rounded-xl bg-soft p-demo desktop:min-h-demo">
              <div aria-live="polite">
                <span className="font-mono text-passo-demo uppercase text-mut">
                  <span>Passo</span> {passo + 1}/6
                </span>
                <h3 className="mb-0 mt-2 text-titulo-demo">{titulo}</h3>
                <p className="mb-0 mt-2.5 max-w-descricao-demo text-mut">{descricao}</p>
              </div>
              <div key={passo} className="mt-4 flex flex-col gap-3">
                {paineis[passo]}
              </div>
              <div
                className={juntar(
                  'mt-auto flex flex-wrap items-center justify-between gap-3 pt-4',
                  passo === 5 && 'demo-fixo:hidden',
                )}
              >
                <Botao
                  type="button"
                  variante="contorno"
                  disabled={passo === 0}
                  onClick={() => {
                    setPasso(passo - 1);
                    rolarAte(passo - 1);
                  }}
                  className="disabled:pointer-events-none disabled:opacity-35"
                >
                  Voltar
                </Botao>
                {passo < 5 && (
                  <Botao type="button" onClick={proximo}>
                    Próximo passo
                  </Botao>
                )}
              </div>
            </div>
            <p className="mb-0 mt-3.5 text-legal text-mut demo-fixo:hidden">
              Demonstração com dados de exemplo. O painel completo do projeto tem mais telas, como a trilha de prova de
              cada real e o explorador das transações.
            </p>
          </div>
        </div>
      </div>
      {/* Com a demonstração parada, a nota vem depois do trecho que rola. */}
      <div className="hidden grid-cols-demo gap-colunas-demo demo-fixo:grid">
        <p className="col-start-2 mb-0 mt-3.5 text-legal text-mut">
          Demonstração com dados de exemplo. O painel completo do projeto tem mais telas, como a trilha de prova de cada
          real e o explorador das transações.
        </p>
      </div>
    </>
  );
}
