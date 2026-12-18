import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from 'react';
import { Botao, juntar } from '../../components/ui';
import { EMAIL_CONTATO, WHATSAPP_CONTATO } from '../../config.js';
import { idiomaAtual, ouvirIdioma, traduzir } from '../../lib/idioma.js';
import { PaginaDoSite } from '../PaginaDoSite';

/* ---------------------------------------------------------------------------
   Contato (/contato), no layout do protótipo: o convite, o e-mail e o
   WhatsApp à esquerda, o formulário num cartão à direita (no celular, um
   embaixo do outro). Pedidos da equipe além do protótipo: o lado esquerdo
   fica parado enquanto o formulário rola, o WhatsApp voltou, e os canais
   mostram só o ícone até passar o mouse.

   O formulário é só nome, e-mail e mensagem (decisão da equipe). Ele não
   envia nada sozinho: abre o programa de e-mail da pessoa com a mensagem
   pronta. Por isso a confirmação diz "Sua mensagem está pronta" (e não
   "recebemos"), e oferece copiar, para quem não tem programa de e-mail
   configurado.
--------------------------------------------------------------------------- */

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Campos = { nome: string; email: string; mensagem: string };
type Erros = Partial<Record<keyof Campos, boolean>>;
type Pronta = { assunto: string; corpo: string; mailto: string };

