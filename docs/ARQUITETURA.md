# Arquitetura

Como o código está organizado, qual é a stack, as regras para código novo e o caminho de uma mudança até o site no ar.

Este documento acompanha a **remodelação com a identidade nova**, que acontece por etapas, um PR por etapa. Enquanto ela não termina, convivem duas gerações de código: a **nova** (Tailwind + TypeScript, em `src/components` e `src/site`) e a **antiga** (CSS próprio + JSX, no resto de `src/`). Código novo segue só a geração nova.

## Stack

| Camada | Escolha | Observação |
| --- | --- | --- |
| Interface | React 18 | |
| Build e servidor de desenvolvimento | Vite 5 | três páginas de entrada: `index.html` (site e painel), `campo.html` (app de campo), `revisao.html` (revisão) |
| Estilo (novo) | **Tailwind CSS 3.4** | só em `src/components`, `src/site` e na vitrine, por enquanto |
| Estilo (antigo) | CSS próprio com variáveis `--rf-*` | `src/marca/variaveis.css`; sai tela a tela |
| Linguagem (novo) | TypeScript estrito | componentes novos e o módulo de validação |
| Dados | Supabase | ver [SUPABASE.md](SUPABASE.md) |
| Registro | Solana (devnet) | ver o README |
| IA no aparelho | onnxruntime-web | ver [VALIDACAO.md](VALIDACAO.md) |
| Hospedagem | Vercel | |

### Por que Tailwind 3.4 e não 4

O Tailwind 4 só funciona do Chrome 111 e do Safari 16.4 em diante. O app de campo roda em celular antigo, que não chega lá. A versão 3.4 funciona nesses aparelhos e tem os mesmos recursos de que o projeto precisa. Subir para a 4 é uma decisão da equipe, e o Dependabot não propõe essa troca sozinho.

### Por que continuar no Vite (e não Next.js agora)

O site, o painel e os dois apps já rodam no Vite, com o service worker e o app offline funcionando. Trocar de framework no meio da remodelação misturaria duas mudanças grandes no mesmo PR. Se o site público precisar de Next.js mais tarde, só ele muda, e os componentes de `src/components` vão junto sem alteração.

## Pastas

```
src/
  components/          GERAÇÃO NOVA: Tailwind + TypeScript
    ui/                componentes compartilhados da identidade nova
      estilos.css      tokens que mudam com o tema + diretivas do Tailwind
      index.ts         ponto único de importação
      *.test.tsx       testes, ao lado de cada componente
    brand/             símbolo 3D da logo (three.js)
  site/                o site novo: PaginaDoSite (menu + rodapé de toda página), PaginaInicial (em /),
                       PaginaMarcos (em /marcos), Menu, Capa, Rodape
    secoes/            as seções do meio da página inicial, uma por arquivo
    contato/           a página de contato (em /contato), com o formulário simples
    app/               a página do app (em /app): capa com o celular da IA, demonstração em seis passos
    login/             a porta do painel (em /login): entrar na demonstração ou pedir acesso
    formulario.tsx     peças dos formulários do site (cartão, campo, botão), usadas no contato e no login
  vitrine/             página de conferência dos componentes (só em desenvolvimento)
  marca/               tokens e fontes da geração antiga (ver DESIGN-SYSTEM.md)
  landing/ painel/ views/ validacao/ …   telas atuais, migram por etapa
                       (landing/ é o site antigo: desde a 3b ninguém mais o abre; sai na etapa 7)
public/brand/          logos (SVG e PNG), fotos e vídeo da identidade nova
tailwind.config.js     a paleta, os tamanhos e as medidas da marca
postcss.config.js      liga o Tailwind ao Vite
vitrine.html           entrada da vitrine (fora do build)
```

`src/componentes` (com "e") é a pasta antiga de componentes do painel. Ela vai ser unificada com `src/components` na etapa de limpeza.

## Regras do Tailwind

A configuração está em [`tailwind.config.js`](../tailwind.config.js) e foi montada para que **só a identidade da marca seja possível**:

