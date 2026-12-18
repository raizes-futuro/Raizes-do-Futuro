import { juntar, TituloSecao } from '../../components/ui';
import { Largura } from './comum';

/* O problema: três pontas soltas (reciclável, renda, infância) numa lista de
   três colunas separadas por filetes, e a frase que junta as três. */

const PROBLEMAS = [
  {
    titulo: 'O reciclável se perde',
    texto: 'Sem coleta organizada, o material vai parar em terrenos, rios e praias, e o valor que ele tem se perde junto.',
  },
  {
    titulo: 'Quem coleta não tem renda garantida',
    texto:
      'Catadoras e catadores fazem um trabalho essencial, mas recebem pouco, sem regularidade e sem prova do que entregaram.',
  },
  {
    titulo: 'A infância fica de fora',
    texto: 'Quando a renda falha, quem sente primeiro são as crianças: vacina atrasada, matrícula perdida, falta na escola.',
  },
];

export function Problema() {
  return (
    <section id="problema" className="pt-secao">
      <Largura>
        <TituloSecao
          lado
          peso="medio"
          titulo="Três problemas que andam juntos"
          subtitulo="Em muitas comunidades, lixo, renda e infância são tratados separadamente. Na vida das famílias, eles estão ligados."
          className="mb-8 mt-4.5 revelar"
        />
        <ul className="m-0 mt-bloco grid list-none grid-cols-1 border-0 border-t border-solid border-line p-0 menu:grid-cols-3">
          {PROBLEMAS.map((item, i) => (
            <li
              key={item.titulo}
              className={juntar(
                'flex flex-col gap-2.5 px-0 py-5.5 revelar menu:pb-7.5 menu:pr-7 menu:pt-7',
                i > 0 && 'border-0 border-t border-solid border-line menu:border-l menu:border-t-0 menu:pl-7',
              )}
            >
              <h3 className="m-0 text-balance text-titulo-problema">{item.titulo}</h3>
              <p className="m-0 text-mut">{item.texto}</p>
            </li>
          ))}
        </ul>
        <p className="mb-0 mt-bloco max-w-frase text-frase revelar">
          O Raízes junta as três pontas num só ciclo:{' '}
          <b className="font-medium text-verde-texto dark:text-broto-claro">
            cada quilo validado vira renda para a família e proteção para as crianças.
          </b>
        </p>
      </Largura>
    </section>
  );
}
