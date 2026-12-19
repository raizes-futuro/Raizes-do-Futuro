import plugin from 'tailwindcss/plugin';

/* ---------------------------------------------------------------------------
   Tailwind 3.4 — a identidade nova (protótipo de 16/12 + skill de design).

   Três escolhas protegem o que já existe enquanto a troca acontece por etapas:

   1. `content` olha SÓ o código novo (src/components, src/site e a vitrine). Uma classe
      antiga que por acaso tenha o mesmo nome de uma utilidade (`hidden`,
      `container`...) não gera CSS nenhum.
   2. `preflight: false`. O reset do Tailwind mudaria margens, fontes e bordas
      de todas as telas antigas de uma vez. Cada componente novo declara o que
      precisa (borda, margem, fundo) e não depende de reset.
   3. Paleta, raios e fontes SUBSTITUEM os padrões do Tailwind em vez de
      somar a eles: `bg-red-500` ou `rounded-2xl` não existem aqui. Só os
      tokens da marca passam, e o lint acusa o resto.

   As cores que mudam com o tema leem variáveis `--rf-*` definidas em
   src/components/ui/estilos.css. O prefixo evita colisão com `--ink`, `--line`
   e companhia, que o CSS antigo ainda usa.

   Versão 3.4 e não 4: a 4 exige Chrome 111 / Safari 16.4, e o app de campo
   roda em celular antigo. Ver docs/ARQUITETURA.md.
--------------------------------------------------------------------------- */

const fonteSans = ['"Geist Variable"', 'Geist', 'system-ui', 'sans-serif'];
const fonteMono = ['"Geist Mono Variable"', '"Geist Mono"', 'ui-monospace', 'monospace'];

