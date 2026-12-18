import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Botao, juntar } from '../../components/ui';
import { EMAIL_CONTATO, URL_PAINEL } from '../../config.js';
import { entrar, type ConfigSupabase } from '../../lib/auth.js';
import { ouvirIdioma, traduzir } from '../../lib/idioma.js';
import { ENDERECOS, navegar } from '../../navegacao/rotas';
import { Campo, Escolha, classeCartao, classeCampo, classePrincipal } from '../formulario';
import { Icone, type NomeIcone } from '../secoes/comum';
import { PaginaDoSite } from '../PaginaDoSite';

/* ---------------------------------------------------------------------------
   A porta do painel (/login), no visual novo e no layout da página de
   contato. À esquerda, o que o painel mostra.
   À direita, duas abas:

   - Entrar: e-mail e senha da operação. É o login de verdade, o mesmo de
     dentro do painel (lib/auth.js, Supabase): a sessão fica guardada no
     aparelho e o painel abre já sincronizando, sob o papel da pessoa.
   - Cadastrar: a conta não se cria sozinha, porque cada pessoa precisa de um
     papel na operação, que a equipe define. O cadastro é um pedido: abre o
     programa de e-mail da pessoa com tudo preenchido (e dá para copiar).
--------------------------------------------------------------------------- */

const PAPEIS = [
  'Equipe de território',
  'Verificação ambiental',
  'Representante comunitário',
  'Catador ou família participante',
  'Investidor ou financiador',
  'Empresa ou operador de turismo',
  'Imprensa ou pesquisa',
  'Outro',
];

const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** O projeto do Supabase deste endereço (public/supabase.json). Sem ele, não há login. */
async function lerConfiguracao(): Promise<ConfigSupabase | null> {
  try {
    const r = await fetch('/supabase.json');
    const j = r.ok ? ((await r.json()) as Partial<ConfigSupabase>) : null;
    return j?.url && j.anonKey ? { url: j.url.replace(/\/$/, ''), anonKey: j.anonKey } : null;
  } catch {
    return null;
  }
}

