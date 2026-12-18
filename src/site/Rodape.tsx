import { Botao, Logo } from '../components/ui';
import { EMAIL_CONTATO } from '../config.js';
import { ENDERECOS } from '../navegacao/rotas';

/* ---------------------------------------------------------------------------
   O rodapé do site: bloco escuro arredondado, igual nos dois temas.

   Símbolo, frase, botão de contato, três colunas de links (a de contato com os
   ícones de e-mail, LinkedIn e Instagram) e a linha legal
   ("Em implantação", sem "open source", por decisão da equipe).

   O mapa (/mapa) entra aqui: o protótipo não tem lugar para ele, e o menu
   fica enxuto de propósito.
--------------------------------------------------------------------------- */

const EMAIL = EMAIL_CONTATO;

type Link = { href: string; rotulo: string };

const colunas = (inicio: string): { titulo: string; links: Link[] }[] => [
  {
    titulo: 'Projeto',
    links: [
      { href: `${inicio}#ciclo`, rotulo: 'Como funciona' },
      { href: `${inicio}#pilares`, rotulo: 'Pilares' },
      { href: `${inicio}#cofre`, rotulo: 'Cofre' },
      { href: `${inicio}#pilares`, rotulo: 'Fundo Infância' },
      { href: ENDERECOS.app, rotulo: 'App da família' },
      { href: ENDERECOS.marcos, rotulo: 'Marcos' },
      { href: ENDERECOS.mapa, rotulo: 'Mapa' },
    ],
  },
  {
    titulo: 'Participe',
    links: [
      { href: `${ENDERECOS.contato}?tipo=investimento`, rotulo: 'Investir' },
      { href: `${ENDERECOS.contato}?tipo=relatorio`, rotulo: 'Comprar o relatório' },
      { href: `${ENDERECOS.contato}?tipo=territorio`, rotulo: 'Levar para minha comunidade' },
      { href: `${inicio}#faq`, rotulo: 'Perguntas frequentes' },
    ],
  },
];

const classeLink = 'block text-inherit no-underline hover:text-white';

/* Ícones de traço fino, no desenho do Lucide (licença ISC), como pede a skill. */
const ICONES = {
  email: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  instagram: (
    <>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
};

const classeIcone =
  'grid size-11 place-items-center rounded-full border border-solid border-white/20 text-white transition-colors duration-rapido';

function Icone({ nome }: { nome: keyof typeof ICONES }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONES[nome]}
    </svg>
  );
}

type Props = {
  /** Endereço da página inicial. As âncoras (#ciclo, #faq) apontam para ela. */
  inicio?: string;
};

export function Rodape({ inicio = ENDERECOS.site }: Props) {
  return (
    <footer id="rodape" className="mx-3.5 mb-3.5 mt-secao flex flex-col gap-14 rounded-rodape bg-rodape p-rodape text-white">
      {/* Lado a lado a partir de 1280px, em qualquer idioma: a troca depende da
          largura da tela, não do tamanho do texto. Antes disso, um embaixo do outro. */}
      <div className="flex flex-col gap-10 xl:flex-row xl:items-start xl:justify-between">
        <div className="xl:min-w-0 xl:flex-1">
          <Logo forma="simbolo" fundo="escuro" largura={52} alt="" />
          <h2 className="mb-6 mt-4.5 max-w-texto text-balance text-titulo-rodape">
            Vamos construir juntos um futuro mais justo para as crianças de cada comunidade.
          </h2>
          <Botao variante="claro" href={ENDERECOS.contato}>
            Entrar em contato
          </Botao>
        </div>

        <nav aria-label="Rodapé" className="flex flex-wrap gap-15 text-apoio leading-rodape text-sobre-mata xl:flex-none xl:flex-nowrap xl:gap-12">
          {colunas(inicio).map((coluna) => (
            <div key={coluna.titulo}>
              <b className="block text-white">{coluna.titulo}</b>
              {coluna.links.map((link) => (
                <a key={link.rotulo} href={link.href} className={classeLink}>
                  {link.rotulo}
                </a>
              ))}
            </div>
          ))}
          <div>
            <b className="block text-white">Contato</b>
            <a href={ENDERECOS.contato} className={classeLink}>
              Formulário de contato
            </a>
            <div className="mt-3 flex gap-2.5">
              <a
                href={`mailto:${EMAIL}`}
                aria-label="Enviar e-mail"
                title={EMAIL}
                className={`${classeIcone} hover:bg-white/10 focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-broto`}
              >
                <Icone nome="email" />
              </a>
              {/* LinkedIn e Instagram ainda sem endereço: ícone só, sem link. */}
              <span role="img" aria-label="LinkedIn" title="LinkedIn" className={classeIcone}>
                <Icone nome="linkedin" />
              </span>
              <span role="img" aria-label="Instagram" title="Instagram" className={classeIcone}>
                <Icone nome="instagram" />
              </span>
            </div>
          </div>
        </nav>
      </div>

      <div className="flex flex-wrap justify-between gap-4 border-0 border-t border-solid border-white/10 pt-5.5 text-legal text-texto-legal">
        <span>© 2026 Raízes do Futuro. Todos os direitos reservados.</span>
        <span>Em implantação</span>
      </div>
    </footer>
  );
}
