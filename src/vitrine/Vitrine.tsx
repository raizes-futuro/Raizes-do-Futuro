import { useEffect, useState, type ReactNode } from 'react';
import {
  Botao,
  Carrossel,
  CartaoCarrossel,
  CartaoEmpilhado,
  CartoesEmpilhados,
  Cartao,
  Celular,
  Interruptor,
  Logo,
  Perguntas,
  TituloSecao,
} from '../components/ui';
import RaizesLogo3D from '../components/brand/RaizesLogo3D';

/* ---------------------------------------------------------------------------
   Vitrine: todos os componentes da identidade nova numa página só, para
   conferir no claro e no escuro, de 320px a 1920px. Só existe no `npm run dev`.
   Os textos vêm do protótipo; nada aqui é conteúdo novo do site.
--------------------------------------------------------------------------- */

type Tema = 'sistema' | 'light' | 'dark';

const foto = (caminho: string) => `${import.meta.env.BASE_URL}brand/fotos/${caminho}`;

/** Uma seção da vitrine. `largo` deixa o conteúdo ocupar a largura toda (carrossel, pilha). */
function Bloco({ titulo, largo = false, children }: { titulo: string; largo?: boolean; children: ReactNode }) {
  return (
    <section className="border-0 border-t border-solid border-line py-12">
      <div className="mx-auto max-w-container px-gutter">
        <h2 className="m-0 mb-8 font-mono text-rotulo uppercase text-mut">{titulo}</h2>
        {!largo && children}
      </div>
      {largo && children}
    </section>
  );
}