1. **Só tokens.** A paleta, os raios e as fontes substituem os padrões do Tailwind. `bg-red-500`, `rounded-2xl` ou `font-serif` não existem aqui. O lint acusa qualquer classe que não esteja no config.
2. **Nada de valor entre colchetes.** `w-[437px]` ou `text-[#123456]` são erro de lint. Precisa de uma medida nova? Ela entra no `tailwind.config.js`, com nome e comentário, e a próxima tela usa a mesma.
3. **Componente decide a aparência.** O `className` que um componente aceita serve para posicionar (margem, largura, ordem). Para mudar cor ou tamanho, existe a prop `variante`.
4. **Ordem das classes** é a oficial do Tailwind. `npm run lint:corrigir` arruma sozinho.
5. **Sem reset global.** O preflight (o reset do Tailwind) está desligado para não mudar as telas antigas. Por isso cada componente declara o que precisa: `m-0` num título, `border-0` num botão, `border-solid` junto de `border`.
6. **O Tailwind só gera CSS para `src/components`, `src/site`, `src/vitrine` e `vitrine.html`.** Só existem as utilidades que o código novo usa. Desde a etapa 3b a página inicial entra direto no primeiro carregamento, então esse CSS vale em todas as páginas: uma classe antiga com o mesmo nome de uma utilidade usada no código novo (`grid`, `hidden`) recebe o estilo dela. Na 3b isso foi conferido (os nomes que coincidem fazem a mesma coisa nos dois lados, e o mapa, o contato, o app, o painel, o login e o rastreio ficaram iguais, em print, ao site no ar). Antes de usar no código novo uma utilidade com nome genérico, procure o nome no código antigo.
7. **A raiz de toda página nova leva `data-identidade-nova`.** Dentro dela, largura e altura já incluem borda e espaço interno (`box-sizing: border-box`), como no protótipo. Sem isso, um botão de 46px vira 58px. A regra está em `estilos.css` e não alcança as telas antigas.
8. **Tamanho de letra em `rem`, nunca em `px`.** `1rem` é 16px, a letra padrão do navegador. Em `rem`, o texto cresce quando a pessoa aumenta a letra nas configurações do navegador ou no botão de acessibilidade do site; em `px`, fica travado. Na escala do `tailwind.config.js` e no `capa.css`, todos os tamanhos já estão em `rem` (o valor em px dividido por 16), e a tela ficou idêntica. Nos títulos com `clamp()`, o mínimo e o máximo crescem; o valor do meio, em `vw`, acompanha a largura da tela.

### Exceção: CSS próprio da capa

A capa em vídeo da página inicial (`src/site/Capa.tsx`) tem o estilo em `src/site/capa.css`. Ela é uma animação única guiada pela rolagem, com marcadores que andam quadro a quadro sobre o vídeo, e os valores dela (gradientes, cantos da mira, linha de leitura) não se repetem em nenhum outro lugar. Virar token cada um só encheria o `tailwind.config.js`. As classes dela começam com `capa` e a raiz é `.capa-inicio`, nunca `.capa` sozinho: o mapa já usa `.capa`, e esta folha vale no site inteiro. Fora isso, CSS próprio continua proibido no código novo.

### Cores e tema

| Classe | O que é |
| --- | --- |
| `bg`, `soft`, `ink`, `mut`, `line`, `campo`, `campo-borda`, `erro` | mudam com o tema (variáveis `--rf-*` em `estilos.css`) |
| `mata`, `broto`, `broto-claro`, `sobre-mata`, `rodape` | cores fixas da marca |
| `tinta` | o ink do tema claro, fixo (botão claro, tela do celular) |
| `verde-texto` | verde para texto sobre branco (o `broto` nunca é texto sobre branco) |
| `operacao` | o cinza dos 15% de operação nos gráficos |
| `foco` | o contorno do foco pelo teclado (`outline-foco`): verde-mata no tema claro, broto-claro no escuro e dentro de fundo escuro (rodapé, cartões em mata, menu sobre o vídeo). Variável `--rf-anel-foco`, porque `--rf-foco` já existe em `marca/variaveis.css`, das telas antigas |

O tema escuro vale quando o documento tem `data-theme="dark"`, ou quando não tem `data-theme` e o sistema da pessoa está no escuro. Na primeira visita, o site segue o sistema; o botão de sol e lua no menu salva a escolha. A escolha mora em `src/lib/tema.js` e é a mesma do seletor de tema do painel: quem escolheu escuro no site encontra o painel no escuro. Dentro do `Celular`, a tela é sempre clara.

Terracota não existe no config: ela aparece só dentro dos arquivos da logo.

### Medidas com nome

