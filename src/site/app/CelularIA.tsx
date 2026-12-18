import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Celular, juntar, useMovimentoReduzido } from '../../components/ui';
import { Icone } from '../secoes/comum';

/* ---------------------------------------------------------------------------
   O celular da capa da página do app: a IA conferindo uma entrega.

   Quem segura o botão "Segure para enviar" vê, em fases:
     0. a foto pronta;
     1. a IA analisando (a faixa varre a foto, as conferências giram);
     2. as garrafas marcadas, as conferências feitas e a confiança;
     3. "Entrega validada", que sobe por cima da tela.
   Depois volta ao começo. Com a tela à vista e ninguém mexendo, ele mesmo se
   segura e envia, como no protótipo (menos para quem pediu menos movimento:
   aí só anda quando a pessoa aperta, e pula direto para o fim).
--------------------------------------------------------------------------- */

type Fase = 0 | 1 | 2 | 3;

/* As garrafas da foto ilustrada: posição, giro, cor e tampa. */
const GARRAFAS: Array<[number, number, number, string, string]> = [
  [70, 108, -18, '#9cc7d8', '#1f4d33'],
  [96, 112, 8, '#b8dbe6', '#2f6a46'],
  [122, 104, 24, '#8bbccf', '#1f4d33'],
  [150, 112, -6, '#a9d2e0', '#7fb069'],
  [178, 106, 16, '#9cc7d8', '#1f4d33'],
  [204, 114, -20, '#b8dbe6', '#2f6a46'],
];