/** @type {import('tailwindcss').Config} */
export default {
  content: {
    relative: true,
    files: [
      './src/components/**/*.{js,jsx,ts,tsx}',
      './src/site/**/*.{js,jsx,ts,tsx}',
      './src/vitrine/**/*.{js,jsx,ts,tsx}',
      './vitrine.html',
    ],
  },
  corePlugins: { preflight: false },

  /* Escuro quando o documento pede (`data-theme="dark"`) ou quando a pessoa
     ainda não escolheu e o sistema dela está escuro. É a mesma regra do
     seletor de tema do painel (src/painel/ui/tema.js), que deixa o documento
     sem `data-theme` enquanto ninguém escolheu. */
  darkMode: [
    'variant',
    ['&:is([data-theme="dark"] *)', '@media (prefers-color-scheme: dark) { &:not([data-theme="light"] *) }'],
  ],

  theme: {
    screens: {
      xs: '401px', // abaixo disso, o menu esconde o nome ao lado do símbolo
      sm: '640px',
      md: '768px',
      tablet: '801px', // onde o protótipo troca uma coluna por duas (≤ 800px)
      menu: '861px', // os links do menu aparecem (≤ 860px, só logo, idioma, tema e botão)
      desktop: '901px', // onde grades de três colunas voltam (≤ 900px)
      lg: '1024px',
      'menu-largo': '1081px', // os links do menu ficam no centro exato da pílula
      xl: '1280px',
      '2xl': '1536px',
    },

    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      white: '#ffffff',

      // Mudam com o tema (valores em estilos.css)
      bg: 'var(--rf-bg)',
      soft: 'var(--rf-soft)',
      ink: 'var(--rf-ink)',
      mut: 'var(--rf-mut)',
      line: 'var(--rf-line)',
      campo: 'var(--rf-campo)',
      'campo-borda': 'var(--rf-campo-borda)',
      erro: 'var(--rf-erro)',
      foco: 'var(--rf-anel-foco)', // (o nome --rf-foco já existe em marca/variaveis.css, das telas antigas) // contorno do foco pelo teclado: mata no claro, broto-claro no escuro e sobre fundo escuro

      // Fixas
      mata: '#1f4d33', // cor principal
      broto: '#7fb069', // ícones, foco, ativo. Nunca texto sobre branco
      'broto-claro': '#b9dba0', // destaque sobre fundo escuro e sobre mata
      'sobre-mata': '#cfe0d3', // texto de apoio sobre mata
      rodape: '#0f2318',
      tinta: '#14231a', // o ink claro, fixo: texto do botão claro e da tela do celular
      'verde-texto': '#2f6a46', // texto verde sobre branco
      operacao: '#8a958d', // a fatia de 15% nos gráficos
      interruptor: '#cfd6cf', // trilho do interruptor desligado
      'celular-corpo': '#0f1a14',
      'celular-tela': '#f6f7f3',
      vidro: 'rgba(20, 40, 28, .28)', // o menu sobre o vídeo da capa
      'texto-legal': '#8fa797', // a linha legal do rodapé
      // O simulador do cofre (seção #cofre): moldura escura com tela clara
      moldura: '#1b201d',
      'moldura-borda': '#5c635e',
      'cofre-tela': '#f5f6f1',
      fio: 'rgba(20, 35, 26, .08)', // contorno fino dos painéis claros
      reservado: '#efe9dc', // o bônus que fica guardado
      'sol-claro': '#fbeccb', // a caixa "N bônus de R$ 30"
      trilho: '#eef1ea', // fundo das barras de divisão
      'botao-celular': '#e8ede4', // o botão claro na tela do celular
      linkedin: '#0a66c2', // só no ícone do LinkedIn da equipe
      // Página dos marcos
      'foto-vazia': '#dfe6da', // fundo das fotos das matérias enquanto carregam
      'brazil-conference': '#03663c', // o fundo verde em volta da logo da Brazil Conference
      // Página de contato: o cartão do formulário no tema escuro, mais claro que a página
      'formulario-claro': '#eaefe6', // cartão dos formulários no tema claro: um pouco mais forte que o soft, para se ver no branco
      'formulario-escuro': '#1b3024',
      'borda-formulario': 'rgba(238, 242, 234, .1)',
      // Página do app
      'nota-mata': '#9fbca6', // letra miúda sobre mata (a confirmação no celular da capa)
      'lista-mata': '#e7efe8', // itens de lista sobre mata (privacidade)
      'trilho-ia': '#e3e8df', // trilho da barra de confiança no celular
      'etiqueta-ia': 'rgba(20, 35, 26, .78)', // etiqueta sobre a foto no celular
    },

    fontFamily: { sans: fonteSans, mono: fonteMono },

    borderRadius: {
      none: '0',
      xs: '6px', // imagem dentro de cartão
      sm: '8px', // campos
      md: '12px', // cartões simples
      lg: '18px', // cartão de formulário
      xl: '22px', // cartões grandes
      rodape: '32px',
      carrossel: '24px',
      frame: '30px', // moldura do simulador
      caixa: '14px', // caixas de resultado dentro do simulador
      painel: '16px', // tela e painéis do simulador
      tela: '33px',
      celular: '42px',
      mini: '4px', // etiqueta das caixas da IA
      'item-ia': '10px', // linhas da conferência no celular
      full: '9999px', // pílula
    },

    extend: {
      spacing: {
        0.375: '1.5px',
        0.75: '3px',
        4.5: '18px',
        5.5: '22px',
        7.5: '30px',
        8.5: '34px',
        1.25: '5px',
        4.25: '17px',
        6.5: '26px',
        9.5: '38px',
        15: '60px',
        rodape: 'clamp(36px, 6vw, 72px)',
        13: '52px',
        gutter: 'max(5vw, 16px)',
        'gutter-pilha': 'max(4vw, 16px)',
        secao: 'clamp(72px, 10vw, 140px)',
        cartao: 'clamp(24px, 3vw, 44px)',
        'cartao-pilha': 'clamp(24px, 4vw, 44px)', // texto dos cartões empilhados (equipe e marcos)
        // O CSS do protótipo pede 14vh na equipe, mas uma regra de depois (.stk) vence e o que aparece é 18vh.
        'pilha-equipe': '18vh',
        'pilha-marcos': '18vh',
        'pilha-fim': '10vh',
        celular: 'min(300px, 78vw)',
        'cartao-carrossel': 'min(440px, 78vw)',
        'centro-carrossel': 'calc(50% - min(440px, 78vw) / 2)',
        1.75: '7px',
        10.5: '42px',
        75: '300px', // altura do desenho de marcação nos cartões do ciclo
        30: '120px', // o título dos compromissos gruda 120px abaixo do topo
        bloco: 'clamp(28px, 4vw, 48px)', // entre blocos de uma seção
        colunas: 'clamp(32px, 6vw, 96px)', // entre as duas colunas dos compromissos
        'colunas-app': 'clamp(32px, 6vw, 90px)',
        'linha-item': 'clamp(22px, 3vw, 34px)', // altura das linhas dos compromissos
        metas: 'clamp(64px, 8vw, 110px)',
        moldura: '45rem',
        'secao-cofre': '78rem',
        abertura: '140px', // o espaço acima do título da página dos marcos (o menu fica por cima)
        'midia-topo': 'clamp(40px, 8vw, 110px)', // "Raízes na mídia", na página dos marcos
        'midia-base': 'clamp(40px, 6vw, 80px)',
        'topo-contato': 'clamp(130px, 14vw, 170px)', // acima do título da página de contato
        'colunas-contato': 'clamp(28px, 5vw, 72px)',
        formulario: 'clamp(22px, 4vw, 40px)', // dentro do cartão do formulário
        // Página do app
        'secao-app': 'clamp(72px, 10vw, 130px)',
        'base-app': 'clamp(40px, 6vw, 80px)', // abaixo da capa e abaixo do convite final
        'colunas-capa-app': 'clamp(32px, 5vw, 80px)',
        'caixa-privacidade': 'clamp(22px, 3vw, 34px)',
        'bloco-privacidade': 'clamp(28px, 4vw, 44px)',
        'convite-app': 'clamp(32px, 6vw, 72px)',
        demo: 'clamp(18px, 2vw, 28px)', // dentro do cartão da demonstração, enxuto para caber parado na tela
        'colunas-demo': 'clamp(20px, 3vw, 40px)',
        'metade-aba': 'calc(50% - 4px)', // o fundo que desliza entre as abas Entrar e Cadastrar (login)
        'topo-demo': '110px', // a lista de passos gruda 110px abaixo do topo
        'trilho-demo': '280vh', // a altura que se rola com a demonstração parada; cada sexto é um passo
        'celular-pequeno': '230px',
        fora: '110%', // o que entra deslizando de fora da tela do celular
        // Acessibilidade
        'painel-acessibilidade': 'min(340px, calc(100vw - 32px))', // largura do painel de acessibilidade
        'guia-leitura': '2.6em', // altura da faixa do guia de leitura
      },
      maxWidth: {
        container: '1240px',
        pilha: '1200px',
        titulo: '820px',
        perguntas: '780px',
        texto: '620px',
        bio: '380px',
        largo: '900px',
        frase: '860px',
        lista: '520px',
        moldura: '1024px',
        'texto-cofre': '600px',
        'texto-abertura': '560px', // o texto de abertura da página dos marcos
        'lead-contato': '440px',
        'lead-app': '540px',
        'convite-app': '480px',
        'descricao-demo': '560px',
      },
      minWidth: { 'valor-demo': '110px' },
      // O painel de acessibilidade começa 5rem acima do pé da tela e para abaixo do menu fixo (14px de margem + a
      // pílula). Em rem, porque o menu cresce junto quando a pessoa aumenta a letra. O que não cabe rola por dentro.
      maxHeight: { 'painel-acessibilidade': 'calc(100svh - 11.5rem)' },
      zIndex: { pular: '60' }, // o "Pular para o conteúdo" fica acima do menu fixo (z-50)
      minHeight: { botao: '46px', toque: '44px', 'cartao-pilha': '380px', proximo: '280px', 'cartao-marco': '440px', 'foto-marco': '220px', mensagem: '130px', demo: '470px', pedido: '96px' },
      gridTemplateColumns: {
        compromissos: 'minmax(0, .85fr) minmax(0, 1.15fr)',
        app: 'minmax(0, 1.1fr) minmax(0, .9fr)',
        'icone-item': '44px minmax(0, 1fr)',
        'icone-app': '28px minmax(0, 1fr)',
        'rotulo-valor': 'minmax(0, 1fr) auto',
        marco: 'minmax(0, 1fr) minmax(0, 1.3fr)', // cartão de marco: texto e foto maior
        contato: 'minmax(0, .9fr) minmax(0, 1.1fr)', // texto e formulário
        fechado: '0fr', // o texto recolhido ao lado de um ícone (contato), que abre para o lado
        aberto: '1fr',
        demo: '240px minmax(0, 1fr)', // passos e cartão da demonstração
        'familia-demo': 'auto minmax(0, 1fr)', // celular e valores no último passo
        confianca: 'auto 1fr auto', // rótulo, barra e valor
      },

      fontSize: {
        display: ['clamp(3rem, 8vw, 7rem)', { lineHeight: '.95', letterSpacing: '-.055em', fontWeight: '500' }],
        'titulo-pagina': ['clamp(2.75rem, 6.6vw, 5.25rem)', { lineHeight: '1', letterSpacing: '-.05em', fontWeight: '500' }],
        'titulo-secao': ['clamp(2.25rem, 5vw, 4rem)', { lineHeight: '1.04', letterSpacing: '-.055em', fontWeight: '400' }],
        'titulo-destaque': ['clamp(2.125rem, 4.4vw, 3.75rem)', { lineHeight: '1', letterSpacing: '-.05em', fontWeight: '500' }],
        'titulo-cartao': ['1.625rem', { lineHeight: '1.1', letterSpacing: '-.035em', fontWeight: '600' }],
        'titulo-carrossel': ['1.5rem', { lineHeight: '1.15', letterSpacing: '-.035em', fontWeight: '600' }],
        'item-lista': ['clamp(1.0625rem, 1.6vw, 1.25rem)', { lineHeight: '1.3', letterSpacing: '-.02em', fontWeight: '500' }],
        contador: ['clamp(3.25rem, 6vw, 4.75rem)', { lineHeight: '.9', letterSpacing: '-.05em', fontWeight: '400' }],
        'contador-total': ['1.375rem', { lineHeight: '1' }],
        lead: ['1.125rem', { lineHeight: '1.55' }],
        corpo: ['1rem', { lineHeight: '1.55' }],
        apoio: ['0.9375rem', { lineHeight: '1.5' }],
        pequeno: ['0.875rem', { lineHeight: '1.5' }],
        celular: ['0.8125rem', { lineHeight: '1.45' }],
        mini: ['0.75rem', { lineHeight: '1.4' }],
        botao: ['0.9375rem', { lineHeight: '1.2', fontWeight: '600' }],
        rotulo: ['0.6875rem', { lineHeight: '1.3', letterSpacing: '.06em', fontWeight: '500' }],
        nota: ['0.65625rem', { lineHeight: '1.4' }],
        marca: ['1.0625rem', { lineHeight: '1.2', letterSpacing: '-.04em', fontWeight: '600' }],
        'marca-celular': ['0.875rem', { lineHeight: '1.2', letterSpacing: '-.04em', fontWeight: '600' }],
        legal: ['0.8125rem', { lineHeight: '1.5' }],
        idioma: ['0.8125rem', { lineHeight: '1', letterSpacing: '.02em', fontWeight: '600' }],
        'titulo-rodape': ['clamp(1.875rem, 4vw, 3rem)', { lineHeight: '1.04', letterSpacing: '-.045em', fontWeight: '500' }],
        // Seções da página inicial
        'titulo-cabecalho': ['clamp(2.25rem, 5vw, 4rem)', { lineHeight: '1.04', letterSpacing: '-.045em', fontWeight: '500' }],
        'titulo-cofre': ['clamp(2.125rem, 5vw, 4rem)', { lineHeight: '1.04', letterSpacing: '-.045em', fontWeight: '500' }],
        'titulo-compromisso': ['clamp(1.625rem, 3vw, 2.5rem)', { lineHeight: '1.05', letterSpacing: '-.045em', fontWeight: '500' }],
        'titulo-problema': ['1.375rem', { lineHeight: '1.04', letterSpacing: '-.03em', fontWeight: '500' }],
        'titulo-painel': ['1.25rem', { lineHeight: '1.04', letterSpacing: '-.03em', fontWeight: '600' }],
        frase: ['clamp(1.375rem, 2.6vw, 2rem)', { lineHeight: '1.2', letterSpacing: '-.035em' }],
        meta: ['clamp(2.75rem, 5.4vw, 4.75rem)', { lineHeight: '1', letterSpacing: '-.05em', fontWeight: '400' }],
        'valor-cofre': ['2.25rem', { lineHeight: '1', letterSpacing: '-.04em', fontWeight: '500' }],
        'valor-receita': ['2.125rem', { lineHeight: '1.55', letterSpacing: '-.04em', fontWeight: '500' }],
        'valor-bonus': ['1.375rem', { lineHeight: '1.55', fontWeight: '600' }],
        'lead-app': ['1.0625rem', { lineHeight: '1.55' }],
        saudacao: ['1.1875rem', { lineHeight: '1.15', letterSpacing: '-.03em', fontWeight: '500' }],
        saldo: ['1.875rem', { lineHeight: '1.55', letterSpacing: '-.04em', fontWeight: '500' }],
        'celular-mini': ['0.71875rem', { lineHeight: '1.55' }],
        'celular-nota': ['0.6875rem', { lineHeight: '1.55' }],
        'botao-celular': ['0.78125rem', { lineHeight: '1.2', fontWeight: '600' }],
        // Página dos marcos
        'titulo-marcos': ['clamp(2.5rem, 6vw, 5.25rem)', { lineHeight: '1', letterSpacing: '-.05em', fontWeight: '500' }],
        'titulo-marco': ['clamp(2.375rem, 5vw, 4.25rem)', { lineHeight: '.98', letterSpacing: '-.05em', fontWeight: '500' }],
        'titulo-midia': ['clamp(2.125rem, 4.6vw, 3.75rem)', { lineHeight: '1', letterSpacing: '-.05em', fontWeight: '500' }],
        'titulo-materia': ['clamp(1.1875rem, 1.7vw, 1.375rem)', { lineHeight: '1.25', letterSpacing: '-.025em', fontWeight: '500' }],
        'titulo-fecho': ['clamp(1.875rem, 4vw, 3rem)', { lineHeight: '1.04', letterSpacing: '-.045em', fontWeight: '500' }],
        // Página de contato
        'titulo-contato': ['clamp(2.625rem, 6vw, 5rem)', { lineHeight: '.98', letterSpacing: '-.05em', fontWeight: '500' }],
        'titulo-formulario': ['clamp(1.625rem, 3vw, 2.25rem)', { lineHeight: '1.04', letterSpacing: '-.045em', fontWeight: '500' }],
        'email-contato': ['clamp(0.9375rem, 1.5vw, 1.125rem)', { lineHeight: '1.4', fontWeight: '500' }],
        // Página do app
        'titulo-app': ['clamp(2.75rem, 6.6vw, 5.75rem)', { lineHeight: '.98', letterSpacing: '-.055em', fontWeight: '500' }],
        'titulo-secao-app': ['clamp(2.125rem, 4.8vw, 3.75rem)', { lineHeight: '1.04', letterSpacing: '-.055em', fontWeight: '400' }],
        'titulo-recurso': ['1.375rem', { lineHeight: '1.2', letterSpacing: '-.03em', fontWeight: '500' }],
        'titulo-demo': ['clamp(1.625rem, 3vw, 2.375rem)', { lineHeight: '1.05', letterSpacing: '-.045em', fontWeight: '500' }],
        'aviso-app': ['0.84375rem', { lineHeight: '1.55' }],
        'valor-demo': ['1.75rem', { lineHeight: '1.2', letterSpacing: '-.04em', fontWeight: '500' }],
        'numero-demo': ['1.5rem', { lineHeight: '1.2', letterSpacing: '-.04em', fontWeight: '500' }],
        'preco-demo': ['1.375rem', { lineHeight: '1.2', letterSpacing: '-.03em', fontWeight: '500' }],
        'rotulo-demo': ['0.78125rem', { lineHeight: '1.4' }],
        'passo-demo': ['0.75rem', { lineHeight: '1.4', letterSpacing: '.06em', fontWeight: '500' }],
        'caixa-ia': ['0.59375rem', { lineHeight: '1', fontWeight: '600' }],
        'botao-ia': ['0.8125rem', { lineHeight: '1.2', fontWeight: '600' }],
        'titulo-ia': ['1.125rem', { lineHeight: '1.2', letterSpacing: '-.03em', fontWeight: '500' }],
        micro: ['0.625rem', { lineHeight: '1.4' }],
      },

      outlineWidth: { 3: '3px' },
      outlineOffset: { 3: '3px' },
      opacity: { 35: '.35', 45: '.45' },
      lineHeight: { rodape: '2.1', corpo: '1.55', campo: 'normal', convite: '1.02' }, // corpo: a altura do texto corrido, para letra menor que herda dele no protótipo; campo: a dos campos de formulário, como no protótipo
      backdropBlur: { menu: '14px' },

      transitionTimingFunction: { saida: 'cubic-bezier(.2, .7, .2, 1)' },
      transitionDuration: { rapido: '250ms', medio: '400ms', lento: '1000ms', 600: '600ms', segurar: '900ms', 550: '550ms', 800: '800ms' },
      transitionDelay: { 1500: '1500ms' },
      scale: { 115: '1.15' },
      transitionProperty: { linhas: 'grid-template-rows', largura: 'width', colunas: 'grid-template-columns, opacity' },
      gridTemplateRows: { fechado: '0fr', aberto: '1fr' },

      boxShadow: {
        celular: '0 40px 80px rgba(10, 30, 18, .28), inset 0 0 0 1.5px rgba(255, 255, 255, .08)',
        // Sem nome de cor igual (`moldura`, `fio`): `shadow-<nome>` também pinta a sombra com a cor de mesmo nome.
        elevada:
          '0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003',
        contorno: 'inset 0 0 0 1px rgba(20, 35, 26, .08)',
        lista: '0 12px 32px rgba(10, 30, 18, .14)', // a lista aberta dos formulários
      },
      aspectRatio: { celular: '9 / 18.5', foto: '16 / 10', 'foto-marco': '4 / 3', materia: '11 / 6', 'foto-ia': '27 / 17' },
      /* O fio do "Role" na abertura dos marcos: desce e some, sem parar. */
      keyframes: {
        gota: {
          '0%': { transform: 'scaleY(0)', transformOrigin: '50% 0' },
          '45%': { transform: 'scaleY(1)', transformOrigin: '50% 0' },
          '55%': { transform: 'scaleY(1)', transformOrigin: '50% 100%' },
          '100%': { transform: 'scaleY(0)', transformOrigin: '50% 100%' },
        },
        /* Celular da capa da página do app: a faixa que varre a foto e o círculo do "validada". */
        'varrer-ia': { to: { transform: 'translateY(300%)' } },
        'saltar-ia': { from: { transform: 'scale(.4)' } },
      },
      animation: {
        gota: 'gota 2.2s cubic-bezier(.65, 0, .35, 1) infinite',
        'varrer-ia': 'varrer-ia 1.3s cubic-bezier(.45, 0, .55, 1) 2 alternate',
        'saltar-ia': 'saltar-ia .5s cubic-bezier(.3, 1.6, .5, 1) .2s both',
        'girar-ia': 'spin .8s linear infinite',
      },
    },
  },

  plugins: [
    /* Variantes da página de contato. São variantes, e não "screens", porque
       não são só largura: uma "screen" a mais muda a ordem que o lint pede
       para as classes no site inteiro. */
    plugin(({ addVariant }) => {
      // Quando a pessoa aumentou a letra no botão de acessibilidade (115%, 130% ou 150%).
      // Serve para o que tem medida fixa e não cabe com letra maior: o menu e a tela do celular desenhado.
      addVariant('letra-grande', 'html[data-a11y-letra]:has([data-identidade-nova]) &');
      // O texto da esquerda fica parado enquanto o formulário rola, só quando ele cabe inteiro na altura da tela.
      addVariant('contato-fixo', '@media (min-width: 901px) and (min-height: 680px)');
      // Com mouse e largura para isso, o e-mail e o WhatsApp ficam lado a lado, só o ícone, e o texto abre ao passar
      // o mouse. No toque e em tela mais estreita, o texto aparece sempre, um embaixo do outro (o e-mail aberto não
      // cabe ao lado do outro ícone).
      // A demonstração do app fica parada e a rolagem anda os passos, só quando ela cabe na altura da tela.
      addVariant('demo-fixo', '@media (min-width: 901px) and (min-height: 600px)');
      addVariant('canais', '@media (hover: hover) and (pointer: fine) and (min-width: 1100px)');
    }),
    plugin(({ addUtilities }) => {
      addUtilities({
        /* Rolagem sem barra visível (o carrossel tem setas e teclado). */
        '.sem-barra': { 'scrollbar-width': 'none' },
        '.sem-barra::-webkit-scrollbar': { display: 'none' },

        /* Some com o triângulo padrão do <summary>. */
        '.sem-marcador': { 'list-style': 'none' },
        '.sem-marcador::-webkit-details-marker': { display: 'none' },

        /* Coverflow: o carrossel escreve --ry e --s em cada cartão ao rolar. */
        '.perspectiva-carrossel': { perspective: '1400px' },
        '.coverflow': {
          transform: 'rotateY(var(--ry, 0deg)) scale(var(--s, 1))',
          transition: 'transform .15s linear',
          'will-change': 'transform',
          'backface-visibility': 'hidden',
          '-webkit-backface-visibility': 'hidden',
        },

        /* Cartões empilhados: cada um gruda 18px abaixo do anterior. */
        '.topo-pilha': { top: 'calc(96px + var(--i, 0) * 18px)' },
        /* O menu depois da capa: o fundo da página a 86%, com o conteúdo
           aparecendo embaixo. Navegador sem color-mix fica com o fundo cheio. */
        '.menu-solido': { background: ['var(--rf-bg)', 'color-mix(in srgb, var(--rf-bg) 86%, transparent)'] },
        /* O botão de tema no menu: o fundo da página a 70%, nos dois estados do menu. */
        '.fundo-translucido': { background: ['var(--rf-bg)', 'color-mix(in srgb, var(--rf-bg) 70%, transparent)'] },
        /* O simulador do cofre deita e levanta com a rolagem. */
        '.perspectiva-cofre': { perspective: '1000px' },
        /* A mancha verde atrás do celular, na seção do app. */
        '.halo-app': {
          position: 'absolute',
          inset: '12% 6% 8%',
          'border-radius': '40px',
          background: ['rgba(127, 176, 105, .22)', 'color-mix(in srgb, #7fb069 22%, transparent)'],
          filter: 'blur(2px)',
        },
        /* A mancha verde atrás do celular, na capa da página do app. */
        /* O celular do último passo da demonstração, menor para o cartão caber parado na tela. */
        '.zoom-celular': { zoom: '.75' },
        '.halo-capa-app': {
          position: 'absolute',
          inset: '10% 4% 6%',
          'border-radius': '44px',
          background: ['rgba(127, 176, 105, .22)', 'color-mix(in srgb, #7fb069 22%, transparent)'],
        },
        /* A faixa que varre a foto no celular da capa da página do app. */
        '.varredura-ia': {
          background: 'linear-gradient(180deg, transparent, rgba(127, 176, 105, 0) 40%, rgba(127, 176, 105, .45))',
          'border-bottom': '2px solid #7fb069',
        },
        /* Fundo leve no hover (botão do LinkedIn da equipe). */
        '.fundo-realce:hover': {
          background: ['rgba(127, 127, 127, .08)', 'color-mix(in srgb, var(--rf-ink) 6%, transparent)'],
        },
        /* Link sem sublinhado que ganha um traço crescendo no hover. */
        '.traco-hover': {
          'text-decoration': 'none',
          background: 'linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat',
          transition: 'background-size .35s ease',
          'padding-bottom': '1px',
        },
        '.traco-hover:hover, .traco-hover:focus-visible': { 'background-size': '100% 1px' },
        /* Entrada ao rolar: o bloco sobe e se endireita. A página marca a raiz
           com data-revelando (só se a pessoa não pediu menos movimento) e cada
           bloco ganha data-revelado quando aparece na tela. */
        '.revelar': { transition: 'transform 1s cubic-bezier(.2, .7, .2, 1), opacity 1s' },
        '[data-revelando] .revelar:not([data-revelado])': {
          transform: 'perspective(900px) translateY(40px) rotateX(14deg)',
          opacity: '.35',
        },
        /* svh com reserva em vh para navegador que não conhece svh. */
        '.h-cartao-pilha': { height: ['min(58vh, 520px)', 'min(58svh, 520px)'] },
        '.h-cartao-marco': { height: ['70vh', '70svh'] },
        '.min-h-abertura': { 'min-height': ['56vh', '56svh'] },
        /* O trilho do fio do "Role": a cor do texto a 15%. */
        '.fundo-fio': { background: ['rgba(127, 127, 127, .15)', 'color-mix(in srgb, var(--rf-ink) 15%, transparent)'] },
      });
    }),
  ],
};