/** O e-mail pronto, com os rótulos no idioma da página (é a pessoa quem envia). */
function montarMensagem({ nome, email, mensagem }: Campos): Pronta {
  const t = traduzir;
  const assunto = `${t('Contato pelo site')} · ${nome}`;
  const corpo = `${t('Nome')}: ${nome}\n${t('E-mail')}: ${email}\n\n${t('Mensagem')}:\n${mensagem}\n\n${t('Enviado pelo site do Raízes do Futuro.')}`;
  const mailto = `mailto:${EMAIL_CONTATO}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
  return { assunto, corpo, mailto };
}

const classeCampo = juntar(
  'block w-full rounded-sm border border-solid bg-campo px-4 py-3.5 font-sans text-corpo leading-campo text-ink',
  'transition-colors duration-200 placeholder:text-mut',
  'focus:border-broto focus:outline-none focus:ring-4 focus:ring-broto/25',
);

/** O botão principal do formulário: no tema escuro, broto claro, como no protótipo. */
const classePrincipal = 'dark:bg-broto-claro';

const classeCartao =
  'rounded-lg bg-soft p-formulario dark:border dark:border-solid dark:border-borda-formulario dark:bg-formulario-escuro';

function Campo({
  id,
  rotulo,
  erro,
  textoDoErro,
  children,
}: {
  id: string;
  rotulo: string;
  erro?: boolean;
  textoDoErro: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-pequeno font-semibold leading-corpo">
        {rotulo}
      </label>
      {children}
      {erro && (
        <span id={`${id}-erro`} className="mt-1.5 block text-legal leading-corpo text-erro">
          {textoDoErro}
        </span>
      )}
    </div>
  );
}

function Formulario() {
  const [campos, setCampos] = useState<Campos>({ nome: '', email: '', mensagem: '' });
  const [erros, setErros] = useState<Erros>({});
  const [pronta, setPronta] = useState<Pronta | null>(null);
  const [copia, setCopia] = useState<'copiada' | 'falhou' | null>(null);
  const confirmacao = useRef<HTMLDivElement>(null);
  const nome = useRef<HTMLInputElement>(null);
  const voltouParaEditar = useRef(false);
  /* O tradutor da página não mexe em nada dentro de <textarea> (para não
     traduzir o que a pessoa escreve), então o texto de exemplo da mensagem é
     traduzido aqui, e volta a ser quando o idioma muda. */
  useSyncExternalStore(ouvirIdioma, idiomaAtual, () => 'pt' as const);

  /* Ao trocar entre o formulário e a confirmação, o foco vai junto (o leitor
     de tela anuncia a confirmação; "Editar" volta para o nome). */
  useEffect(() => {
    if (pronta) confirmacao.current?.focus();
    else if (voltouParaEditar.current) nome.current?.focus();
  }, [pronta]);

  const mudar = (campo: keyof Campos) => (e: { target: { value: string } }) => {
    setCampos(c => ({ ...c, [campo]: e.target.value }));
    setErros(atual => ({ ...atual, [campo]: false }));
  };

  function enviar(e: FormEvent) {
    e.preventDefault();
    const limpos = { nome: campos.nome.trim(), email: campos.email.trim(), mensagem: campos.mensagem.trim() };
    const novos: Erros = {
      nome: !limpos.nome,
      email: !EMAIL_OK.test(limpos.email),
      mensagem: !limpos.mensagem,
    };
    setErros(novos);
    const primeiro = (['nome', 'email', 'mensagem'] as const).find(c => novos[c]);
    if (primeiro) {
      document.getElementById(`ct-${primeiro}`)?.focus();
      return;
    }
    const mensagem = montarMensagem(limpos);
    setCopia(null);
    setPronta(mensagem);
    window.location.assign(mensagem.mailto);
  }

  async function copiar() {
    if (!pronta) return;
    try {
      await navigator.clipboard.writeText(
        `${traduzir('Enviar para')}: ${EMAIL_CONTATO}\n${traduzir('Assunto')}: ${pronta.assunto}\n\n${pronta.corpo}`,
      );
      setCopia('copiada');
    } catch {
      setCopia('falhou');
    }
  }

  function editar() {
    voltouParaEditar.current = true;
    setPronta(null);
  }

  if (pronta) {
    return (
      <div ref={confirmacao} role="status" tabIndex={-1} className={juntar(classeCartao, 'flex flex-col gap-3.5 focus:outline-none')}>
        <h2 className="m-0 text-balance text-titulo-formulario">Sua mensagem está pronta</h2>
        <p className="m-0 text-mut">Abrimos seu aplicativo de e-mail com tudo preenchido. É só enviar por lá.</p>
        <p className="m-0 text-mut">Se ele não abriu, copie a mensagem e envie para o nosso e-mail.</p>
        <div className="mt-2 flex flex-wrap gap-2.5">
          <Botao href={pronta.mailto} className={classePrincipal}>
            Abrir no e-mail
          </Botao>
          <Botao variante="contorno" onClick={() => void copiar()}>
            {copia === 'copiada' ? 'Mensagem copiada' : 'Copiar mensagem'}
          </Botao>
          <Botao variante="contorno" onClick={editar}>
            Editar
          </Botao>
        </div>
        {copia === 'falhou' && (
          <p className="m-0 text-legal leading-corpo text-mut">{`Não deu para copiar. Envie direto para ${EMAIL_CONTATO}.`}</p>
        )}
      </div>
    );
  }

  return (
    <form noValidate onSubmit={enviar} className={juntar(classeCartao, 'flex flex-col gap-5')}>
      <Campo id="ct-nome" rotulo="Nome" erro={erros.nome} textoDoErro="Diga seu nome.">
        <input
          ref={nome}
          id="ct-nome"
          type="text"
          autoComplete="name"
          required
          value={campos.nome}
          onChange={mudar('nome')}
          aria-invalid={Boolean(erros.nome)}
          aria-describedby={erros.nome ? 'ct-nome-erro' : undefined}
          className={juntar(classeCampo, erros.nome ? 'border-erro' : 'border-campo-borda')}
        />
      </Campo>
      <Campo id="ct-email" rotulo="E-mail" erro={erros.email} textoDoErro="Informe um e-mail válido.">
        <input
          id="ct-email"
          type="email"
          autoComplete="email"
          required
          value={campos.email}
          onChange={mudar('email')}
          aria-invalid={Boolean(erros.email)}
          aria-describedby={erros.email ? 'ct-email-erro' : undefined}
          className={juntar(classeCampo, erros.email ? 'border-erro' : 'border-campo-borda')}
        />
      </Campo>
      <Campo id="ct-mensagem" rotulo="Mensagem" erro={erros.mensagem} textoDoErro="Escreva sua mensagem.">
        <textarea
          id="ct-mensagem"
          required
          placeholder={traduzir('Conte quem você é e por que quer falar com a gente')}
          value={campos.mensagem}
          onChange={mudar('mensagem')}
          aria-invalid={Boolean(erros.mensagem)}
          aria-describedby={erros.mensagem ? 'ct-mensagem-erro' : undefined}
          className={juntar(classeCampo, 'mb-2 min-h-mensagem resize-y', erros.mensagem ? 'border-erro' : 'border-campo-borda')}
        />
      </Campo>
      {/* O mb-2 da mensagem repete a folga que o navegador deixa embaixo de um <textarea> no protótipo. */}
      <Botao type="submit" className={juntar('self-start', classePrincipal)}>
        Enviar mensagem
      </Botao>
    </form>
  );
}

/* Ícones de traço fino. E-mail: o do Lucide (ISC), o mesmo do rodapé.
   WhatsApp: o "brand-whatsapp" do Tabler Icons (MIT), no mesmo traço. */
const ICONE_EMAIL = (
  <>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </>
);
const ICONE_WHATSAPP = (
  <>
    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
  </>
);

/** Um canal de contato: o ícone num círculo e, ao lado, o texto.
    Com mouse e tela larga, os canais ficam lado a lado só com o ícone; o texto
    abre para o lado ao passar o mouse (ou ao chegar pelo teclado) e o círculo
    vira uma pílula. No toque, onde não existe "passar o mouse", e em tela mais
    estreita, o texto aparece sempre, um canal embaixo do outro. Recolhido, o
    texto continua lá para o leitor de tela: é o nome do link. */
function Canal({
  href,
  icone,
  novaAba,
  aberto,
  aoEntrar,
  children,
}: {
  href: string;
  icone: ReactNode;
  novaAba?: boolean;
  aberto: boolean;
  aoEntrar: () => void;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      {...(novaAba ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      onMouseEnter={aoEntrar}
      className={juntar(
        'group flex max-w-full items-center rounded-full text-email-contato text-ink no-underline',
        'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-broto',
        'canais:transition-colors canais:duration-rapido canais:focus-visible:bg-soft dark:canais:focus-visible:bg-formulario-escuro',
        aberto && 'canais:bg-soft dark:canais:bg-formulario-escuro',
      )}
    >
      {/* O círculo é uma camada à parte: com o espaço no próprio <svg>, o navegador cortava as bordas do desenho. */}
      <span className="grid size-10 flex-none place-items-center rounded-full bg-soft dark:bg-formulario-escuro dark:text-broto-claro">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-5.5"
        >
          {icone}
        </svg>
      </span>
      <span
        className={juntar(
          'grid min-w-0',
          'canais:transition-colunas canais:duration-medio canais:ease-saida canais:motion-reduce:transition-none',
          aberto ? 'canais:grid-cols-aberto canais:opacity-100' : 'canais:grid-cols-fechado canais:opacity-0',
          'canais:group-focus-visible:grid-cols-aberto canais:group-focus-visible:opacity-100',
        )}
      >
        {/* O espaço fica na camada de dentro: recolhido, quem tem largura zero é a de fora. */}
        <span className="min-w-0 overflow-hidden">
          <span className="block break-words pl-3 canais:whitespace-nowrap canais:pr-4">{children}</span>
        </span>
      </span>
      {novaAba && <span className="sr-only"> (abre em nova aba)</span>}
    </a>
  );
}

function Canais() {
  /* A mensagem que já vem escrita no WhatsApp segue o idioma da página. */
  useSyncExternalStore(ouvirIdioma, idiomaAtual, () => 'pt' as const);
  const whatsapp = `https://wa.me/${WHATSAPP_CONTATO}?text=${encodeURIComponent(traduzir('Olá! Vim pelo site do Raízes do Futuro.'))}`;
  /* Qual canal está aberto. Ele só fecha quando o mouse entra no outro ou sai
     da fileira, e não ao sair dele: assim, quando um fecha e o outro desliza
     para o lado, o outro não foge do mouse. O WhatsApp vem primeiro porque o
     e-mail aberto é comprido: no fim da fileira, ele não empurra ninguém. */
  const [aberto, setAberto] = useState<'whatsapp' | 'email' | null>(null);
  return (
    <div
      onMouseLeave={() => setAberto(null)}
      className="flex w-fit max-w-full flex-col items-start gap-3 canais:flex-row canais:items-center"
    >
      <Canal href={whatsapp} icone={ICONE_WHATSAPP} novaAba aberto={aberto === 'whatsapp'} aoEntrar={() => setAberto('whatsapp')}>
        Mais rápido pelo WhatsApp
      </Canal>
      <Canal href={`mailto:${EMAIL_CONTATO}`} icone={ICONE_EMAIL} aberto={aberto === 'email'} aoEntrar={() => setAberto('email')}>
        {EMAIL_CONTATO}
      </Canal>
    </div>
  );
}

