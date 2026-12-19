/* ---------------------------------------------------------------------------
   Os endereços do projeto, em um lugar só.

   São três coisas que mudam por ambiente e que, espalhadas pelo JSX, viram
   caça ao link quebrado: para onde vai o botão do painel, para onde volta quem
   está no painel e quer o site, e para qual caixa de entrada vão os pedidos de
   contato. Cada um aceita ser sobrescrito por variável de ambiente do Vite
   (`.env`), e cai no padrão de dentro do próprio app quando não há nenhuma.

   O padrão do painel é o endereço deste mesmo app (`/painel`), não uma URL
   de produção: é o painel que existe aqui, e a landing publicada junto com ele
   nunca aponta para o lugar errado. Se um dia o painel morar em outro domínio,
   basta preencher `VITE_URL_PAINEL`.

   O e-mail da equipe (EMAIL_CONTATO) é um só para o site inteiro: o rodapé, a
   página de contato e os pedidos de acesso à porta do painel leem daqui.
--------------------------------------------------------------------------- */

const env = import.meta.env ?? {};

/** Painel operacional (a jornada em si). */
export const URL_PAINEL = env.VITE_URL_PAINEL || '/painel';
/** O painel com dados de exemplo, para apresentar sem tocar nos dados reais. */
export const URL_PAINEL_TESTE = env.VITE_URL_PAINEL ? `${env.VITE_URL_PAINEL.replace(/\/$/, '')}/teste` : '/painel/teste';

/** Porta de entrada do painel: quem ainda não tem acesso passa por aqui. */
export const URL_ENTRADA_PAINEL = env.VITE_URL_ENTRADA_PAINEL || '/login';

/** O site do projeto (a landing), na raiz do endereço. O mapa fica em /mapa. */
export const URL_SITE = env.VITE_URL_SITE || '/';

/** O app das famílias (Raízes Família), um projeto à parte, publicado como
    app web instalável. Todos os botões "Abrir o app", o QR code da página
    /app e a política de privacidade saem daqui. */
export const URL_APP = env.VITE_URL_APP || 'https://raizesfamilia-uniwork.vercel.app';

/** A política de privacidade mora no app, junto de quem coleta os dados. */
export const URL_PRIVACIDADE = `${URL_APP}/privacidade`;

/** A página que apresenta o app às famílias, à equipe e a parceiros. */
export const URL_PAGINA_APP = '/app';

/** Island Trend Detective (NASA Space Apps 2026): página estática em public/trend-detective/. */
export const URL_TREND = '/trend-detective/';

/** Página "Falar com a equipe". Aceita `?tipo=` para chegar com o assunto escolhido. */
export const URL_CONTATO = '/contato';

/** Experiência "Explorar o território": o mapa com o ciclo animado. */
export const URL_EXPLORAR = '/mapa';

/** O código-fonte, público. A seção de tecnologia aponta para cá. */
export const URL_REPOSITORIO = 'https://github.com/iMilena/raizes-do-futuro-mvp';

/** A caixa de entrada da equipe: pedidos de acesso ao painel, a página de
    contato e o e-mail do rodapé. Decidido pela equipe em 16/12/2026 (antes era
    o e-mail pessoal da Milena).

    PENDENTE: trocar pelo e-mail com domínio próprio (ex.: contato@<domínio>)
    assim que ele existir. É uma linha só, ou `VITE_EMAIL_CONTATO` no .env
    (que, se estiver preenchido na Vercel, vale no lugar deste). */
export const EMAIL_CONTATO = env.VITE_EMAIL_CONTATO || 'faleconosco.raizesdofuturo@gmail.com';

/** O WhatsApp da equipe, só números, com DDI e DDD (aparece na página de
    contato). Trocado pela equipe em 16/12/2026: +55 71 9965-5820. */
export const WHATSAPP_CONTATO = env.VITE_WHATSAPP_CONTATO || '557199655820';

/** O material para investidores (PDF). Enquanto estiver vazio, a página de
    investidores esconde o botão de baixar em vez de apontar para o nada. */
export const URL_MATERIAL_INVESTIDORES = env.VITE_URL_MATERIAL_INVESTIDORES || '';

/**
 * `true` quando o destino é um endereço deste site (`/contato`), e não outro
 * site. Link interno não abre em aba nova nem precisa de `rel="noopener"`.
 * (`//exemplo.com` é outro site, apesar da barra.)
 */
export const ehRotaInterna = (url) =>
  typeof url === 'string' && url.startsWith('/') && !url.startsWith('//');
