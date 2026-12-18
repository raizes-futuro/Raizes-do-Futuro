import { CartaoEmpilhado, CartoesEmpilhados, juntar, TituloSecao } from '../../components/ui';
import { Largura } from './comum';

/* Quem está por trás do Raízes: um cartão por pessoa, empilhando ao rolar,
   alternando claro e mata. O botão leva à busca da pessoa no LinkedIn (o
   protótipo usa a busca, não o perfil). */

const PESSOAS = [
  { nome: 'Milena Lopes Calasans', papel: 'Founder & CEO', foto: 'milena.jpg', posicao: '50% 28%' },
  { nome: 'Maria Clara Bastos', papel: 'Founder & CTO', foto: 'maria.jpg', posicao: '50% 40%' },
  { nome: 'Amanda Carolina Folly', papel: 'Co-founder', foto: 'amanda.jpg', posicao: '50% 35%' },
  { nome: 'Thalyta Silva dos Santos', papel: 'Co-founder', foto: 'thalyta.jpg', posicao: '50% 38%' },
];

const buscaNoLinkedin = (nome: string) =>
  `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(nome)}`;

/** O "in" do LinkedIn: quadrado cheio com as letras vazadas na cor do cartão. */
function MarcaLinkedin({ escuro }: { escuro: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      focusable="false"
      className={juntar('block flex-none', escuro ? 'text-white' : 'text-linkedin')}
    >
      <rect x="2" y="2" width="20" height="20" rx="4" fill="currentColor" />
      <path
        d="M7 10v7M7 7.2v.1M11 17v-4.2c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V17M11 10v7"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
        className={escuro ? 'stroke-mata' : 'stroke-soft'}
      />
    </svg>
  );
}

export function Equipe() {
  return (
    <section id="equipe" className="pt-secao">
      <Largura>
        <TituloSecao lado peso="medio" titulo="Quem está por trás do Raízes" className="mb-8 mt-4.5 revelar" />
      </Largura>
      <CartoesEmpilhados variante="equipe">
        {PESSOAS.map((pessoa, i) => {
          const escuro = i % 2 === 1;
          return (
            <CartaoEmpilhado
              key={pessoa.nome}
              titulo={<span translate="no">{pessoa.nome}</span>}
              escuro={escuro}
              imagem={{ src: `/brand/fotos/equipe/${pessoa.foto}`, alt: `Foto de ${pessoa.nome}`, posicao: pessoa.posicao }}
              acao={
                <a
                  href={buscaNoLinkedin(pessoa.nome)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`LinkedIn de ${pessoa.nome}`}
                  className={juntar(
                    'inline-flex min-h-toque items-center gap-2.5 self-start rounded-full border border-solid pl-3 pr-4',
                    'text-pequeno font-semibold no-underline fundo-realce',
                    'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-broto',
                    escuro ? 'border-white/25 text-white' : 'border-line text-ink',
                  )}
                >
                  <MarcaLinkedin escuro={escuro} />
                  <span translate="no">LinkedIn</span>
                </a>
              }
            >
              {/* Nome, cargo e "LinkedIn" ficam iguais em qualquer idioma. */}
              <p className="m-0" translate="no">
                {pessoa.papel}
              </p>
            </CartaoEmpilhado>
          );
        })}
      </CartoesEmpilhados>
    </section>
  );
}
