import { useSyncExternalStore } from 'react';

/* ---------------------------------------------------------------------------
   Os endereços do site, do painel e dos apps — num lugar só.

   O site usava endereços com `#` (`/#/contato`). Agora usa endereços normais
   (`/contato`), que o Google indexa e que ficam limpos quando alguém compartilha.
   Quem chega por um link antigo, inclusive pelos QR codes já impressos nas
   etiquetas (`/#/rastreio/CÓDIGO`), é levado sozinho ao endereço novo.

   Regras completas e como criar uma página nova: docs/ROTAS.md.
--------------------------------------------------------------------------- */

export type Pagina =
  | 'site'
  | 'marcos'
  | 'mapa'
  | 'contato'
  | 'app'
  | 'login'
  | 'painel'
  | 'familia'
  | 'rastreio'
  | 'investidores';

/**
 * O primeiro pedaço do endereço e a página que ele abre. `''` é a raiz.
 * Página nova entra aqui E no `vercel.json` (o teste de rotas confere os dois).
 */
export const PAGINAS: Readonly<Record<string, Pagina>> = {
  '': 'site',
  marcos: 'marcos',
  mapa: 'mapa',
  contato: 'contato',
  app: 'app',
  login: 'login',
  painel: 'painel',
  familia: 'familia',
  rastreio: 'rastreio',
  investors: 'investidores',
  investidores: 'investidores',
};

/** Os endereços prontos, para link e botão. Nunca escreva o caminho à mão no JSX. */
export const ENDERECOS = {
  site: '/',
  marcos: '/marcos',
  mapa: '/mapa',
  contato: '/contato',
  app: '/app',
  login: '/login',
  painel: '/painel',
  /** O painel com os dados de exemplo, que nunca toca na base. */
  painelTeste: '/painel/teste',
  familia: '/familia',
  rastreio: (codigo: string) => `/rastreio/${encodeURIComponent(codigo)}`,
} as const;

