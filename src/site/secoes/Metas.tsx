import { useEffect, useRef, useState } from 'react';
import { TituloSecao, useMovimentoReduzido } from '../../components/ui';
import { Icone, Largura } from './comum';

/* As metas da primeira fase. São METAS, e a seção diz isso com todas as
   letras: o projeto está em implantação. Os números contam de 0 até o valor
   (1,4s, desacelerando) na primeira vez que aparecem; com menos movimento,
   já aparecem prontos. */

const METAS = [
  { valor: 30, sufixo: '+', legenda: 'famílias alcançadas' },
  { valor: 60, sufixo: '', legenda: 'crianças no Fundo Infância' },
  { valor: 12, sufixo: ' t', legenda: 'de resíduo coletado e validado' },
];

const DURACAO = 1400;

function Contador({ valor, sufixo }: { valor: number; sufixo: string }) {
  const el = useRef<HTMLElement>(null);
  const reduzido = useMovimentoReduzido();
  /* Começa no valor final: sem JavaScript, ou antes de rolar até aqui, o número certo já está na tela. */
  const [mostrado, setMostrado] = useState(valor);

  useEffect(() => {
    const alvo = el.current;
    if (!alvo || reduzido || typeof IntersectionObserver === 'undefined') return;
    let quadro = 0;
    const observador = new IntersectionObserver(
      entradas => {
        if (!entradas.some(e => e.isIntersecting)) return;
        observador.disconnect();
        const inicio = performance.now();
        const passo = (agora: number) => {
          const k = Math.min(1, (agora - inicio) / DURACAO);
          setMostrado(Math.round(valor * (1 - (1 - k) ** 3)));
          if (k < 1) quadro = requestAnimationFrame(passo);
        };
        quadro = requestAnimationFrame(passo);
      },
      { threshold: 0.6 },
    );
    observador.observe(alvo);
    return () => {
      observador.disconnect();
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, [valor, reduzido]);

  return (
    <b ref={el} className="text-meta tabular-nums">
      {`${mostrado}${sufixo}`}
    </b>
  );
}

export function Metas() {
  return (
    <section id="metas" className="pt-metas">
      <Largura>
        <TituloSecao
          lado
          peso="medio"
          titulo="Onde o ciclo quer chegar primeiro"
          subtitulo="A tecnologia está pronta para rodar em qualquer comunidade. Estas são as metas da primeira fase."
          className="mb-8 mt-4.5 revelar"
        />
        <div className="mt-7.5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {METAS.map(meta => (
            <div
              key={meta.legenda}
              className="flex flex-col gap-1.5 border-0 border-t border-solid border-line pt-4.5"
            >
              <Contador valor={meta.valor} sufixo={meta.sufixo} />
              <span className="text-apoio text-mut">{meta.legenda}</span>
            </div>
          ))}
        </div>
        <p className="mb-0 mt-7 flex max-w-largo items-start gap-2.5 text-pequeno text-mut">
          <Icone nome="aviso" traco={1.7} className="mt-px size-4.5 text-broto" />
          <span>
            Metas da primeira fase. O projeto está em implantação: a coleta, a divisão da receita e os bônus ainda não
            começaram.
          </span>
        </p>
      </Largura>
    </section>
  );
}