export function Vitrine() {
  const [tema, setTema] = useState<Tema>('sistema');
  const [vacina, setVacina] = useState(true);

  useEffect(() => {
    const raiz = document.documentElement;
    if (tema === 'sistema') raiz.removeAttribute('data-theme');
    else raiz.setAttribute('data-theme', tema);
  }, [tema]);

  return (
    <div data-identidade-nova className="min-h-screen bg-bg font-sans text-corpo text-ink">
      <div className="mx-auto max-w-container px-gutter">
        <header className="flex flex-wrap items-center justify-between gap-4 py-6">
          <Logo />
          <fieldset className="m-0 flex gap-2 border-0 p-0">
            <legend className="sr-only">Tema</legend>
            {(['sistema', 'light', 'dark'] as const).map(opcao => (
              <Botao
                key={opcao}
                variante={tema === opcao ? 'escuro' : 'contorno'}
                seta={false}
                aria-pressed={tema === opcao}
                onClick={() => setTema(opcao)}
              >
                {opcao === 'sistema' ? 'Sistema' : opcao === 'light' ? 'Claro' : 'Escuro'}
              </Botao>
            ))}
          </fieldset>
        </header>
      </div>

        <Bloco titulo="Botão">
          <div className="flex flex-wrap items-center gap-3">
            <Botao href="#contato">Fazer parte</Botao>
            <Botao variante="contorno">Copiar mensagem</Botao>
            <Botao disabled>Desativado</Botao>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl bg-mata p-cartao">
            <Botao variante="claro" href="#demo">
              Ver demo
            </Botao>
            <Botao variante="contorno-claro">Abrir o app</Botao>
          </div>
        </Bloco>

        <Bloco titulo="Logo">
          <div className="flex flex-wrap items-end gap-10">
            <Logo forma="horizontal" />
            <Logo forma="vertical" />
            <Logo forma="simbolo" largura={40} />
          </div>
          <div className="mt-6 flex flex-wrap items-end gap-10 rounded-xl bg-rodape p-cartao">
            <Logo forma="horizontal" fundo="escuro" />
            <Logo forma="simbolo" fundo="escuro" largura={40} />
          </div>
          <div className="mt-6 size-40">
            <RaizesLogo3D />
          </div>
        </Bloco>

        <Bloco titulo="Título de seção">
          <TituloSecao
            titulo="Renda para as famílias, proteção para as crianças"
            subtitulo="Cada quilo coletado é validado, vira evidência on-chain e gera receita, que um contrato inteligente divide automaticamente."
          />
        </Bloco>

        <Bloco titulo="Cartões">
          <div className="grid gap-4 tablet:grid-cols-2">
            <Cartao>
              <h3 className="m-0 text-titulo-cartao">Renda direta</h3>
              <p className="mb-0 mt-2 text-mut">60% da receita vai para as famílias, sem condição.</p>
            </Cartao>
            <Cartao variante="destaque">
              <span className="font-mono text-rotulo uppercase text-broto-claro">Fundo Infância</span>
              <h3 className="mb-0 mt-2 text-titulo-cartao">R$ 30 por criança por mês</h3>
              <p className="mb-0 mt-2 text-sobre-mata">Com vacina, matrícula e frequência em dia. Se faltar, fica guardado.</p>
            </Cartao>
          </div>
        </Bloco>

        <Bloco titulo="Perguntas">
          <div className="flex flex-col items-center gap-10">
            <TituloSecao titulo="Perguntas frequentes" centro />
            <Perguntas
              itens={[
                {
                  pergunta: 'O que é o Raízes do Futuro?',
                  resposta:
                    'Uma plataforma que transforma a coleta de recicláveis em renda para as famílias e em proteção para as crianças. Cada quilo coletado é validado, vira evidência on-chain e gera receita, que um contrato inteligente divide automaticamente.',
                },
                {
                  pergunta: 'O projeto já está funcionando?',
                  resposta:
                    'Ainda não. O Raízes está em implantação: a tecnologia foi construída para rodar em qualquer comunidade, mas a coleta, a divisão da receita e os bônus ainda não começaram. Os números do site são metas da primeira fase.',
                },
                {
                  pergunta: 'De onde vem o dinheiro?',
                  resposta:
                    'Da venda do Relatório de Circularidade para turistas, pousadas, operadores e empresas que querem investir no território com um rastro auditável do impacto.',
                },
              ]}
            />
          </div>
        </Bloco>

        <Bloco titulo="Interruptor e celular">
          <div className="flex flex-wrap items-start gap-10">
            <Celular rotulo="Tela do app Raízes Família com os compromissos da criança">
              <p className="m-0 text-lead font-medium tracking-tight">Olá, família</p>
              <div className="flex flex-col gap-1 rounded-lg bg-white px-3.5 py-3">
                <Interruptor
                  rotulo="Vacinação"
                  descricao="caderneta em dia"
                  checked={vacina}
                  onChange={e => setVacina(e.target.checked)}
                />
                <Interruptor rotulo="Matrícula" descricao="confirmada na escola" defaultChecked />
                <Interruptor rotulo="Frequência" descricao="presença no mês" />
              </div>
            </Celular>
            <div className="w-full max-w-bio">
              <Interruptor rotulo="Fora do celular" descricao="segue o tema da página" defaultChecked />
            </div>
          </div>
        </Bloco>

      <Bloco titulo="Carrossel" largo>
        <Carrossel rotulo="Como funciona, etapa por etapa" rotuloAnterior="Etapa anterior" rotuloProximo="Próxima etapa">
          <CartaoCarrossel
            titulo="Resíduo"
            texto="Moradores e turistas separam material reciclável e participam de ações de coleta."
            imagem={{ src: foto('marcos/marco-youth.jpg'), alt: '' }}
          />
          <CartaoCarrossel
            titulo="Coleta"
            texto="Catadores e pontos de coleta parceiros recolhem e pesam o material no território."
            imagem={{ src: foto('marcos/marco-imagen.jpg'), alt: '' }}
          />
          <CartaoCarrossel
            titulo="Validação"
            texto="O registro em campo confirma origem e volume: pilha recontada, sequência, foto (pHash) e peso."
            imagem={{ src: foto('marcos/marco-nasa.jpg'), alt: '' }}
          />
          <CartaoCarrossel
            rotulo="UNICEF Brasil"
            titulo="Inovação liderada por meninas brasileiras conquista reconhecimento internacional em programa do UNICEF"
            imagem={{ src: foto('midia/midia-unicef.jpg'), alt: '' }}
            href="https://www.unicef.org/brazil"
          />
        </Carrossel>
      </Bloco>

      <Bloco titulo="Cartões empilhados" largo>
        <CartoesEmpilhados variante="equipe">
          <CartaoEmpilhado
            titulo="Milena Lopes Calasans"
            topo="Founder & CEO"
            imagem={{ src: foto('equipe/milena.jpg'), alt: 'Milena Lopes Calasans' }}
          />
          <CartaoEmpilhado
            escuro
            titulo="Maria Clara Bastos"
            topo="Founder & CTO"
            imagem={{ src: foto('equipe/maria.jpg'), alt: 'Maria Clara Bastos' }}
          />
          <CartaoEmpilhado
            titulo="Amanda Carolina Folly"
            topo="Co-founder"
            imagem={{ src: foto('equipe/amanda.jpg'), alt: 'Amanda Carolina Folly' }}
          />
          <CartaoEmpilhado
            escuro
            titulo="Thalyta Silva dos Santos"
            topo="Co-founder"
            imagem={{ src: foto('equipe/thalyta.jpg'), alt: 'Thalyta Silva dos Santos' }}
          />
        </CartoesEmpilhados>
      </Bloco>
    </div>
  );
}
