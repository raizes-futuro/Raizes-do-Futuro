import { Botao, CartaoCarrossel, CartaoEmpilhado, Carrossel, CartoesEmpilhados } from '../components/ui';
import { ENDERECOS } from '../navegacao/rotas';
import { PaginaDoSite } from './PaginaDoSite';
import { Largura } from './secoes/comum';

/* ---------------------------------------------------------------------------
   Marcos (/marcos), conforme o protótipo: a abertura, os cinco marcos em
   cartões que se empilham ao rolar, as matérias na mídia num carrossel e o
   convite final.

   Tudo aqui aconteceu de verdade e tem fonte (as matérias abrem o original).
   Marco novo entra no fim de MARCOS; matéria nova, no fim de MATERIAS, com o
   print em public/brand/fotos/midia/.
--------------------------------------------------------------------------- */

const foto = (caminho: string) => `/brand/fotos/${caminho}`;

type Marco = {
  titulo: string;
  /** Nome próprio no título: o tradutor da página não mexe (`translate="no"`). */
  nomeProprio?: boolean;
  texto: string;
  imagem: { src: string; alt: string; posicao?: string; ajuste?: 'conter'; fundo?: string };
  /** Link para a fonte (notícia, vídeo). Abre em nova aba. */
  link?: { href: string; rotulo: string };
};

const MARCOS: Marco[] = [
  {
    titulo: 'Youth Challenge Blockchain',
    nomeProprio: true,
    texto:
      'Ficamos em 1º lugar no desafio do UNICEF Brasil que busca soluções de tecnologia para a proteção de crianças e adolescentes.',
    imagem: {
      src: foto('marcos/marco-youth.jpg'),
      alt: 'Equipe do Raízes do Futuro no palco do Youth Challenge Blockchain, com flores',
      posicao: '50% 62%',
    },
  },
  {
    titulo: 'Hackathon Global UNICEF',
    texto: 'Conquistamos o imaGen Ventures Global Challenge, competindo com projetos de vários países.',
    imagem: {
      src: foto('marcos/marco-imagen.jpg'),
      alt: 'Mosaico dos vencedores globais do imaGen Ventures 2026, do UNICEF e Generation Unlimited',
      posicao: '78% 50%',
    },
    link: { href: 'https://www.generationunlimited.org/stories/imagen-ventures-global-winners-2026', rotulo: 'Ver mais' },
  },
  {
    titulo: 'Brazil Conference',
    nomeProprio: true,
    texto: 'Entre vários projetos, fomos selecionados para participar do AI4GOOD da Brazil Conference.',
    imagem: {
      src: foto('marcos/marco-brazilconf.jpg'),
      alt: 'Logo da Brazil Conference',
      ajuste: 'conter',
      fundo: 'bg-brazil-conference',
    },
  },
  {
    titulo: 'NASA Space Apps Challenge',
    nomeProprio: true,
    texto: 'Fomos indicados à etapa global da competição.',
    imagem: {
      src: foto('marcos/marco-nasa.jpg'),
      alt: 'Página da equipe Raízes do Futuro no NASA Space Apps Challenge 2026',
      posicao: '30% 0%',
    },
  },
  {
    titulo: 'CNN Brasil Money',
    nomeProprio: true,
    texto:
      'A CNN Brasil procurou a equipe e apresentamos o projeto. O Raízes também saiu em matérias sobre tecnologia e impacto social.',
    imagem: {
      src: foto('marcos/marco-cnn.jpg'),
      alt: 'Milena Calasans em entrevista ao vivo na CNN Brasil Money',
      posicao: '0% 85%',
    },
    // A entrevista começa em 50:28 da transmissão (t = 50 × 60 + 28 segundos).
    link: { href: 'https://www.youtube.com/live/egksPanPd2o?t=3028', rotulo: 'Assistir' },
  },
];

type Materia = {
  veiculo: string;
  titulo: string;
  href: string;
  print: string;
  alt: string;
  chamada: string;
};

