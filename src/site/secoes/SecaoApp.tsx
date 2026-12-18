import { Botao, Celular } from '../../components/ui';
import { ENDERECOS } from '../../navegacao/rotas';
import { Icone, Largura } from './comum';

/* O app Raízes Família: o texto e os botões à esquerda (os recursos do app
   ficam na página do app, para não repetir), um celular
   inclinado à direita (no celular, ele vem primeiro). Os valores na tela são
   de exemplo, e a tela diz isso. */

function Confere() {
  return (
    <i aria-hidden="true" className="grid size-4 flex-none place-items-center rounded-full bg-broto">
      <svg viewBox="0 0 10 10" width="8" height="8" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 5.2l2 2 4-4.4" />
      </svg>
    </i>
  );
}

/** A tela do app com o saldo da família e o bônus dos filhos (valores de
    exemplo). Aparece aqui e no último passo da demonstração, na página do app.
    Lá ela é pequena e vai sem a nota "valores de exemplo", que esbarrava nos
    botões; a nota embaixo da demonstração já diz que os dados são de exemplo. */
export function CelularDaFamilia({ className, pequeno }: { className?: string; pequeno?: boolean }) {
  return (
    <Celular
      rotulo="Tela do app Raízes Família: o dinheiro das entregas e o bônus dos filhos, com valores de exemplo"
      canto={
        <span className="rounded-xs border border-solid border-line px-1.5 py-0.5 text-rotulo font-semibold tracking-normal">
          A+
        </span>
      }
      pequeno={pequeno}
      nota={pequeno ? null : undefined}
      className={className}
    >
      <p className="m-0 text-saudacao">Oi, família da Maria</p>
      <div className="flex flex-col gap-0.5 rounded-lg bg-mata p-3.5 text-white">
        <small className="text-celular-mini text-sobre-mata">Dinheiro das entregas</small>
        <b className="text-saldo">R$ 1.548</b>
        <span className="text-celular-nota text-broto-claro">pago pelo trabalho, sem condição</span>
      </div>
      <div className="flex flex-col gap-1.75 rounded-lg bg-white px-3.5 py-3 shadow-contorno">
        <small className="text-celular-mini text-mut">Bônus dos filhos</small>
        {['Vacina', 'Matrícula', 'Frequência'].map(item => (
          <div key={item} className="flex items-center justify-between">
            <span>{item}</span>
            <Confere />
          </div>
        ))}
        <b className="text-pequeno font-semibold text-mata">R$ 30 liberados</b>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2">
        <span className="flex h-10.5 items-center justify-center gap-1.5 rounded-full bg-tinta text-botao-celular text-white">
          <Icone nome="ouvir" className="size-4" />
          Ouvir
        </span>
        <span className="flex h-10.5 items-center justify-center gap-1.5 rounded-full bg-botao-celular text-botao-celular text-tinta">
          Sacar via Pix
        </span>
      </div>
    </Celular>
  );
}

export function SecaoApp() {
  return (
    <section id="oapp" className="pt-secao">
      <Largura className="grid grid-cols-1 items-center gap-colunas-app menu:grid-cols-app">
        <div className="revelar">
          <h2 className="m-0 text-balance text-titulo-secao">O Raízes na palma da mão</h2>
          <p className="mb-0 mt-5 max-w-lista text-lead-app text-mut">
            No app Raízes Família, cada família vê o dinheiro das suas entregas, acompanha o bônus dos filhos e fala
            com a agente do Raízes, mesmo com celular simples e internet fraca.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Botao href={ENDERECOS.app}>Conhecer o app</Botao>
            <Botao variante="contorno" href={`${ENDERECOS.app}#demo`}>
              Testar a demonstração
            </Botao>
          </div>
        </div>

        <div className="relative flex justify-center max-menu:order-first">
          <span aria-hidden="true" className="halo-app" />
          <CelularDaFamilia className="relative -rotate-3" />
        </div>
      </Largura>
    </section>
  );
}