function primeiroSegmento(caminho: string): string {
  return caminho.split(/[?#]/)[0]?.split('/')[1] ?? '';
}

/** Qual página um endereço abre. Endereço desconhecido abre o site. */
export function paginaDe(endereco: string): Pagina {
  return PAGINAS[primeiroSegmento(endereco)] ?? 'site';
}

/**
 * Em que modo o painel abre: `/painel/teste` é o exemplo; `/painel` é o real.
 * Só faz sentido para endereços do painel.
 */
export function modoDoPainel(endereco: string): 'teste' | 'real' {
  const caminho = endereco.split(/[?#]/)[0] ?? '';
  return caminho.split('/')[2] === 'teste' ? 'teste' : 'real';
}

/** O código da peça em `/rastreio/CÓDIGO` (vazio se não houver). */
export function codigoDoRastreio(endereco: string): string {
  const caminho = endereco.split(/[?#]/)[0] ?? '';
  const codigo = caminho.split('/')[2] ?? '';
  try {
    return decodeURIComponent(codigo).trim();
  } catch {
    return codigo.trim();
  }
}

/**
 * O endereço novo de um link antigo com `#/`, ou `null` se o `#` for só uma
 * âncora de seção (`#faq`), que continua valendo.
 *
 *   #/contato?tipo=x   → /contato?tipo=x
 *   #/rastreio/RF-7K2M → /rastreio/RF-7K2M
 *   #/  e  #/explorar  → /mapa   (a raiz antiga abria o mapa)
 *   #/site#faq         → /#faq
 *   #/qualquer-outra   → /
 */
export function enderecoDoHashAntigo(hash: string): string | null {
  if (!hash.startsWith('#/')) return null;
  const resto = hash.slice(1);
  const fimDaRota = resto.indexOf('#');
  const rota = fimDaRota === -1 ? resto : resto.slice(0, fimDaRota);
  const ancora = fimDaRota === -1 ? '' : resto.slice(fimDaRota);
  const inicioDaBusca = rota.indexOf('?');
  const caminho = inicioDaBusca === -1 ? rota : rota.slice(0, inicioDaBusca);
  const busca = inicioDaBusca === -1 ? '' : rota.slice(inicioDaBusca);
  const segmento = primeiroSegmento(caminho);

  let novo: string;
  if (segmento === '' || segmento === 'explorar') novo = ENDERECOS.mapa;
  else if (segmento === 'site' || !(segmento in PAGINAS)) novo = ENDERECOS.site;
  else novo = caminho;
  return novo + busca + ancora;
}

/* ------------------------------------------------------------ navegador --- */

const EVENTO = 'rf:navegou';

/**
 * Se o endereço atual é um link antigo (`/#/…`), troca pelo novo sem criar
 * uma entrada a mais no histórico. Devolve `true` se trocou.
 */
export function corrigirEnderecoAntigo(): boolean {
  const novo = enderecoDoHashAntigo(window.location.hash);
  if (novo === null) return false;
  window.history.replaceState(window.history.state, '', novo);
  return true;
}

/**
 * Vai para outro endereço do site sem recarregar a página. Endereço de outro
 * site (ou de outra página HTML, como /campo.html) abre normalmente.
 */
export function navegar(destino: string, opcoes: { substituir?: boolean } = {}): void {
  const url = new URL(destino, window.location.href);
  if (!ehEnderecoDoApp(url)) {
    window.location.assign(url.href);
    return;
  }
  const alvo = url.pathname + url.search + url.hash;
  if (opcoes.substituir) window.history.replaceState(null, '', alvo);
  else window.history.pushState(null, '', alvo);
  window.dispatchEvent(new Event(EVENTO));
}

/** `true` para um endereço deste app (mesmo domínio, página conhecida, sem extensão de arquivo). */
export function ehEnderecoDoApp(url: URL): boolean {
  if (url.origin !== window.location.origin) return false;
  if (url.pathname.includes('.')) return false; // /campo.html, /sw.js, /brand/…png
  return primeiroSegmento(url.pathname) in PAGINAS;
}

function assinar(avisar: () => void): () => void {
  // Um link antigo clicado com a página aberta (`href="#/painel"`) muda só o
  // hash: aqui ele é trocado pelo endereço novo antes de a tela ler.
  const aoMudarHash = () => {
    corrigirEnderecoAntigo();
    avisar();
  };
  window.addEventListener('popstate', avisar);
  window.addEventListener(EVENTO, avisar);
  window.addEventListener('hashchange', aoMudarHash);
  return () => {
    window.removeEventListener('popstate', avisar);
    window.removeEventListener(EVENTO, avisar);
    window.removeEventListener('hashchange', aoMudarHash);
  };
}

const lerEndereco = () => window.location.pathname + window.location.search;

/** O endereço atual (caminho + `?busca`), atualizado a cada navegação. */
export function useEndereco(): string {
  return useSyncExternalStore(assinar, lerEndereco);
}

/**
 * Faz os `<a href="/contato">` comuns navegarem sem recarregar a página.
 * Deixa passar (o navegador cuida): clique com Ctrl/Cmd/Shift/botão do meio,
 * `target="_blank"`, `download`, outro domínio, arquivos e âncoras na mesma
 * página. Devolve a função que desliga.
 */
export function interceptarLinks(raiz: Document = document): () => void {
  const aoClicar = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const alvo = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!(alvo instanceof HTMLAnchorElement)) return;
    if ((alvo.target && alvo.target !== '_self') || alvo.hasAttribute('download')) return;

    const url = new URL(alvo.href, window.location.href);
    if (!ehEnderecoDoApp(url)) return;
    const mesmaPagina = url.pathname === window.location.pathname && url.search === window.location.search;
    if (mesmaPagina && url.hash) return; // âncora (#faq) ou link antigo (#/…): o navegador e o hashchange cuidam

    e.preventDefault();
    navegar(url.pathname + url.search + url.hash);
  };
  raiz.addEventListener('click', aoClicar);
  return () => raiz.removeEventListener('click', aoClicar);
}