function Entrar() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (!EMAIL_OK.test(email.trim()) || !senha) {
      setErro('Preencha o e-mail e a senha.');
      return;
    }
    setErro('');
    setOcupado(true);
    try {
      const cfg = await lerConfiguracao();
      if (!cfg) {
        setErro('O login ainda não está disponível neste endereço. Use a demonstração.');
        return;
      }
      await entrar(cfg, email.trim(), senha);
      navegar(URL_PAINEL);
    } catch (falha) {
      const f = falha as Error & { semPapel?: boolean };
      if (f.semPapel) setErro('Sua conta ainda não foi liberada. Fale com a equipe.');
      else if (f.message === 'E-mail ou senha não conferem.') setErro(f.message);
      else setErro('Não deu para entrar agora. Tente de novo em instantes.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form noValidate onSubmit={e => void enviar(e)} className="flex flex-col gap-5">
      <Campo id="lg-entrar-email" rotulo="E-mail">
        <input
          id="lg-entrar-email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          className={juntar(classeCampo, 'border-campo-borda')}
        />
      </Campo>
      <Campo id="lg-senha" rotulo="Senha">
        <input
          id="lg-senha"
          type="password"
          autoComplete="current-password"
          required
          value={senha}
          onChange={e => setSenha(e.target.value)}
          className={juntar(classeCampo, 'border-campo-borda')}
        />
      </Campo>
      {erro && (
        <p role="alert" className="m-0 text-pequeno text-erro">
          {erro}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Botao type="submit" disabled={ocupado} className={classePrincipal}>
          {ocupado ? 'Entrando…' : 'Entrar'}
        </Botao>
        {/* Ainda não há troca de senha pelo site: quem esqueceu fala com a equipe. */}
        <a href={ENDERECOS.contato} className="text-pequeno text-mut underline underline-offset-4 hover:text-ink">
          Esqueceu a senha? Fale com a equipe
        </a>
      </div>
    </form>
  );
}

type Pedido = { nome: string; email: string; organizacao: string; papel: string };
type Pronto = { assunto: string; corpo: string; mailto: string };

/** O e-mail do pedido de cadastro, com os rótulos no idioma da página (é a pessoa quem envia). */
function montarPedido(c: Pedido): Pronto {
  const t = traduzir;
  const assunto = `${t('Cadastro no painel')} · ${t(c.papel)}`;
  const corpo = [
    t('Pedido de cadastro no painel do Raízes do Futuro'),
    '',
    `${t('Nome')}: ${c.nome}`,
    `${t('E-mail')}: ${c.email}`,
    `${t('Organização')}: ${c.organizacao || '—'}`,
    `${t('Papel no ciclo')}: ${t(c.papel)}`,
  ].join('\n');
  const mailto = `mailto:${EMAIL_CONTATO}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
  return { assunto, corpo, mailto };
}

function Cadastrar() {
  const [campos, setCampos] = useState<Pedido>({ nome: '', email: '', organizacao: '', papel: PAPEIS[0]! });
  const [erros, setErros] = useState<{ nome?: boolean; email?: boolean }>({});
  const [pronto, setPronto] = useState<Pronto | null>(null);
  const [copia, setCopia] = useState<'copiado' | 'falhou' | null>(null);
  const confirmacao = useRef<HTMLDivElement>(null);
  const nome = useRef<HTMLInputElement>(null);
  const voltouParaEditar = useRef(false);

  /* Ao trocar entre o formulário e a confirmação, o foco vai junto. */
  useEffect(() => {
    if (pronto) confirmacao.current?.focus();
    else if (voltouParaEditar.current) nome.current?.focus();
  }, [pronto]);

  const mudar = (campo: keyof Pedido) => (e: { target: { value: string } }) => {
    setCampos(c => ({ ...c, [campo]: e.target.value }));
    if (campo === 'nome' || campo === 'email') setErros(atual => ({ ...atual, [campo]: false }));
  };

  function enviar(e: FormEvent) {
    e.preventDefault();
    const limpos = {
      ...campos,
      nome: campos.nome.trim(),
      email: campos.email.trim(),
      organizacao: campos.organizacao.trim(),
    };
    const novos = { nome: !limpos.nome, email: !EMAIL_OK.test(limpos.email) };
    setErros(novos);
    if (novos.nome || novos.email) {
      document.getElementById(novos.nome ? 'lg-nome' : 'lg-email')?.focus();
      return;
    }
    const pedido = montarPedido(limpos);
    setCopia(null);
    setPronto(pedido);
    window.location.assign(pedido.mailto);
  }

  async function copiar() {
    if (!pronto) return;
    try {
      await navigator.clipboard.writeText(
        `${traduzir('Enviar para')}: ${EMAIL_CONTATO}\n${traduzir('Assunto')}: ${pronto.assunto}\n\n${pronto.corpo}`,
      );
      setCopia('copiado');
    } catch {
      setCopia('falhou');
    }
  }

  if (pronto) {
    return (
      <div ref={confirmacao} role="status" tabIndex={-1} className="flex flex-col gap-3.5 focus:outline-none">
        <h3 className="m-0 text-balance text-titulo-formulario">Falta só enviar o e-mail</h3>
        <p className="m-0 text-mut">
          Seu e-mail abriu com o pedido preenchido. Quando ele chegar, a equipe libera o seu acesso e avisa você por
          e-mail.
        </p>
        <div className="mt-2 flex flex-wrap gap-2.5">
          <Botao href={pronto.mailto} className={classePrincipal}>
            Abrir no e-mail
          </Botao>
          <Botao variante="contorno" onClick={() => void copiar()}>
            {copia === 'copiado' ? 'Pedido copiado' : 'Copiar pedido'}
          </Botao>
          <Botao
            variante="contorno"
            onClick={() => {
              voltouParaEditar.current = true;
              setPronto(null);
            }}
          >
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
    <form noValidate onSubmit={enviar} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 tablet:grid-cols-2">
        <Campo id="lg-nome" rotulo="Nome" erro={erros.nome} textoDoErro="Diga seu nome.">
          <input
            ref={nome}
            id="lg-nome"
            type="text"
            autoComplete="name"
            required
            value={campos.nome}
            onChange={mudar('nome')}
            aria-invalid={Boolean(erros.nome)}
            aria-describedby={erros.nome ? 'lg-nome-erro' : undefined}
            className={juntar(classeCampo, erros.nome ? 'border-erro' : 'border-campo-borda')}
          />
        </Campo>
        <Campo id="lg-email" rotulo="E-mail" erro={erros.email} textoDoErro="Informe um e-mail válido.">
          <input
            id="lg-email"
            type="email"
            autoComplete="email"
            required
            value={campos.email}
            onChange={mudar('email')}
            aria-invalid={Boolean(erros.email)}
            aria-describedby={erros.email ? 'lg-email-erro' : undefined}
            className={juntar(classeCampo, erros.email ? 'border-erro' : 'border-campo-borda')}
          />
        </Campo>
      </div>
      <Campo id="lg-organizacao" rotulo="Organização">
        <input
          id="lg-organizacao"
          type="text"
          autoComplete="organization"
          value={campos.organizacao}
          onChange={mudar('organizacao')}
          className={juntar(classeCampo, 'border-campo-borda')}
        />
      </Campo>
      <Campo id="lg-papel" rotulo="Seu papel no ciclo">
        <Escolha id="lg-papel" valor={campos.papel} opcoes={PAPEIS} aoMudar={papel => setCampos(c => ({ ...c, papel }))} />
      </Campo>
      <Botao type="submit" className={juntar('self-start', classePrincipal)}>
        Pedir cadastro
      </Botao>
    </form>
  );
}

/** O que o painel mostra, com os mesmos números do resto do site. */
const NO_PAINEL: Array<[NomeIcone, string, string]> = [
  ['confere', 'Coleta validada', 'Cada entrega é conferida pela IA e decidida por uma pessoa.'],
  ['dinheiro', 'Divisão automática', '60% vira renda das famílias, 25% vai para o Fundo Infância e 15% para a operação.'],
  ['cadeado', 'Cofre 2-de-3', 'O bônus de cada criança só sai com duas das três assinaturas.'],
];

const ABAS = [
  ['entrar', 'Entrar'],
  ['cadastrar', 'Cadastrar'],
] as const;

export default function PaginaLogin() {
  const [aba, setAba] = useState<'entrar' | 'cadastrar'>('entrar');

  /* O título da aba, só enquanto a página está aberta, no idioma escolhido. */
  useEffect(() => {
    const antes = document.title;
    const escrever = () => {
      document.title = `${traduzir('Entrar no painel')} · Raízes do Futuro`;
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
        aria-labelledby="lg-titulo"
        className="mx-auto grid max-w-pilha grid-cols-1 items-start gap-colunas-contato px-gutter-pilha pb-5 pt-topo-contato desktop:grid-cols-contato desktop:items-center"
      >
        <div>
          <h1 id="lg-titulo" className="my-5 text-balance text-titulo-contato">
            Painel do projeto
          </h1>
          <p className="mb-7 mt-0 max-w-lead-contato text-mut">
            Veja como a equipe acompanha e coordena a operação, do resíduo até a família.
          </p>
          <ul className="m-0 grid max-w-lead-contato list-none border-0 border-t border-solid border-line p-0">
            {NO_PAINEL.map(([icone, titulo, texto]) => (
              <li key={titulo} className="flex items-start gap-3.5 border-0 border-b border-solid border-line py-4">
                <Icone nome={icone} className="mt-0.5 size-6 flex-none text-broto" />
                <span>
                  <b className="block font-semibold">{titulo}</b>
                  <span className="text-apoio text-mut">{texto}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className={classeCartao}>
          {/* Duas abas: entrar com a conta da operação ou pedir uma. */}
          {/* O fundo escuro é uma peça só, que desliza para a aba escolhida. */}
          <div className="relative mb-7 grid grid-cols-2 rounded-full bg-bg p-1">
            <span
              aria-hidden="true"
              className={juntar(
                'absolute inset-y-1 left-1 w-metade-aba rounded-full bg-ink dark:bg-broto-claro',
                'transition-transform duration-medio ease-saida motion-reduce:transition-none',
                aba === 'cadastrar' && 'translate-x-full',
              )}
            />
            {ABAS.map(([chave, nome]) => (
              <button
                key={chave}
                type="button"
                aria-pressed={aba === chave}
                onClick={() => setAba(chave)}
                className={juntar(
                  'relative min-h-toque cursor-pointer rounded-full border-0 bg-transparent px-4 font-sans text-apoio font-semibold',
                  'transition-colors duration-medio motion-reduce:transition-none',
                  aba === chave ? 'text-bg dark:text-mata' : 'text-mut hover:text-ink',
                  'focus-visible:outline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-broto',
                )}
              >
                {nome}
              </button>
            ))}
          </div>
          <h2 className="sr-only">{aba === 'entrar' ? 'Entrar' : 'Cadastrar'}</h2>
          {aba === 'entrar' ? <Entrar /> : <Cadastrar />}
        </div>
      </section>
    </PaginaDoSite>
  );
}