export default function PaginaContato() {
  /* O título da aba, só enquanto a página está aberta, no idioma escolhido. */
  useEffect(() => {
    const antes = document.title;
    const escrever = () => {
      document.title = `${traduzir('Contato')} · Raízes do Futuro`;
    };
    escrever();
    const parar = ouvirIdioma(escrever);
    return () => {
      parar();
      document.title = antes;
    };
  }, []);

  return (
    <PaginaDoSite>
      <section
        aria-labelledby="ct-titulo"
        className="mx-auto grid max-w-pilha grid-cols-1 items-start gap-colunas-contato px-gutter-pilha pb-5 pt-topo-contato desktop:grid-cols-contato"
      >
        {/* Em tela grande, este lado fica parado na mesma altura em que começa e só o formulário rola. */}
        <div className="contato-fixo:sticky contato-fixo:top-topo-contato">
          <h1 id="ct-titulo" className="my-5 text-balance text-titulo-contato">
            Vamos conversar
          </h1>
          <p className="mb-8 mt-0 max-w-lead-contato text-mut">
            Quer investir, comprar o Relatório de Circularidade ou levar o projeto para a sua comunidade? Conte o que
            você precisa. A equipe responde por e-mail ou pelo WhatsApp.
          </p>
          <Canais />
        </div>
        <Formulario />
      </section>
    </PaginaDoSite>
  );
}
