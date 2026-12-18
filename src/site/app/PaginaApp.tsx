import { useEffect, type ReactNode } from 'react';
import { Botao, Perguntas, juntar, type Pergunta } from '../../components/ui';
import { URL_APP } from '../../config.js';
import { ouvirIdioma, traduzir } from '../../lib/idioma.js';
import { ENDERECOS } from '../../navegacao/rotas';
import { PaginaDoSite } from '../PaginaDoSite';
import { Icone, Largura, type NomeIcone } from '../secoes/comum';
import { CelularIA } from './CelularIA';
import { Demonstracao } from './Demonstracao';

/* ---------------------------------------------------------------------------
   Página do app (/app), no layout do protótipo: apresenta o Raízes Família às
   famílias, à equipe e a parceiros e leva ao app. O app em si é outro projeto
   (URL_APP): todo link que abre o app sai dele, em nova aba.

   Ordem: capa com o celular da IA, recursos, demonstração em seis passos,
   privacidade, modo agente, dúvidas e o convite para começar.
--------------------------------------------------------------------------- */

const RECURSOS: Array<[NomeIcone, string, string]> = [
  [
    'dinheiro',
    'O dinheiro de cada entrega',
    'Peso, material, local, a foto de prova e quem validou. O que é trabalho aparece separado do bônus.',
  ],
  [
    'pessoa',
    'O bônus dos filhos',
    'Vacina, matrícula e frequência em dia. Quando algo atrasa, o valor fica guardado, sem se perder.',
  ],
  ['conversa', 'Ajuda de perto', 'Fala com a agente do Raízes, pede saque assistido e tira dúvidas sem sair de casa.'],
  [
    'camera',
    'Registrar entrega com foto',
    'Tira a foto mesmo sem sinal. O app guarda e envia sozinho quando a internet voltar.',
  ],
  [
    'bandeira',
    'Pedir revisão',
    'Não concorda com uma entrega? Toca em “Não concordo” e uma pessoa da equipe olha de novo.',
  ],
  [
    'documento',
    'Extrato para comprovar renda',
    'O extrato do mês sai em PDF ou em áudio, com agenda de mutirões e ouvidoria independente.',
  ],
];

const NO_CELULAR = [
  'O seu nome, o seu telefone e o nome dos seus filhos',
  'As fotos das entregas e das revisões',
  'O PIN, que só você sabe',
];
const PARA_O_PROJETO = [
  'O código da família e quantas crianças participam',
  'As entregas, com a impressão digital da foto (não a foto)',
  'Se vacina, matrícula e frequência estão em dia, sem documentos',
];

const MODO_AGENTE: Array<[NomeIcone, string, string]> = [
  ['pessoa', 'Cadastra a família', 'Lê o termo de consentimento em voz alta antes de cadastrar.'],
  ['aparelho', 'Registra entregas', 'Para quem não tem celular, a entrega é registrada no app da agente.'],
  ['dinheiro', 'Acompanha o saque', 'Confirma o saque feito com a ajuda dela, com comprovante.'],
  ['cadeado', 'Libera o acesso', 'Gera o código para a família entrar no app ou trocar o PIN.'],
];

const DUVIDAS: Pergunta[] = [
  {
    pergunta: 'O app é pago?',
    resposta: 'Não. O app é grátis e não tem anúncios. Ele abre pelo navegador e fica na tela inicial do celular.',
  },
  {
    pergunta: 'E se eu não tiver internet?',
    resposta:
      'O app abre sem internet e mostra o último saldo salvo. As entregas e os pedidos ficam guardados no celular e são enviados sozinhos quando o sinal voltar.',
  },
  {
    pergunta: 'Preciso ter conta de e-mail?',
    resposta:
      'Não. A entrada é pelo número de telefone, com um código que a agente do Raízes passa para você. Depois, você usa um PIN de 4 números.',
  },
  {
    pergunta: 'Quem pode ver os meus dados?',
    resposta:
      'No servidor, a família aparece só como um código. Nome, fotos e documentos ficam no seu celular. A equipe vê as entregas e os compromissos para validar os pagamentos, e você pode retirar a autorização quando quiser.',
  },
  {
    pergunta: 'Meu celular é antigo. Funciona?',
    resposta:
      'O app foi feito para celular simples. Se tiver dificuldade, a agente do Raízes instala com você ou atende a sua família pelo app dela.',
  },
];