| Classe | Valor |
| --- | --- |
| `max-w-container`, `px-gutter` | 1240px e `max(5vw, 16px)` |
| `pt-secao` | `clamp(72px, 10vw, 140px)`, o respiro entre seções |
| `text-display`, `text-titulo-pagina`, `text-titulo-secao`, `text-titulo-cartao`, `text-item-lista`, `text-lead`, `text-corpo`, `text-pequeno`, `text-botao`, `text-rotulo` | a escala de texto da skill, já com peso, entrelinha e espaçamento |
| `rounded-xs` … `rounded-frame`, `rounded-full` | 6, 8, 12, 18, 22, 30px e pílula |
| `ease-saida`, `duration-rapido` / `medio` / `lento` | `cubic-bezier(.2,.7,.2,1)`, .25s / .4s / 1s |
| `tablet:`, `desktop:` | a partir de 801px e de 901px, onde o protótipo troca de layout |
| `letra-grande:` | quando a pessoa aumentou a letra no botão de acessibilidade. Para o que tem medida fixa: os links do menu somem (a pílula tem largura máxima) e a tela do `Celular` passa a rolar por dentro |

A lista completa, com comentários, está no próprio `tailwind.config.js`.

## Componentes

Todos em [`src/components/ui`](../src/components/ui), importados de um ponto só:

```tsx
import { Botao, Logo, Perguntas } from '../components/ui';
```

E o ponto de entrada da página importa os estilos uma vez:

```ts
import '../components/ui/estilos.css';
```

| Componente | Para quê |
| --- | --- |
| `Botao` | o botão em pílula com a seta que gira no hover. Variantes `escuro`, `claro`, `contorno`, `contorno-claro`. Com `href` vira link. |
| `Logo` | a logo pelos arquivos da marca. Formas `horizontal`, `vertical`, `simbolo`; fundo `claro`, `escuro` ou `auto` (segue o tema). Respeita o tamanho mínimo. |
| `TituloSecao` | título de seção com subtítulo opcional. |
| `Cartao` | `simples` (névoa) ou `destaque` (mata). |
| `Perguntas` | perguntas frequentes com `<details>` nativo. |
| `Interruptor` | liga/desliga acessível (é um checkbox de verdade). |
| `Celular` | moldura de celular para mostrar telas do app, com o aviso "valores de exemplo". |
| `Carrossel` + `CartaoCarrossel` | carrossel coverflow com setas e contador. Com `href`, o cartão vira matéria (link externo em nova aba). |
| `CartoesEmpilhados` + `CartaoEmpilhado` | cartões que grudam e se empilham ao rolar. Variante `equipe` (metades iguais) e `marco` (mais alto, foto maior). |
| `RaizesLogo3D` (em `brand/`) | o símbolo da logo em 3D. Fica parado com `prefers-reduced-motion`. |

Todos respeitam `prefers-reduced-motion`: as transições somem, o carrossel fica reto e a pilha vira lista.

### Vitrine

```
npm run dev
```

Abra `http://localhost:5173/vitrine.html`. Todos os componentes estão lá, com uma troca de tema (sistema, claro, escuro). Use para conferir uma mudança de 320px a 1920px antes do PR. A vitrine não entra no build e não vai para o site.

## Rotas

O site usa endereços normais: `/contato`, `/mapa`, `/rastreio/CÓDIGO`. Links antigos com `#` (`/#/contato`), inclusive os QR codes já impressos nas etiquetas, levam sozinhos ao endereço novo. A lista de endereços, como criar uma página nova e o que cuidar ao mexer nisso estão em [ROTAS.md](ROTAS.md).

## Testes

| Comando | O que roda |
| --- | --- |
| `npm run test:validacao` | Vitest: o módulo de validação (em Node), os componentes novos, o site novo e as rotas (em jsdom) |
| `npm test -- fluxo` | as regras de negócio do reducer |
| `npm run checar-tipos` | TypeScript estrito em `src/validacao`, `src/components`, `src/site`, `src/navegacao` e `src/vitrine` |
| `npm run lint` | ESLint, com acessibilidade e Tailwind como erro no código novo |
| `npm run build` | o build de produção |

Teste de componente fica ao lado do componente (`Botao.test.tsx`) e começa com `// @vitest-environment jsdom`. Teste o que a pessoa usa (papel, nome acessível, o que acontece ao clicar), não o detalhe do CSS.

## Qualidade e segurança

### O que roda em todo PR

| Checagem | Obrigatória para entrar na `main` | O que barra |
| --- | --- | --- |
| Lint, tipos, testes e build | sim | código quebrado ou fora das regras |
| `npm audit` | sim | dependência do site com falha alta ou crítica |
| CodeQL | sim | padrão de código inseguro (alerta alto ou crítico) |
| Revisão de dependências | não, por enquanto | PR que adiciona dependência com falha alta ou crítica |

