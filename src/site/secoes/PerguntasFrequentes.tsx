import { Perguntas, TituloSecao, type Pergunta } from '../../components/ui';
import { ENDERECOS } from '../../navegacao/rotas';
import { Largura } from './comum';

/* Perguntas frequentes. As respostas só repetem o que o site já afirma, e a
   segunda diz com clareza que o projeto ainda não começou a operar. */

const PERGUNTAS: Pergunta[] = [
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
  {
    pergunta: 'O Raízes funciona em qualquer lugar?',
    resposta:
      'Sim. O ciclo é o mesmo em qualquer comunidade: coleta, validação, venda do relatório e divisão por contrato. O que muda de um lugar para outro são os parceiros de coleta e a equipe de território.',
  },
  {
    pergunta: 'Quem não tem filhos em casa também recebe?',
    resposta:
      'Sim. A renda da coleta é incondicional e vale para todos os coletores, com ou sem crianças em casa. O bônus do Fundo Infância é um valor a mais, para quem tem crianças com saúde e escola em dia.',
  },
  {
    pergunta: 'Como posso participar?',
    resposta: (
      <p className="m-0">
        Investidores, empresas, pousadas e organizações que queiram levar o modelo para outra comunidade podem falar
        com a equipe pela{' '}
        <a href={ENDERECOS.contato} className="text-inherit">
          página de contato
        </a>
        .
      </p>
    ),
  },
];

export function PerguntasFrequentes() {
  return (
    <section id="faq" className="pt-secao">
      <Largura className="flex flex-col items-center gap-bloco">
        <TituloSecao
          lado
          centro
          peso="medio"
          titulo="Perguntas frequentes"
          subtitulo={
            <>
              Não achou sua dúvida?{' '}
              <a href={ENDERECOS.contato} className="text-inherit traco-hover">
                Fale com a equipe
              </a>
              .
            </>
          }
          className="revelar"
        />
        <Perguntas itens={PERGUNTAS} className="border-0 border-t border-solid border-line" />
      </Largura>
    </section>
  );
}
