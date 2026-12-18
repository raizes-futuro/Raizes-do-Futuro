# Rotas (os endereços do site)

Como os endereços funcionam, o que acontece com os links antigos e como criar uma página nova.

## Os endereços

| Endereço | O que abre |
| --- | --- |
| `/` | o site do projeto (a página inicial com a identidade nova) |
| `/novo` | leva para `/`. Foi o endereço provisório da página inicial nova enquanto ela era montada (etapa 3); o redirecionamento fica no `vercel.json` para quem guardou o link |
| `/marcos` | o que o projeto já conquistou e as matérias na mídia |
| `/mapa` | o mapa "Explorar o território", com o ciclo animado |
| `/contato` | falar com a equipe. Aceita `?tipo=investimento` (e os outros assuntos do formulário) para já chegar com o assunto escolhido |
| `/app` | a página que apresenta o app da família |
| `/login` | a entrada do painel |
| `/painel` | o painel da operação |
| `/familia` | o app da família, na tela do celular |
| `/rastreio/CÓDIGO` | a página pública da peça, aberta pelo QR code da etiqueta |
| `/investors` e `/investidores` | o site, já em inglês (endereço antigo da página para investidores) |
| `/campo.html` | o app de campo de quem coleta (página separada) |
| `/revisao.html` | a revisão da coordenação (página separada) |
| `/trend-detective/` | o Island Trend Detective (página estática) |

Qualquer endereço aceita `?lang=en` ou `?lang=es` para abrir em inglês ou espanhol.

## Links antigos (com `#`)

Até 16/12/2026 os endereços tinham `#` no meio (`/#/contato`). Todo link antigo continua funcionando: a página troca o endereço pelo novo assim que abre, sem criar uma entrada a mais no histórico do navegador.

| Link antigo | Vai para |
| --- | --- |
| `/#/contato?tipo=investimento` | `/contato?tipo=investimento` |
| `/#/rastreio/RF-7K2M` | `/rastreio/RF-7K2M` |
| `/#/painel`, `/#/familia`, `/#/login`, `/#/app` | o mesmo, sem o `#` |
| `/#/` e `/#/explorar` | `/mapa` (a raiz antiga abria o mapa) |
| `/#/site` | `/` |
| `/#/site#faq` | `/#faq` |
| `/#/qualquer-outra-coisa` | `/` |

**Os QR codes já impressos nas etiquetas** têm o formato antigo (`…/#/rastreio/CÓDIGO`) e **não podem deixar de funcionar**: estão nas peças vendidas. Os QR codes novos já saem no formato novo (`…/rastreio/CÓDIGO`). Nunca remova a correção de link antigo.

O `#` sozinho, sem a barra (`/#faq`, `/#impacto`), continua sendo só a âncora de uma seção da página, como sempre.

## Como funciona por dentro

Tudo está em [`src/navegacao/rotas.ts`](../src/navegacao/rotas.ts):

- **`PAGINAS`**: a lista de endereços e a página que cada um abre. O `App.jsx` lê essa lista para decidir o que mostrar.
- **`ENDERECOS`**: os endereços prontos para usar em link e botão (`ENDERECOS.contato`, `ENDERECOS.rastreio(codigo)`). Os de `src/config.js` (`URL_CONTATO`, `URL_PAINEL`…) usam os mesmos caminhos.
- **`navegar(endereco)`**: troca de página sem recarregar. Use quando o código precisa mudar de página sozinho (depois de um login, por exemplo).
- **Links comuns** (`<a href="/contato">`) também trocam de página sem recarregar: o `App.jsx` liga `interceptarLinks()`. Ctrl+clique, botão do meio, `target="_blank"`, outro site e arquivos (`/campo.html`) funcionam como num link normal.
- **`corrigirEnderecoAntigo()`**: a troca dos links com `#/`. Roda em `src/main.jsx`, antes de a página desenhar qualquer coisa, e de novo se alguém clicar num `#/…` com a página aberta.

### Na Vercel

O site é uma página só (`index.html`), que decide no navegador o que mostrar. Por isso a Vercel precisa saber que `/contato`, `/painel` e os outros endereços devem entregar o `index.html`. Sem isso, quem abre ou recarrega `/contato` recebe "página não encontrada". Essas regras estão em [`vercel.json`](../vercel.json), em `rewrites`.

Endereço que não está na lista recebe o "página não encontrada" da Vercel, como deve ser.

No `npm run dev` e no `npm run preview`, o Vite já faz isso sozinho.

As páginas estáticas guardadas em `public/` com o próprio `index.html` (hoje, o Trend Detective) são o caso contrário: elas **não** passam pelo site. A Vercel entrega o `index.html` da pasta sozinha. No Vite, quem faz isso é o plugin `paginasEstaticasDePublic`, em `vite.config.js`; sem ele, o `npm run dev` abriria o site no lugar do Trend Detective.

### Caminhos de arquivo

Com endereços como `/rastreio/RF-7K2M`, um caminho relativo (`./supabase.json`) seria procurado em `/rastreio/supabase.json`, que não existe. Por isso todo arquivo de `public/` é pedido com caminho absoluto: `/supabase.json`, `/brand/icones/favicon-32.png`, `/sw.js`.

## Criar uma página nova

1. Acrescente o endereço em `PAGINAS` e em `ENDERECOS`, em `src/navegacao/rotas.ts`.
2. Acrescente a regra em `vercel.json` (`{ "source": "/nova", "destination": "/index.html" }`). O teste `src/navegacao/rotas.test.ts` falha se você esquecer.
3. Mostre a página no `App.jsx` (`if (pagina === 'nova') …`), de preferência com `lazy()`, para ela não pesar na primeira visita ao site.
4. Use `ENDERECOS.nova` nos links, nunca o caminho escrito à mão.
5. Rode `npm run test:validacao` e abra o endereço no `npm run dev`, recarregando a página nele.