Além disso, o GitHub está com Dependabot (alertas e PRs semanais de atualização, em [`.github/dependabot.yml`](../.github/dependabot.yml)) e com secret scanning com push protection, que recusa um `git push` contendo senha ou chave de API.

Como avisar de uma falha de segurança: [SECURITY.md](../SECURITY.md).

### Regras para código novo

- **Nada de segredo no código.** Chaves e senhas ficam nas variáveis de ambiente da Vercel e do Supabase. `public/supabase.json` local não vai para o git.
- **Nada de HTML vindo de fora sem tratamento.** Sem `dangerouslySetInnerHTML` com dado de usuário ou da base.
- **Link que abre em nova aba** leva `rel="noopener noreferrer"` (o `CartaoCarrossel` já faz isso).
- **Dado de família e de criança** não aparece em log, em print de PR nem em exemplo de teste.
- **Acessibilidade é requisito**: botão só de ícone tem `aria-label`, imagem tem `alt` (vazio se for decorativa), controle chega pelo teclado, contraste de 4,5:1 nos dois temas. O lint cobra boa parte disso.
- **Dependência nova** precisa de motivo no PR. Prefira o que já está no projeto.

## Do código ao ar

1. Crie uma branch a partir da `main` atualizada: `git switch main && git pull && git switch -c tipo/assunto`. Nunca trabalhe direto na `main`.
2. Faça commits pequenos, com título no padrão `tipo(escopo): descrição` em português: `feat(site): …`, `fix(painel): …`, `docs: …`, `chore(deps): …`.
3. Antes de subir, rode `npm run lint`, `npm run checar-tipos`, `npm run test:validacao` e `npm run build`.
4. Suba a branch e abra o PR para a `main`. Na descrição, diga o que muda, por quê, e como conferir (para tela: prints de 320px e 1280px, claro e escuro).
5. Espere as checagens ficarem verdes. A `main` é protegida: não aceita push direto, não pode ser apagada nem ter o histórico reescrito, e só recebe merge com as checagens obrigatórias passando.
6. Faça o merge. O site no ar sai da `main`, pela Vercel (a ligação do projeto da Vercel com este repositório ainda está pendente).

## Etapas da remodelação

