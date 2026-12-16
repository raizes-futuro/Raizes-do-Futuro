import { Carrossel, CartaoCarrossel, TituloSecao } from '../../components/ui';
import { Largura } from './comum';

/* Como funciona: as sete etapas do ciclo num carrossel. Os desenhos vêm do
   protótipo e moram em public/brand/ilustracoes. São decorativos (o título e
   o texto do cartão já dizem tudo), por isso o alt vazio.

   Três etapas ainda não têm ilustração: no lugar, um fundo listrado com o
   ícone (a "marcação" do protótipo). Ela tem 300px de altura e o cartão
   mostra só os 240px de cima, então o ícone fica um pouco abaixo do meio,
   como lá. */

const ETAPAS = [
  {
    titulo: 'Resíduo',
    texto: 'Moradores e turistas separam material reciclável e participam de ações de coleta.',
    desenho: 'ciclo-1-residuo.svg',
    marcacao: true,
  },
  {
    titulo: 'Coleta',
    texto: 'Catadores e pontos de coleta parceiros recolhem e pesam o material no território.',
    desenho: 'ciclo-2-coleta.svg',
  },
  {
    titulo: 'Validação',
    texto: 'O registro em campo confirma origem e volume: pilha recontada, sequência, foto (pHash) e peso.',
    desenho: 'ciclo-3-validacao.svg',
    marcacao: true,
  },
  {
    titulo: 'Circularidade',
    texto: 'O material vira produto local, feito por recicladores e famílias adultas parceiras, com QR de rastreio.',
    desenho: 'ciclo-4-circularidade.svg',
  },
  {
    titulo: 'Receita',
    texto: 'O Relatório de Circularidade é vendido a turistas e empresas que investem no território.',
    desenho: 'ciclo-5-receita.svg',
  },
  {
    titulo: 'Cofre',
    texto: 'O valor entra num cofre multisig e é dividido automaticamente por código.',
    desenho: 'ciclo-6-cofre.svg',
    marcacao: true,
  },
  {
    titulo: 'Saúde e educação',
    texto: 'Renda e bônus chegam às famílias e às crianças.',
    desenho: 'ciclo-7-saude-educacao.svg',
  },
];

export function Ciclo() {
  return (
    <section id="ciclo" className="pt-secao">
      <Largura>
        <TituloSecao
          lado
          peso="medio"
          titulo="Sete etapas, da separação à criança"
          subtitulo="Coleta validada vira evidência, evidência vira receita, receita vira renda e proteção da infância, dividida por código."
          className="mb-8 mt-4.5 revelar"
        />
      </Largura>
      <Carrossel inicio="margem" rotulo="Etapas do ciclo" rotuloAnterior="Etapa anterior" rotuloProximo="Próxima etapa">
        {ETAPAS.map(etapa => {
          const src = `/brand/ilustracoes/${etapa.desenho}`;
          return (
            <CartaoCarrossel
              key={etapa.titulo}
              titulo={etapa.titulo}
              texto={etapa.texto}
              imagem={
                etapa.marcacao ? (
                  <img src={src} alt="" loading="lazy" decoding="async" className="block h-75 w-full object-cover" />
                ) : (
                  { src, alt: '' }
                )
              }
            />
          );
        })}
      </Carrossel>
    </section>
  );
}
