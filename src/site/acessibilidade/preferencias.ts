/* ---------------------------------------------------------------------------
   As escolhas de acessibilidade do site: tamanho da letra, alto contraste,
   pausar animações, espaçamento, links sublinhados, letra mais fácil de ler,
   guia de leitura e cursor grande.

   Ficam no navegador (`rf-acessibilidade-v1`), como o tema e o idioma: são da
   pessoa que está com a tela na mão e não vão para lugar nenhum.

   Cada escolha vira um atributo no <html> (`data-a11y-letra="130"`,
   `data-a11y-contraste`…), e as regras de `components/ui/estilos.css` fazem o
   resto. As regras só valem dentro das páginas do site novo (a raiz delas leva
   `data-identidade-nova`): o painel e o app da família não mudam.

   Aplica a escolha salva no momento em que o módulo carrega, antes de o React
   desenhar a página, para quem pediu letra grande não ver a letra pequena
   piscar a cada visita (o mesmo cuidado de `lib/tema.js`).
--------------------------------------------------------------------------- */

export const TAMANHOS_LETRA = [100, 115, 130, 150] as const;
export type TamanhoLetra = (typeof TAMANHOS_LETRA)[number];

export type Preferencias = {
  letra: TamanhoLetra;
  contraste: boolean;
  movimento: boolean;
  espacamento: boolean;
  links: boolean;
  legivel: boolean;
  guia: boolean;
  cursor: boolean;
};

export type Interruptor = Exclude<keyof Preferencias, 'letra'>;

export const PADRAO: Preferencias = {
  letra: 100,
  contraste: false,
  movimento: false,
  espacamento: false,
  links: false,
  legivel: false,
  guia: false,
  cursor: false,
};

/** Os interruptores que viram atributo no <html>. O guia de leitura é um componente, não uma regra de CSS. */
const ATRIBUTOS: Partial<Record<Interruptor, string>> = {
  contraste: 'data-a11y-contraste',
  movimento: 'data-a11y-movimento',
  espacamento: 'data-a11y-espacamento',
  links: 'data-a11y-links',
  legivel: 'data-a11y-legivel',
  cursor: 'data-a11y-cursor',
};

const CHAVE = 'rf-acessibilidade-v1';

function ler(): Preferencias {
  try {
    const salvo = JSON.parse(globalThis.localStorage?.getItem(CHAVE) ?? 'null') as Partial<Preferencias> | null;
    if (!salvo || typeof salvo !== 'object') return PADRAO;
    const letra = TAMANHOS_LETRA.includes(salvo.letra as TamanhoLetra) ? (salvo.letra as TamanhoLetra) : 100;
    const lido: Preferencias = { ...PADRAO, letra };
    for (const chave of Object.keys(PADRAO) as Array<keyof Preferencias>) {
      if (chave !== 'letra') lido[chave] = salvo[chave] === true;
    }
    return lido;
  } catch {
    return PADRAO;
  }
}

function aplicar(p: Preferencias) {
  if (typeof document === 'undefined') return;
  const raiz = document.documentElement;
  if (p.letra === 100) raiz.removeAttribute('data-a11y-letra');
  else raiz.setAttribute('data-a11y-letra', String(p.letra));
  for (const [chave, atributo] of Object.entries(ATRIBUTOS) as Array<[Interruptor, string]>) {
    if (p[chave]) raiz.setAttribute(atributo, '');
    else raiz.removeAttribute(atributo);
  }
}

let atual: Preferencias = ler();
aplicar(atual);

const ouvintes = new Set<() => void>();

export function ouvirPreferencias(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function preferenciasAtuais(): Preferencias {
  return atual;
}

export function mudarPreferencias(mudanca: Partial<Preferencias>) {
  atual = { ...atual, ...mudanca };
  aplicar(atual);
  try {
    const padrao = (Object.keys(PADRAO) as Array<keyof Preferencias>).every(k => atual[k] === PADRAO[k]);
    if (padrao) globalThis.localStorage?.removeItem(CHAVE);
    else globalThis.localStorage?.setItem(CHAVE, JSON.stringify(atual));
  } catch {
    /* aba anônima ou dados bloqueados: vale só nesta visita */
  }
  ouvintes.forEach(o => o());
}

export function voltarAoPadrao() {
  mudarPreferencias(PADRAO);
}