function FotoEntrega() {
  return (
    <svg className="block size-full" viewBox="0 0 270 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="270" height="170" fill="#dfe6d8" />
      <rect y="118" width="270" height="52" fill="#c9d3bf" />
      <path
        d="M30 150 C26 92 58 64 98 70 C116 44 166 44 182 70 C222 62 250 96 242 150 Z"
        fill="#e9ede4"
        stroke="#b7c2ad"
        strokeWidth="2"
      />
      <path d="M98 70 C112 84 168 84 182 70" fill="none" stroke="#b7c2ad" strokeWidth="2" />
      {GARRAFAS.map(([x, y, giro, cor, tampa]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${giro})`}>
          <rect x="-7" y="-20" width="14" height="40" rx="6" fill={cor} />
          <rect x="-3.5" y="-26" width="7" height="7" rx="2" fill={tampa} />
          <rect x="-7" y="-4" width="14" height="8" fill="#fff" opacity=".55" />
        </g>
      ))}
      <ellipse cx="136" cy="152" rx="110" ry="8" fill="#1f4d33" opacity=".08" />
    </svg>
  );
}

/* As caixas que a IA desenha em volta das garrafas (posição em % da foto). */
const CAIXAS = [
  { rotulo: 'PET 0,97', left: '17%', top: '40%', width: '26%', height: '40%' },
  { rotulo: 'PET 0,93', left: '44%', top: '34%', width: '22%', height: '44%' },
  { rotulo: 'PET 0,95', left: '66%', top: '38%', width: '20%', height: '42%' },
];

const CONFERENCIAS = ['Pilha recontada', 'Sequência das fotos', 'Foto reaproveitada', 'Peso coerente'];

/* O texto da etiqueta sobre a foto, por fase. */
const ETIQUETA: Record<Fase, string> = { 0: 'Foto pronta', 1: 'IA analisando', 2: 'IA analisando', 3: 'Sem alertas' };

export function CelularIA() {
  const reduzido = useMovimentoReduzido();
  const [fase, setFase] = useState<Fase>(0);
  const [segurando, setSegurando] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const controle = useRef({ apertar: () => {}, soltar: () => {}, enviar: () => {} });

  useEffect(() => {
    let tempos: number[] = [];
    let ocupado = false;
    let visivel = false;
    let automatico = 0;
    let segurar = 0;
    const depois = (ms: number, f: () => void) => tempos.push(window.setTimeout(f, ms));

    const recomecar = () => {
      tempos.forEach(clearTimeout);
      tempos = [];
      ocupado = false;
      setSegurando(false);
      setFase(0);
      armar();
    };
    const enviar = () => {
      ocupado = true;
      clearTimeout(automatico);
      clearTimeout(segurar);
      setSegurando(false);
      if (reduzido) {
        setFase(3);
        depois(6000, recomecar);
        return;
      }
      setFase(1);
      depois(2700, () => setFase(2));
      depois(5000, () => setFase(3));
      depois(9500, recomecar);
    };
    function armar() {
      clearTimeout(automatico);
      if (!visivel || reduzido) return;
      automatico = window.setTimeout(() => {
        if (ocupado) return;
        setSegurando(true);
        depois(950, enviar);
      }, 2600);
    }
    controle.current = {
      apertar: () => {
        if (ocupado) return;
        clearTimeout(automatico);
        setSegurando(true);
        segurar = window.setTimeout(enviar, 900);
      },
      soltar: () => {
        if (ocupado) return;
        clearTimeout(segurar);
        setSegurando(false);
        armar();
      },
      enviar: () => {
        if (!ocupado) enviar();
      },
    };

    let observador: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined' && raiz.current) {
      observador = new IntersectionObserver(([entrada]) => {
        visivel = Boolean(entrada?.isIntersecting);
        if (visivel && !ocupado) armar();
        else if (!visivel) clearTimeout(automatico);
      });
      observador.observe(raiz.current);
    }
    return () => {
      observador?.disconnect();
      tempos.forEach(clearTimeout);
      clearTimeout(automatico);
      clearTimeout(segurar);
    };
  }, [reduzido]);

  const teclado = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      controle.current.enviar();
    }
  };

  const marcado = fase >= 2;
  const validada = (
    <div
      aria-hidden={fase !== 3}
      className={juntar(
        'absolute inset-x-2.5 bottom-2.5 flex flex-col items-center gap-1.5 rounded-xl bg-mata px-4 pb-3.5 pt-4.5 text-center text-white',
        'transition-transform duration-550 ease-saida motion-reduce:transition-none',
        fase === 3 ? 'translate-y-0' : 'translate-y-fora',
      )}
    >
      <span
        className={juntar(
          'grid size-11 place-items-center rounded-full bg-broto text-tinta',
          fase === 3 && 'motion-safe:animate-saltar-ia',
        )}
      >
        <Icone nome="visto" traco={3} className="size-6.5" />
      </span>
      <b className="text-titulo-ia">Entrega validada</b>
      <span className="text-mini">A IA sinaliza, uma pessoa da equipe confirma. O valor entra no extrato.</span>
      <small className="text-micro text-nota-mata">valores de exemplo</small>
    </div>
  );

  return (
    <div ref={raiz} className="relative flex flex-col items-center">
      <span aria-hidden="true" className="halo-capa-app" />
      <Celular
        rotulo="Tela do app Raízes Família: uma nova entrega sendo conferida pela IA, com valores de exemplo"
        canto={
          <span className="rounded-xs border border-solid border-line px-1.5 py-0.5 text-rotulo font-semibold tracking-normal">
            A+
          </span>
        }
        nota={null}
        sobreposicao={validada}
        className="relative"
      >
        <p className="m-0 text-saudacao">Nova entrega</p>

        <div className="relative aspect-foto-ia flex-none overflow-hidden rounded-painel shadow-contorno">
          <FotoEntrega />
          {CAIXAS.map(({ rotulo, ...lugar }, i) => (
            <i
              key={rotulo}
              aria-hidden="true"
              style={{ ...lugar, transitionDelay: fase === 2 ? `${i * 150}ms` : undefined }}
              className={juntar(
                'absolute rounded-xs border-2 border-solid border-broto not-italic',
                'transition duration-medio ease-saida motion-reduce:transition-none',
                marcado ? 'scale-100 opacity-100' : 'scale-115 opacity-0',
              )}
            >
              <em
                style={{ left: -2, top: -19 } as CSSProperties}
                className="absolute whitespace-nowrap rounded-mini bg-mata px-1.25 py-0.75 font-mono text-caixa-ia not-italic text-white"
              >
                {rotulo}
              </em>
            </i>
          ))}
          <i
            aria-hidden="true"
            style={{ height: '34%' }}
            className={juntar(
              'absolute inset-x-0 top-0 -translate-y-fora varredura-ia',
              fase === 1 ? 'opacity-100 motion-safe:animate-varrer-ia' : 'opacity-0',
            )}
          />
          <span className="absolute bottom-2 right-2 text-nota">
            <b
              className={juntar(
                'inline-block rounded-full px-2 py-1 font-semibold text-white',
                fase === 3 ? 'bg-mata' : 'bg-etiqueta-ia',
              )}
            >
              {ETIQUETA[fase]}
            </b>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 text-celular-nota">
          <span className="rounded-full bg-white px-2 py-1 shadow-contorno">Plástico PET</span>
          <span className="rounded-full bg-white px-2 py-1 shadow-contorno">18,5 kg</span>
          <span className="rounded-full bg-white px-2 py-1 text-mut shadow-contorno">sem sinal: envia depois</span>
        </div>

        <ul className="m-0 grid list-none gap-1.25 p-0">
          {CONFERENCIAS.map((item, i) => (
            <li
              key={item}
              className="flex items-center justify-between rounded-item-ia bg-white px-2.5 py-1.5 text-mini shadow-contorno"
            >
              <span>{item}</span>
              <i
                aria-hidden="true"
                style={{ transitionDelay: marcado ? `${i * 220}ms` : undefined }}
                className={juntar(
                  'grid size-4 place-items-center rounded-full border-2 border-solid not-italic text-white',
                  'transition-colors duration-rapido motion-reduce:transition-none',
                  marcado ? 'border-broto bg-broto' : 'border-tinta/20',
                  fase === 1 && 'border-t-mata motion-safe:animate-girar-ia',
                )}
              >
                {marcado && <Icone nome="visto" traco={3.5} className="size-2.5" />}
              </i>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-confianca items-center gap-2 text-celular-mini text-mut">
          <small>Confiança</small>
          <span className="relative h-1.75 overflow-hidden rounded-full bg-trilho-ia">
            <i
              aria-hidden="true"
              style={{ width: marcado ? '94%' : 0 }}
              className="absolute inset-y-0 left-0 rounded-full bg-mata transition-largura delay-700 duration-lento ease-saida motion-reduce:transition-none"
            />
            <s aria-hidden="true" className="absolute inset-y-0 left-3/4 w-0.5 bg-tinta opacity-35" />
          </span>
          <b
            className={juntar(
              'tabular-nums text-tinta transition-opacity delay-1500 duration-300 motion-reduce:transition-none',
              marcado ? 'opacity-100' : 'opacity-0',
            )}
          >
            0,94
          </b>
        </div>

        <button
          type="button"
          aria-disabled={fase !== 0}
          onPointerDown={e => {
            e.preventDefault();
            controle.current.apertar();
          }}
          onPointerUp={() => controle.current.soltar()}
          onPointerLeave={() => controle.current.soltar()}
          onPointerCancel={() => controle.current.soltar()}
          onKeyDown={teclado}
          className={juntar(
            'relative mt-auto grid h-11 w-full touch-none select-none place-items-center overflow-hidden rounded-full border-0 bg-tinta p-0 font-sans text-botao-ia text-white',
            'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-broto',
            fase === 0 ? 'cursor-pointer' : 'cursor-default',
          )}
        >
          <i
            aria-hidden="true"
            className={juntar(
              'absolute inset-0 origin-left bg-broto',
              fase !== 0 || segurando ? 'scale-x-100' : 'scale-x-0',
              fase === 0 && segurando && 'transition-transform duration-segurar ease-linear',
            )}
          />
          <span className="relative">{fase === 0 ? 'Segure para enviar' : 'Enviando…'}</span>
        </button>
      </Celular>
      <span role="status" className="sr-only">
        {fase === 1 ? 'IA analisando' : fase === 3 ? 'Entrega validada' : ''}
      </span>
    </div>
  );
}