| # | Etapa | Estado |
| --- | --- | --- |
| 1 | Base do Tailwind, componentes compartilhados, vitrine, checagens de segurança | feita |
| 2 | Endereços normais (sem `#`), redirecionamento dos links antigos e dos QR codes, `docs/ROTAS.md`; o mapa ganha endereço próprio | feita |
| 3a | Página inicial nova, parte 1: menu, capa em vídeo, rodapé (com o link do mapa) e troca de tema, em `/novo` | feita |
| 3b | Página inicial nova, parte 2: as seções do meio (problema, compromissos, ciclo, simulador do cofre, app, metas, próximo passo com o link do mapa, equipe e perguntas); a página vai para `/`, e `/novo` passa a levar para `/` | feita |
| 4 | Marcos em `/marcos` (conquistas, matérias na mídia e convite para o contato), com o link no menu e no rodapé; menu e rodapé passam a vir de `PaginaDoSite`, que as próximas páginas também usam | feita |
| 5 | Página do app em `/app`, no layout do protótipo: capa com o celular em que a IA confere uma entrega (segure o botão), recursos, demonstração do ciclo em seis passos (no computador, ela fica parada na tela e a rolagem da página anda os passos), privacidade, modo agente, dúvidas e convite. A página antiga (`src/app-familia`) sai. O celular do saldo da família virou `CelularDaFamilia`, usado na página inicial e no último passo da demonstração | feita |
| 6 | Contato em `/contato`, no layout do protótipo, com o formulário simples do protótipo: nome, e-mail e mensagem, que abre o programa de e-mail da pessoa com a mensagem pronta (decisão da equipe; o formulário de três passos saiu da página, e o `?tipo=` dos links deixou de ser usado). Diferenças pedidas pela equipe: em tela grande, o texto da esquerda fica parado enquanto o formulário rola; o WhatsApp (`WHATSAPP_CONTATO`, em `src/config.js`) aparece ao lado do e-mail; com mouse, os dois ficam só com o ícone, lado a lado, e o texto abre para o lado ao passar o mouse (no celular, aparece sempre); e o texto de abertura foi reescrito. Feita antes da 5: os botões das páginas novas já levavam para lá. O e-mail da equipe passa a ser um só (`EMAIL_CONTATO`, em `src/config.js`): faleconosco.raizesdofuturo@gmail.com | feita |
| 6b | Porta do painel (`/login`) no visual novo, com o menu e o rodapé do site: o que o painel mostra e duas abas. Entrar usa o login de verdade (`lib/auth.js`, o mesmo do painel); Cadastrar é um pedido à equipe, que abre o e-mail da pessoa com o pedido pronto. Troca das logos antigas pela marca nova: ícone da aba, ícones de instalação (`public/brand/icones`), painel, mapa e app da família. Saem `src/login` e `public/imagens` | feita |
| 7 | Limpeza do código antigo do site (o mapa, o Trend Detective e o painel ficam). Fica por último: a equipe ainda pode mudar coisas | a fazer |
| 8a | Painel, a base: as cores, os cantos e os botões da identidade nova em `src/styles/tokens.css` (tema claro branco com névoa, escuro noite; divisão em mata, broto e cinza; botões pílula). Vale para as nove telas e para a Conferência da IA, sem mudar o funcionamento | feita |
| 8b | Painel, a moldura no estilo do menu do site: logo nova (positiva no claro, negativa no escuro), itens e botões em pílula, rótulos dos grupos em Geist Mono, PT / EN / ES em texto, botão de tema redondo e o link "Voltar ao site" no pé da lateral. Junto com a 8a, no mesmo PR | feita |
| 8c | Painel, tela a tela: menos cartões, listas com filetes. Primeira parte: as peças comuns das telas (`painel.css`) no estilo do site, que valem para todas: cabeçalho sem a etiqueta "Área · Tela" e com título grande, cartão virando seção aberta com filete, números grandes separados por linhas finas, avisos e tabelas sem moldura. Os modos Apresentação e Operação viraram um só (o painel mostra tudo; sai `ui/modo.jsx`). Sai o "Modo local" do topo: sem sessão o topo não mostra nada, e a entrada da equipe é o `/login`. Telas refeitas: Visão geral (três números, uma barra 60/25/15, sem as provas na cadeia, que são a Trilha), Trilha de prova, Coleta e Família (operação). O "Ver o ciclo completo" no padrão da marca, com a página desfocada atrás do bloco em destaque e a barra mudando de lado para não cobri-lo; o card do "Como funciona" com altura fixa. Nas demais telas: a Conferência da IA ganhou o mesmo estilo por fora, em `ui/conferencia.css`, sem mexer no módulo `validacao/revisao`; Validação e Cadastro com textos mais curtos; Mercado sem as etiquetas "4 peças" e "por contrato" (a divisão é feita pelo aplicativo, não por contrato); Cofre 2-de-3 com as regras em lista, assinantes e transações sem moldura e sem barra colorida, e o saldo da demonstração chamado de "Saldo no app (simulado)" para não se confundir com o saldo real da rede; caixas de marcar sem caixa alta. Títulos sem ponto final. No celular, o topo fica numa linha só (menu, nome da tela, "⋯" e sino, sem bordas); idioma, tema e "Como funciona" abrem no "⋯" | feita |
| 9 | Revisão | a fazer |
| 10 | App de campo, testado em celular antigo | a fazer |
| A1 | Acessibilidade, parte 1: tamanhos de letra do site de `px` para `rem` (sem mudança na tela), para a letra poder crescer | feita |
| A2 | Acessibilidade, parte 2: VLibras (só em português), botão de acessibilidade (tamanho da letra, alto contraste, pausar animações, espaçamento, sublinhar links, letra mais fácil de ler, guia de leitura, cursor grande), "pular para o conteúdo" e contorno do foco mais forte. Em `src/site/acessibilidade`: `preferencias.ts` guarda as escolhas no navegador (`rf-acessibilidade-v1`) e as põe no `<html>` como atributos (`data-a11y-letra`, `data-a11y-contraste`…); as regras estão no fim de `components/ui/estilos.css` e só valem nas páginas do site novo (`:has([data-identidade-nova])`), o painel e o app não mudam. `useMovimentoReduzido` também obedece ao "Pausar animações". O VLibras é o script do gov.br, que cria o próprio botão na lateral direita; o CSS o esconde fora do site novo e fora do português. A letra fácil é a Atkinson Hyperlegible (`@fontsource/atkinson-hyperlegible`, nova dependência), baixada só por quem liga a opção. Os gráficos 60/25/15 do site já têm nome e porcentagem escritos, então não dependem só da cor | esta etapa |
| A3 | Acessibilidade, parte 3: "Ouvir esta página" e modo leve (sem vídeo e sem o símbolo 3D) | a fazer |
| A4 | Acessibilidade, parte 4: revisão para leitor de tela e página `/acessibilidade` | a fazer |
