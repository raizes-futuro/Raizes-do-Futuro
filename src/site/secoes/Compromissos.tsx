import { Icone, Largura, type NomeIcone } from './comum';

/* Os quatro compromissos (os pilares). Em tela larga, o título fica parado à
   esquerda enquanto a lista passa à direita; no hover, cada linha ganha um
   traço verde e o título anda 6px. O Fundo Infância vem primeiro: é um pilar. */

const COMPROMISSOS: { icone: NomeIcone; titulo: string; texto: string }[] = [
  {
    icone: 'coracao',
    titulo: 'Infâncias protegidas',
    texto:
      'O Fundo Infância guarda 25% da receita e paga um bônus a cada criança com vacina, matrícula e frequência em dia.',
  },
  {
    icone: 'familia',
    titulo: 'Famílias fortes',
    texto: '60% da receita vai direto, e sem condições, para quem faz o trabalho.',
  },
  {
    icone: 'territorio',
    titulo: 'Territórios saudáveis',
    texto: 'Gestão de resíduos com a comunidade no centro das decisões.',
  },
  {
    icone: 'conexao',
    titulo: 'Confiança digital',
    texto: 'Cada etapa registrada em blockchain e auditável por qualquer pessoa.',
  },
];

export function Compromissos() {
  return (
    <section id="pilares" className="pt-secao">
      <Largura className="grid grid-cols-1 items-start gap-colunas menu:grid-cols-compromissos">
        <div className="revelar menu:sticky menu:top-30">
          <h2 className="m-0 text-balance text-titulo-secao">Quatro compromissos que não se negociam</h2>
          <p className="mb-0 mt-5 max-w-bio text-mut">
            Economia circular, renda familiar e proteção da infância no mesmo ciclo.
          </p>
        </div>
        <ul className="m-0 list-none border-0 border-t border-solid border-line p-0">
          {COMPROMISSOS.map(item => (
            <li
              key={item.titulo}
              className="group relative grid grid-cols-icone-item gap-x-5 gap-y-1 border-0 border-b border-solid border-line py-linha-item revelar after:absolute after:-bottom-px after:left-0 after:h-px after:w-0 after:bg-broto after:transition-largura after:duration-600 after:ease-saida hover:after:w-full motion-reduce:after:transition-none"
            >
              <Icone nome={item.icone} className="row-span-2 mt-1 size-7 text-broto" />
              <h3 className="m-0 text-balance text-titulo-compromisso transition-transform duration-500 ease-saida group-hover:translate-x-1.5 motion-reduce:transition-none">
                {item.titulo}
              </h3>
              <p className="mb-0 mt-2 max-w-lista text-mut">{item.texto}</p>
            </li>
          ))}
        </ul>
      </Largura>
    </section>
  );
}