const MATERIAS: Materia[] = [
  {
    veiculo: 'UNICEF Brasil',
    titulo:
      'Inovação liderada por meninas brasileiras conquista reconhecimento internacional em programa do UNICEF',
    href: 'https://www.unicef.org/brazil/comunicados-de-imprensa/inovacao-liderada-por-meninas-brasileiras-conquista-reconhecimento-internacional-em-programa-do-unicef',
    print: 'midia-unicef.jpg',
    alt: 'Print do comunicado do UNICEF Brasil',
    chamada: 'Ler comunicado',
  },
  {
    veiculo: 'Observatório Nacional de Blockchain',
    titulo: 'Fundo comunitário de apoio à infância com blockchain',
    href: 'https://observatorioblockchain.org.br/fundo-comunitario-de-apoio-a-infancia-com-blockchain/',
    print: 'midia-observatorio.jpg',
    alt: 'Print da matéria do Observatório Nacional de Blockchain',
    chamada: 'Ler matéria',
  },
  {
    veiculo: 'Livecoins',
    titulo: 'Projeto que transforma reciclagem em renda vence Youth Challenge Blockchain promovido pela UNICEF',
    href: 'https://livecoins.com.br/projeto-que-transforma-reciclagem-em-renda-vence-youth-challenge-blockchain-promovido-pela-unicef/',
    print: 'midia-livecoins.jpg',
    alt: 'Print da matéria do Livecoins',
    chamada: 'Ler matéria',
  },
  {
    veiculo: 'BeInCrypto',
    titulo: 'Youth Challenge Blockchain UNICEF premia economia circular na Bahia e confirma 2ª edição',
    href: 'https://br.beincrypto.com/youth-challenge-blockchain-unicef-premia-economia-circular-na-bahia-e-confirma-2a-edicao/',
    print: 'midia-beincrypto.jpg',
    alt: 'Print da matéria do BeInCrypto',
    chamada: 'Ler matéria',
  },
  {
    veiculo: 'Youth Challenge Blockchain',
    titulo: 'Ranking final: Raízes do Futuro em 1º lugar',
    href: 'https://youthchallengeblockchain.com/',
    print: 'midia-ycb.jpg',
    alt: 'Print do ranking final do Youth Challenge Blockchain',
    chamada: 'Ver ranking',
  },
  {
    veiculo: 'Instagram',
    titulo: 'Blockchain Rio faz menção ao projeto nas redes',
    href: 'https://www.instagram.com/p/DgvfEoJiWYe/',
    print: 'midia-instagram.jpg',
    alt: 'Print da publicação do blockchainrio no Instagram',
    chamada: 'Ver publicação',
  },
];

function Abertura() {
  return (
    <header className="flex min-h-abertura flex-col items-center justify-center gap-5 px-4 pb-10 pt-abertura text-center">
      <h1 className="m-0 text-balance text-titulo-marcos">
        O que o Raízes
        <br />
        já conquistou
      </h1>
      <p className="m-0 max-w-texto-abertura text-mut">
        {/* Duas frases no dicionário, uma por linha. No celular a quebra some e o
            texto corre sozinho (o espaço depois da vírgula segura as palavras separadas). */}
        Antes da primeira coleta, o projeto já passou por bancas da UNICEF,{' '}
        <br className="max-sm:hidden" />
        desafios globais e imprensa.
      </p>
      <span className="flex flex-col items-center gap-2.5 text-pequeno text-mut">
        Role
        <i aria-hidden="true" className="relative block h-10 w-px overflow-hidden fundo-fio">
          <span className="absolute inset-0 animate-gota bg-ink motion-reduce:animate-none" />
        </i>
      </span>
    </header>
  );
}

function NaMidia() {
  return (
    <section id="midia" aria-labelledby="titulo-midia" className="pb-midia-base pt-midia-topo">
      <Largura>
        <h2 id="titulo-midia" className="m-0 text-balance text-titulo-midia">
          Raízes na mídia
        </h2>
      </Largura>
      <Carrossel rotulo="Raízes na mídia" rotuloAnterior="Matéria anterior" rotuloProximo="Próxima matéria">
        {MATERIAS.map(m => (
          <CartaoCarrossel
            key={m.href}
            href={m.href}
            rotulo={<span translate="no">{m.veiculo}</span>}
            titulo={m.titulo}
            imagem={{ src: foto(`midia/${m.print}`), alt: m.alt }}
            chamada={m.chamada}
          />
        ))}
      </Carrossel>
    </section>
  );
}

export default function PaginaMarcos() {
  return (
    <PaginaDoSite>
      <Abertura />

      <section aria-label="Marcos do projeto">
        <CartoesEmpilhados variante="marcos">
          {MARCOS.map((marco, i) => (
            <CartaoEmpilhado
              key={marco.titulo}
              variante="marco"
              escuro={i % 2 === 1}
              titulo={marco.nomeProprio ? <span translate="no">{marco.titulo}</span> : marco.titulo}
              imagem={marco.imagem}
              acao={
                marco.link && (
                  <Botao
                    href={marco.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    variante={i % 2 === 1 ? 'contorno-claro' : 'contorno'}
                    className="mt-6"
                  >
                    {marco.link.rotulo}
                    <span className="sr-only">(abre em nova aba)</span>
                  </Botao>
                )
              }
            >
              {marco.texto}
            </CartaoEmpilhado>
          ))}
        </CartoesEmpilhados>
      </section>

      <NaMidia />

      <section className="flex flex-col items-center gap-7 px-4 pb-10 text-center">
        <h2 className="m-0 text-balance text-titulo-fecho">O próximo marco é a primeira coleta</h2>
        <Botao href={ENDERECOS.contato}>Fazer parte</Botao>
      </section>
    </PaginaDoSite>
  );
}