/** O link que abre o app: sempre em nova aba, avisando quem usa leitor de tela. */
function AbrirApp({ variante, children }: { variante: 'escuro' | 'claro' | 'contorno'; children: ReactNode }) {
  return (
    <Botao variante={variante} href={URL_APP} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </Botao>
  );
}

/** Uma seção da página: o espaço de cima, o título e o texto de apoio. */
function Secao({
  id,
  titulo,
  subtitulo,
  children,
  className,
  centro,
}: {
  id?: string;
  centro?: boolean;
  titulo: string;
  subtitulo?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={juntar('pt-secao-app', className)}>
      <h2 className={juntar('m-0 max-w-titulo text-balance text-titulo-secao-app', centro && 'mx-auto text-center')}>
        {titulo}
      </h2>
      {subtitulo && (
        <p className={juntar('mb-0 mt-4.5 max-w-texto text-mut', centro && 'mx-auto text-center')}>{subtitulo}</p>
      )}
      {children}
    </section>
  );
}

function ListaComPonto({ itens, className }: { itens: string[]; className: string }) {
  return (
    <ul className="m-0 mt-4.5 grid list-none gap-3 p-0">
      {itens.map(item => (
        <li key={item} className={juntar('flex gap-3.5 leading-corpo', className)}>
          <i aria-hidden="true" className="mt-2.5 size-2 flex-none rounded-full bg-current opacity-50" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function PaginaApp() {
  /* O título da aba, só enquanto a página está aberta, no idioma escolhido. */
  useEffect(() => {
    const antes = document.title;
    const escrever = () => {
      document.title = `${traduzir('App Raízes Família')} · Raízes do Futuro`;
    };
    escrever();
    const parar = ouvirIdioma(escrever);
    return () => {
      parar();
      document.title = antes;
    };
  }, []);

  return (
    <PaginaDoSite>
      <Largura>
        {/* Capa */}
        <section
          aria-labelledby="app-titulo"
          className="grid grid-cols-1 items-center gap-colunas-capa-app pb-base-app pt-topo-contato desktop:grid-cols-app"
        >
          <div>
            <h1 id="app-titulo" className="m-0 text-balance text-titulo-app">
              O Raízes na palma da mão
            </h1>
            <p className="mb-0 mt-6 max-w-lead-app text-lead text-mut">
              No Raízes Família, cada família vê o dinheiro das suas entregas, acompanha o bônus dos filhos e fala com a
              agente do Raízes. É simples, tem letra grande e lê as informações em voz alta.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Botao href="#demo">Testar a demonstração</Botao>
              <AbrirApp variante="contorno">Abrir o app</AbrirApp>
            </div>
            <div className="mt-7 flex flex-wrap gap-5.5 text-pequeno text-mut">
              {(
                [
                  ['aparelho', 'Android e iPhone'],
                  ['sinal', 'Funciona sem internet'],
                  ['ouvir', 'Lê em voz alta'],
                ] as Array<[NomeIcone, string]>
              ).map(([icone, texto]) => (
                <span key={texto} className="inline-flex items-center gap-2">
                  <Icone nome={icone} className="size-4.5 text-broto" />
                  {texto}
                </span>
              ))}
            </div>
            <p className="mb-0 mt-5.5 flex max-w-lista items-start gap-2.5 text-aviso-app text-mut">
              <Icone nome="aviso" traco={1.7} className="mt-px size-4.25 text-broto" />
              <span>
                Fase de teste. Nesta versão os valores são de exemplo e nenhum dinheiro de verdade é movimentado.
              </span>
            </p>
          </div>
          <div className="max-desktop:order-first">
            <CelularIA />
          </div>
        </section>

        {/* Recursos */}
        <Secao
          titulo="Tudo o que é da família, num lugar só"
          subtitulo="O app foi pensado para quem tem celular simples e internet fraca. As informações aparecem em frases curtas, com letra grande e um botão para ouvir."
        >
          <ul className="m-0 mt-bloco grid list-none grid-cols-1 border-0 border-t border-solid border-line p-0 desktop:grid-cols-3">
            {RECURSOS.map(([icone, titulo, texto], i) => (
              <li
                key={titulo}
                className={juntar(
                  'flex flex-col gap-2.5 border-0 border-b border-solid border-line py-6 revelar',
                  'desktop:pb-7.5 desktop:pr-7 desktop:pt-7',
                  i % 3 !== 2 && 'desktop:border-r',
                  i % 3 !== 0 && 'desktop:pl-7',
                )}
              >
                <Icone nome={icone} className="size-7 text-broto" />
                <h3 className="m-0 text-titulo-recurso">{titulo}</h3>
                <p className="m-0 text-apoio text-mut">{texto}</p>
              </li>
            ))}
          </ul>
        </Secao>

        {/* Demonstração */}
        <Secao
          id="demo"
          centro
          titulo="Experimente o ciclo em seis passos"
          subtitulo="Siga uma entrega da coleta até a família, do jeito que o painel do projeto mostra. Cada passo tem uma ação só e leva poucos segundos."
        >
          <Demonstracao />
        </Secao>

        {/* Privacidade */}
        <Secao
          titulo="O que é da família fica com a família"
          subtitulo="O projeto conhece cada família só por um código. Nome, fotos e documentos não saem do celular."
        >
          <div className="mt-bloco-privacidade grid grid-cols-1 gap-4 tablet:grid-cols-2">
            <div className="rounded-xl bg-mata p-caixa-privacidade text-white">
              <h3 className="m-0 flex items-center gap-2.5 text-titulo-recurso">
                <Icone nome="cadeado" className="size-6 text-broto-claro" />
                Fica no seu celular
              </h3>
              <ListaComPonto itens={NO_CELULAR} className="text-lista-mata" />
            </div>
            <div className="rounded-xl bg-soft p-caixa-privacidade">
              <h3 className="m-0 flex items-center gap-2.5 text-titulo-recurso">
                <Icone nome="dinheiro" className="size-6 text-broto" />
                Vai para o projeto
              </h3>
              <ListaComPonto itens={PARA_O_PROJETO} className="text-ink" />
            </div>
          </div>
          <p className="mb-0 mt-4 flex items-start gap-3 rounded-caixa border border-solid border-line px-4.5 py-4 text-apoio">
            <Icone nome="escudo" className="size-5.5 text-broto" />
            <span>
              <b>Cuidado com golpe.</b> Ninguém do Raízes do Futuro pede o seu PIN, senha ou código por mensagem. Na
              dúvida, fale com a agente pessoalmente.
            </span>
          </p>
        </Secao>

        {/* Modo agente */}
        <Secao
          titulo="Um modo agente, para o trabalho de campo"
          subtitulo="A agente do Raízes usa o mesmo app para atender quem não tem celular."
        >
          <ul className="m-0 mt-bloco grid list-none grid-cols-1 border-0 border-t border-solid border-line p-0 tablet:grid-cols-2">
            {MODO_AGENTE.map(([icone, titulo, texto], i) => (
              <li
                key={titulo}
                className={juntar(
                  'flex items-start gap-4 border-0 border-b border-solid border-line py-6 revelar',
                  i % 2 === 0 ? 'tablet:border-r tablet:pr-7' : 'tablet:pl-7',
                )}
              >
                <Icone nome={icone} className="size-7 flex-none text-broto" />
                <div>
                  <h3 className="m-0 text-titulo-recurso">{titulo}</h3>
                  <p className="mb-0 mt-1.5 text-apoio text-mut">{texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </Secao>

        {/* Dúvidas */}
        <Secao titulo="Dúvidas sobre o app">
          <Perguntas itens={DUVIDAS} primeiraAberta={false} cheia className="mt-7" />
        </Secao>

        {/* Convite */}
        <section className="mb-base-app mt-secao-app flex flex-wrap items-end justify-between gap-6 rounded-rodape bg-mata p-convite-app text-white">
          <div>
            <h2 className="m-0 text-balance text-titulo-secao-app leading-convite">Pronto para começar?</h2>
            <p className="mb-0 mt-3.5 max-w-convite-app text-sobre-mata">
              Abra o app no celular e entre com o código que a agente do Raízes entregou para você.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <AbrirApp variante="claro">Abrir o app</AbrirApp>
            <Botao variante="contorno-claro" href={ENDERECOS.contato}>
              Falar com a equipe
            </Botao>
          </div>
        </section>
      </Largura>
    </PaginaDoSite>
  );
}
