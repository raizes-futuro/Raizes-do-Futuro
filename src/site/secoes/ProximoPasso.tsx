import { Botao, juntar, TituloSecao } from '../../components/ui';
import { ENDERECOS } from '../../navegacao/rotas';
import { Largura } from './comum';

/* O próximo passo: três jeitos de entrar no projeto, cada um levando ao
   formulário de contato já no assunto certo. O primeiro (investimento) é o
   cartão de destaque. No de empresas e turismo entra o link do mapa do
   território, que o protótipo não tinha onde mostrar. */

const CAMINHOS = [
  {
    titulo: 'Investimento',
    texto:
      'Capital para iniciar a coleta e a validação no território e trazer as primeiras famílias para dentro do ciclo.',
    botao: 'Quero investir',
    href: `${ENDERECOS.contato}?tipo=investimento`,
    destaque: true,
  },
  {
    titulo: 'Empresas e turismo',
    texto:
      'Pousadas, operadores e empresas que compram o Relatório de Circularidade e investem nas ações comunitárias com rastro auditável.',
    botao: 'Comprar o relatório',
    href: `${ENDERECOS.contato}?tipo=relatorio`,
    mapa: true,
  },
  {
    titulo: 'Parceiros de território',
    texto: 'Organizações com presença em outras comunidades, para repetir o modelo onde ele faz sentido.',
    botao: 'Levar para minha comunidade',
    href: `${ENDERECOS.contato}?tipo=territorio`,
  },
];

export function ProximoPasso() {
  return (
    <section id="proximo" className="pt-secao">
      <Largura>
        <TituloSecao
          lado
          peso="medio"
          titulo="O ciclo está desenhado. Agora é começar."
          subtitulo="O que falta é financiamento e quem compre o Relatório de Circularidade."
          className="mb-8 mt-4.5 revelar"
        />
        <div className="grid grid-cols-1 gap-4.5 desktop:grid-cols-3">
          {CAMINHOS.map(caminho => (
            <article
              key={caminho.titulo}
              className={juntar(
                'flex min-h-proximo flex-col gap-3 rounded-carrossel p-6.5 revelar',
                caminho.destaque ? 'bg-mata text-white' : 'bg-soft text-ink',
              )}
            >
              <h3 className="m-0 text-titulo-cartao">{caminho.titulo}</h3>
              <p className={juntar('m-0', caminho.destaque ? 'text-sobre-mata' : 'text-mut')}>{caminho.texto}</p>
              {caminho.mapa && (
                <a href={ENDERECOS.mapa} className="self-start text-pequeno font-semibold text-ink traco-hover">
                  Ver o território no mapa
                </a>
              )}
              <Botao
                variante={caminho.destaque ? 'claro' : 'escuro'}
                href={caminho.href}
                // Abaixo de 401px, "Levar para minha comunidade" não cabe numa linha
                // (no protótipo ele sai do cartão): ali o texto pode quebrar.
                className="mt-auto self-start max-xs:whitespace-normal"
              >
                {caminho.botao}
              </Botao>
            </article>
          ))}
        </div>
      </Largura>
    </section>
  );
}
