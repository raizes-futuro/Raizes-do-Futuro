import React, { lazy, Suspense, useEffect, useRef } from 'react';
import { SeletorIdioma } from './componentes/SeletorIdioma.jsx';
import { definirIdioma, idiomaAtual } from './lib/idioma.js';
import { URL_PAINEL } from './config.js';
import { interceptarLinks, navegar, paginaDe, useEndereco } from './navegacao/rotas';
/* A página inicial (identidade nova, etapa 3 da remodelação). Entra direto,
   sem esperar outro pedaço: é a página mais visitada. O vídeo da capa e o
   three.js do símbolo em 3D continuam chegando só quando ela precisa. */
import PaginaInicial from './site/PaginaInicial';
/* Marcos e contato entram direto, sem lazy(): usam os mesmos componentes e o
   mesmo CSS da página inicial (já carregados), e o fundo de espera escuro
   piscaria no tema claro. */
import PaginaMarcos from './site/PaginaMarcos';
import PaginaContato from './site/contato/PaginaContato';


/* ---------------------------------------------------------------------------
   O roteador do aplicativo, e nada além disso.

   Só a página inicial entra direto. Todo o resto — o painel da
   operação, o app da família e a página pública de rastreio — vive em
   `painel/PainelApp.jsx` e é buscado sob demanda: essas tres rotas carregam o
   estado da operação inteiro (reducer, sincronização, nuvem, as nove telas), e
   antes disso tudo vinha junto na primeira visita a QUALQUER rota, inclusive na
   página de apresentação, que não usa nada disso.

   A página inicial é a rota mais visitada e a que precisa aparecer rápido no celular;
   quem entra no painel espera um aplicativo e tolera o instante de carga.
--------------------------------------------------------------------------- */
const PainelApp = lazy(() => import('./painel/PainelApp.jsx'));

/* As duas páginas públicas novas também chegam sob demanda: a de contato é
   pequena, mas a do mapa traz o Leaflet, e nenhuma das duas precisa pesar na
   primeira visita à página inicial. */
/* A porta do painel também: a folha dela ia junto no CSS de entrada e
   atrasava a primeira pintura da página inicial, que não usa nada disso. */
const Login = lazy(() => import('./login/Login').then((m) => ({ default: m.Login })));
const Explorar = lazy(() => import('./explorar/Explorar.jsx'));
const AppFamilia = lazy(() => import('./app-familia/AppFamilia.jsx'));

/**
 * Ponte enquanto o pedaço do painel chega.
 *
 * Estilo inline de propósito: a folha do painel viaja no mesmo pedaço que ainda
 * está sendo buscado, então qualquer classe usada aqui apareceria sem estilo.
 */
function Abrindo() {
  return (
    <p
      style={{
        padding: '40px 20px',
        textAlign: 'center',
        font: '14px/1.6 var(--rf-fonte)',
        color: '#667',
      }}
    >
      Abrindo o painel…
    </p>
  );
}

/** Enquanto uma página pública chega: só o fundo escuro, sem lampejo branco. */
function FundoDoSite() {
  return <div style={{ minHeight: '100vh', background: '#04100d' }} />;
}

/* As páginas que precisam do estado da operação (painel, app da família e o
   rastreio do turista): todas moram em `PainelApp`. */
const PAGINAS_DO_PAINEL = new Set(['rastreio', 'familia', 'painel']);

/** Rola até a âncora do endereço (`/#faq`), se houver; senão, volta ao topo. */
function rolarAoChegar() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const alvo = id && document.getElementById(id);
  if (alvo) alvo.scrollIntoView();
  else window.scrollTo(0, 0);
}

export default function App() {
  /* Endereços normais (`/contato`, `/rastreio/CÓDIGO`). As regras, a lista de
     páginas e o que acontece com os links antigos com `#/` estão em
     src/navegacao/rotas.ts e docs/ROTAS.md. */
  const rota = useEndereco();
  const pagina = paginaDe(rota);

  /* Os `<a href="/contato">` do site navegam sem recarregar a página. */
  useEffect(() => interceptarLinks(), []);

  /* Trocar de página começa do topo (ou na seção pedida, em `/#faq`). Só
     quando a PÁGINA muda: as âncoras da página inicial (#ciclo, #faq) rolam sozinhas. */
  const paginaAnterior = useRef(pagina);
  useEffect(() => {
    if (paginaAnterior.current !== pagina) requestAnimationFrame(rolarAoChegar);
    paginaAnterior.current = pagina;
  }, [pagina]);

  /* Entrada do painel — sem credencial, por decisão de produto.
     O painel é a demonstração da jornada e roda local: `nuvem.ativo()` exige
     sessão, então sem login nada sobe para o banco e não há o que proteger aqui.
     A autenticação de verdade (lib/auth.js, papéis e RLS, 44 asserções) está no
     cabeçalho do painel, no componente `Perfil` — onde a sessão de fato libera
     escrita na nuvem em nome de uma organização.

     O placeholder que veio no PR fazia pior que isto: pedia e-mail e senha,
     imprimia a SENHA no console e abria o painel com qualquer credencial. Uma
     porta honestamente aberta é melhor do que uma tranca de mentira. */
  if (pagina === 'login') {
    return (
      <Suspense fallback={<FundoDoSite />}>
        <Login onLogin={async () => { navegar(URL_PAINEL); }} />
        <SeletorIdioma variante="flutuante" />
      </Suspense>
    );
  }

  /* Marcos: o que o projeto já conquistou (identidade nova, etapa 4). O seletor
     de idioma fica no menu da própria página. */
  if (pagina === 'marcos') {
    return <PaginaMarcos />;
  }

  /* Contato: identidade nova (etapa 6), com o idioma no menu da própria página.
     O `?tipo=` do endereço a página lê sozinha. */
  if (pagina === 'contato') {
    return <PaginaContato />;
  }

  /* O mapa ("Explorar a ilha") tem endereço próprio, /mapa. Até 16/12/2026 ele
     abria na raiz; a raiz agora é o site. */
  if (pagina === 'mapa') {
    return (
      <Suspense fallback={<FundoDoSite />}>
        <Explorar />
        <SeletorIdioma variante="flutuante" className="abaixo-700 no-topo" />
      </Suspense>
    );
  }

  /* A antiga página em inglês para investidores saiu: o site inteiro agora tem
     inglês e espanhol. Quem chega pelo endereço antigo (era o link da
     submissão à Colosseum) cai no site, já em inglês. */
  if (pagina === 'investidores') {
    if (idiomaAtual() === 'pt') definirIdioma('en');
    return <PaginaInicial />;
  }

  if (pagina === 'app') {
    return (
      <Suspense fallback={<FundoDoSite />}>
        <AppFamilia />
        <SeletorIdioma variante="flutuante" />
      </Suspense>
    );
  }

  if (PAGINAS_DO_PAINEL.has(pagina)) {
    return (
      <Suspense fallback={<Abrindo />}>
        <PainelApp rota={rota} />
      </Suspense>
    );
  }

  return <PaginaInicial />;
}
