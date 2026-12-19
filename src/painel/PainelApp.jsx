import { codigoDoRastreio, ENDERECOS, modoDoPainel, paginaDe } from '../navegacao/rotas';
import { traduzir } from '../lib/idioma.js';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { StoreProvider, useStore, fmt, trunc, signatarioPor } from '../estado/store.jsx';
import * as auth from '../lib/auth.js';
import * as nuvem from '../lib/nuvem.js';
import { IdiomaProvider, useIdioma } from '../lib/i18n.jsx';
import { SeletorIdioma } from '../componentes/SeletorIdioma.jsx';
import { ToastProvider, useToast } from '../componentes/ui.jsx';
import { DemoProvider, DemoNarrador } from '../componentes/demo.jsx';
import { TourPainel, tourVisto, encerrarTour, alvoDoPasso } from '../componentes/tour.jsx';
import { Icon, SpriteIcones } from './ui/Icones';
import { SeletorTema } from './ui/SeletorTema';
import { CamadaDeDicas } from './ui/Dica';
import { NavEtapa } from './ui/TelaCabecalho';
import '../estilos/styles.css';
import '../estilos/estilos-rastreio.css'; // rastreio do produto, em arquivo proprio
/* Os tokens entram DEPOIS da folha antiga, de proposito. As variaveis em si
   resolvem na hora do uso, entao a ordem nao as afeta; o que precisa vir por
   ultimo e a regra de `body`, que pinta o fundo do tema por cima do fundo fixo
   que o styles.css do MVP declara. Quando a folha antiga for podada, no fim da
   migracao, esta linha pode subir para o topo. */
import '../styles/tokens.css';
import './ui/painel.css'; // os primitivos: as telas novas não passam por primitivos.jsx
import './ui/conferencia.css'; // a Conferência da IA no estilo do site, só dentro do painel
import './ui/shell.css';

/* ---------------------------------------------------------------------------
   O painel da operação e as duas telas públicas que dependem do mesmo estado.

   Este arquivo existe por um motivo de carregamento, não de organização: a
   landing e a porta do painel moram no mesmo bundle, e enquanto o painel era
   importado direto pelo `App`, quem abria a página de apresentação no celular
   baixava e interpretava a operação inteira — reducer, sincronização, nuvem,
   nove telas — antes de ler a primeira linha. Aqui dentro, tudo isso vira um
   pedaço separado que só é buscado quando alguém entra numa rota do painel.

   Por isso o `StoreProvider` também mudou de lugar: ele saiu do `main.jsx`,
   onde envolvia até a landing (que não usa estado nenhum), e passou a envolver
   só as rotas que de fato leem o estado da operação.
--------------------------------------------------------------------------- */

/* Dentro do pedaço do painel, cada tela é ainda um pedaço próprio: quem entra
   para ver o Dashboard não precisa do Cadastro nem do App da Família junto. */
const VisaoGeral = lazy(() => import('../views/VisaoGeral.jsx'));
const Trilha = lazy(() => import('../views/Trilha.jsx'));
const Coleta = lazy(() => import('../views/Coleta.jsx'));
const Validacao = lazy(() => import('../views/Validacao.jsx'));
/* Do módulo de Validação de Coleta. É TSX no meio do JSX, e o Vite não se
   incomoda: o que muda é só o carregador. Mora em src/validacao/ porque também
   é servido como página própria (revisao.html), para a coordenação que prefere
   abrir direto. Ver docs/VALIDACAO.md. */
const Conferencia = lazy(() => import('../validacao/revisao/PainelRevisao.tsx'));
const Mercado = lazy(() => import('../views/Mercado.jsx'));
const Fundo = lazy(() => import('../views/Fundo.jsx'));
const Carteira = lazy(() => import('../views/Carteira.jsx'));
const Cadastro = lazy(() => import('../views/Cadastro.jsx'));
const PaginaFamilia = lazy(() => import('../views/PaginaFamilia.jsx'));
const PaginaRastreio = lazy(() => import('../views/Rastreio.jsx'));
/* Só do modo real: contam o que está na base, sem nada de exemplo. */
const VisaoGeralReal = lazy(() => import('../views/VisaoGeralReal.jsx'));
const TrilhaReal = lazy(() => import('../views/TrilhaReal.jsx'));
const PedidosFamilias = lazy(() => import('../views/PedidosFamilias.jsx'));

/** O que aparece no lugar de uma tela enquanto o pedaço dela chega. */
function Carregando() {
  return <p className="mini" style={{ padding: '28px 4px' }}>Carregando…</p>;
}

/* ---------------------------------------------------------------------------
   O menu do redesign: oito telas em quatro grupos, na ordem do ciclo.

   "Famílias e carteiras" reúne três telas que já existiam (Cadastro, Família
   na visão do agente e App da Família) em subabas. Os ids antigos continuam
   valendo em `setTab` (o tour, a busca, as notificações e o modo demo usam
   'carteira' e 'familia'), e a tela ativa do menu é deduzida deles.

   O `id` da Visão geral continua 'dashboard' porque é por ele que o seletor de
   idioma sabe que a tela tem versão em inglês.
--------------------------------------------------------------------------- */
const TELAS = [
  { id: 'dashboard', icone: 'home', rotulo: 'Visão geral', grupo: 'Visão geral' },
  { id: 'trilha', icone: 'trilha', rotulo: 'Trilha de prova', grupo: 'Visão geral' },
  { id: 'coleta', icone: 'bag', rotulo: 'Coleta', grupo: 'Operação' },
  { id: 'conferencia', icone: 'ia', rotulo: 'Conferência da IA', grupo: 'Operação' },
  { id: 'validacao', icone: 'pessoas', rotulo: 'Validação', grupo: 'Operação' },
  { id: 'mercado', icone: 'mercado', rotulo: 'Mercado', grupo: 'Operação' },
  { id: 'fundo', icone: 'cofre', rotulo: 'Cofre 2-de-3', grupo: 'Governança' },
  { id: 'familias', icone: 'casa', rotulo: 'Famílias e carteiras', grupo: 'Famílias' },
];

/* O modo real ganha a tela do que chega do app Raízes Família. */
const TELAS_REAL = [
  ...TELAS,
  { id: 'pedidos', icone: 'lista', rotulo: 'Pedidos e pesquisa', grupo: 'Famílias' },
];
const telasDo = modo => (modo === 'real' ? TELAS_REAL : TELAS);

/** As subabas de "Famílias e carteiras". */
const SUBABAS = [
  ['cadastro', 'Cadastro'],
  ['carteira', 'Família (operação)'],
  ['familia', 'App da Família'],
];
const ehSubaba = tab => SUBABAS.some(([id]) => id === tab);
/* "App da Família" é a simulação do celular da família: no modo real, o app
   de verdade é o Raízes Família, e a subaba sai. */
const subabasDo = modo => (modo === 'real' ? SUBABAS.filter(([id]) => id !== 'familia') : SUBABAS);
/** A tela do menu que corresponde a uma aba (as subabas caem em Famílias). */
const telaDe = tab => (ehSubaba(tab) ? 'familias' : tab);

/**
 * O que está parado esperando alguém, por tela. Só com número que o store sabe contar: contador inventado seria ruído.
 */
function usePendencias() {
  const { state } = useStore();
  return useMemo(() => {
    const cond = state.familias.flatMap(f => f.condicoes || []);
    return {
      validacao:
        state.coletas.filter(c => c.status === 'pendente').length +
        cond.filter(c => c.status === 'pendente' || c.status === 'validada-aguardando').length,
      fundo: state.propostas.filter(p => p.status === 'aguardando').length,
    };
  }, [state]);
}

/** Anuncia cada nova transação registrada na rede simulada. */
function AvisosDeRede() {
  const { state } = useStore();
  const toast = useToast();
  const nRef = useRef(state.transacoes.length);

  useEffect(() => {
    const n = state.transacoes.length;
    if (n > nRef.current) {
      const tx = state.transacoes[n - 1];
      toast(`Transação registrada no slot ${tx.slot} · ${tx.tipo}`, 'info', 2800);
    }
    nRef.current = n;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.transacoes.length]);

  return null;
}

/* ------------------------------------------------------ busca global ---- */
/**
 * Busca de verdade, não enfeite de cabeçalho: varre coleta, família, peça
 * vendida e transação, e cada resultado leva à aba onde aquilo vive. Um campo
 * de busca decorativo seria pior do que campo nenhum — promete e não entrega.
 */
function BuscaGlobal({ setTab }) {
  const { state } = useStore();
  const [q, setQ] = useState('');
  const [aberta, setAberta] = useState(false);
  const caixa = useRef(null);

  useEffect(() => {
    const fora = e => { if (caixa.current && !caixa.current.contains(e.target)) setAberta(false); };
    document.addEventListener('mousedown', fora);
    return () => document.removeEventListener('mousedown', fora);
  }, []);

  const achados = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (t.length < 2) return [];
    const bate = s => String(s ?? '').toLowerCase().includes(t);
    const r = [];
    for (const c of state.coletas) {
      if (bate(c.coletor) || bate(c.local) || bate(c.material)) {
        r.push({ tab: 'coleta', ico: 'scan', tit: `${c.material} · ${c.kg} kg`, sub: `${c.coletor} · ${c.local}` });
      }
    }
    for (const f of state.familias) {
      if (bate(f.resp) || bate(f.codigo) || (f.condicoes || []).some(c => bate(c.tipo))) {
        r.push({ tab: 'carteira', ico: 'guide', tit: f.resp, sub: `${f.criancas} criança(s) · saldo ${fmt(f.saldo)}` });
      }
    }
    for (const v of state.vendas) {
      if (bate(v.descricao) || bate(v.comprador) || bate(v.rastreio)) {
        r.push({ tab: 'mercado', ico: 'coin', tit: v.descricao, sub: `${v.comprador} · ${fmt(v.valor)}` });
      }
    }
    for (const tx of [...state.transacoes].reverse()) {
      if (bate(tx.desc) || bate(tx.tipo) || bate(tx.signature)) {
        r.push({ tab: 'fundo', ico: 'shield', tit: tx.desc, sub: `slot ${tx.slot} · ${trunc(tx.signature, 10)}` });
      }
    }
    return r.slice(0, 8);
  }, [q, state]);

  return (
    <div className="busca-global" ref={caixa}>
      <Icon name="search" className="busca-ico" />
      <input
        type="search" className="busca-campo" value={q} placeholder="Buscar coleta, família, peça ou transação…"
        aria-label="Busca global"
        onChange={e => { setQ(e.target.value); setAberta(true); }}
        onFocus={() => setAberta(true)} />
      {aberta && q.trim().length >= 2 && (
        <div className="busca-resultados">
          {achados.length === 0 && <p className="busca-nada">Nada encontrado para “{q.trim()}”.</p>}
          {achados.map((a, i) => (
            <button key={i} className="busca-item" onClick={() => { setTab(a.tab); setAberta(false); setQ(''); }}>
              <Icon name={a.ico} className="busca-item-ico" />
              <span className="busca-item-txt"><b>{a.tit}</b><small>{a.sub}</small></span>
              <span className="busca-item-ir">abrir<Icon name="right" className="sm" /></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------- avisos ------- */
/**
 * Sino de notificações contando o que de fato está parado esperando alguém:
 * coleta sem validar, condição validada esperando o cofre, proposta sem as
 * duas assinaturas. Contador inventado seria ruído.
 */
function Notificacoes({ setTab }) {
  const { state, recusadas, listaRecusadas } = useStore();
  const [aberto, setAberto] = useState(false);

  const itens = useMemo(() => {
    const l = [];
    /* PRIMEIRO da lista: operação que o servidor recusou em definitivo. Ela saiu
       da fila para não travar o resto (ver escoarFila), e por isso alguém tem de
       ficar sabendo — recusa que desaparece em silêncio é dado perdido sem
       ninguém notar. */
    if (recusadas > 0) {
      const ultima = (listaRecusadas?.() || []).slice(-1)[0];
      l.push({
        tab: 'fundo', cor: 'atencao',
        tit: `${recusadas} operação(ões) recusadas pelo servidor`,
        sub: ultima ? String(ultima.motivo).slice(0, 90) : 'não serão reenviadas, veja Configurações',
      });
    }
    const cts = (state.contestacoes || []).filter(c => c.status === 'aberta');
    if (cts.length) {
      l.push({
        tab: 'validacao', cor: 'atencao',
        tit: `${cts.length} contestação(ões) de família em aberto`,
        sub: 'a família está esperando resposta',
      });
    }
    const coletasPend = state.coletas.filter(c => c.status === 'pendente').length;
    if (coletasPend) l.push({ tab: 'validacao', cor: 'atencao', tit: `${coletasPend} coleta(s) aguardando validação`, sub: 'Equipe de território' });
    const cond = state.familias.flatMap(f => (f.condicoes || []).map(c => ({ ...c, f })));
    const aguardando = cond.filter(c => c.status === 'validada-aguardando').length;
    if (aguardando) l.push({ tab: 'validacao', cor: 'atencao', tit: `${aguardando} condição(ões) validada(s) sem repasse`, sub: 'precisa de proposta no cofre' });
    const props = state.propostas.filter(p => p.status === 'aguardando');
    for (const p of props) {
      l.push({ tab: 'fundo', cor: 'info', tit: `Proposta #${p.id} com ${p.assinaturas.length}/2 assinaturas`, sub: `${fmt(p.valor)}, falta assinar` });
    }
    const pend = cond.filter(c => c.status === 'pendente').length;
    if (pend) l.push({ tab: 'carteira', cor: 'neutro', tit: `${pend} compromisso(s) sem evidência`, sub: 'agente de campo' });
    return l;
  }, [state, recusadas, listaRecusadas]);

  return (
    <div className="sino-wrap">
      <button className="sino" aria-label={`Notificações (${itens.length})`} onClick={() => setAberto(a => !a)}>
        <Icon name="bell" />{itens.length > 0 && <i className="sino-conta">{itens.length}</i>}
      </button>
      {aberto && (
        <div className="sino-painel">
          <div className="sino-topo"><b>Pendências</b><span className="mini">{itens.length} em aberto</span></div>
          {itens.length === 0 && <p className="busca-nada">Nada pendente. Ciclo em dia.</p>}
          {itens.map((it, i) => (
            <button key={i} className="sino-item" onClick={() => { setTab(it.tab); setAberto(false); }}>
              <i className={'luz ' + it.cor} />
              <span className="busca-item-txt"><b>{it.tit}</b><small>{it.sub}</small></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------- perfil ------- */
/**
 * Perfil e sessão da operação.
 *
 * Só aparece com sessão: aí o painel sincroniza sob o papel da pessoa
 * (coletor, validador, gestor) e o perfil mostra quem é e o botão de sair.
 * Sem sessão o painel roda local e o topo não mostra nada (etapa 8c): a
 * entrada da equipe é a página /login do site, que guarda a sessão que o
 * painel lê aqui.
 *
 * Não existe login de família aqui: a família usa o app dela com PIN e não tem
 * conta. Ver src/lib/auth.js.
 */
function Perfil() {
  const [aberto, setAberto] = useState(false);
  const [sessao, setSessao] = useState(() => auth.atual());
  const toast = useToast();

  useEffect(() => auth.aoMudar(setSessao), []);

  const papel = sessao?.papel;
  const iniciais = (papel?.nome || sessao?.usuario?.email || 'operação')
    .split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('');

  const sair = async () => {
    await auth.sair(await nuvem.configurar());
    toast('Sessão encerrada. O app continua funcionando local.', 'info');
    setAberto(false);
  };

  if (!papel) return null;

  return (
    <div className="perfil-wrap">
      <button className="perfil" onClick={() => setAberto(a => !a)}>
        <span className="perfil-av">{iniciais}</span>
        <span className="perfil-txt">
          <b>{papel.nome}</b>
          <small>{`${papel.papel} · ${papel.organizacao || 'operação'}`}</small>
        </span>
        <Icon name="right" className="perfil-seta sm" />
      </button>
      {aberto && (
        <div className="perfil-painel">
            <div className="perfil-linha"><span>Pessoa</span><b>{papel.nome}</b></div>
            <div className="perfil-linha"><span>E-mail</span><b className="hash">{sessao.usuario?.email}</b></div>
            <div className="perfil-linha"><span>Papel</span><b>{papel.papel}</b></div>
            <div className="perfil-linha"><span>Organização</span><b>{papel.organizacao || 'não informada'}</b></div>
            <div className="perfil-linha">
              <span>Assina no cofre</span>
              <b>{papel.signatario ? `sim, como ${signatarioPor(papel.signatario)?.nome || papel.signatario}` : 'não'}</b>
            </div>
            <p className="perfil-nota" style={{ marginTop: 11 }}>
              A base só aceita a sua assinatura em nome de <b>{signatarioPor(papel.signatario)?.nome || papel.signatario || 'nenhum signatário'}</b>.
              Por isso o 2-de-3 exige duas pessoas de verdade.
            </p>
            <button className="acao sec bloco" onClick={sair}>Sair da sessão</button>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------- idioma ------- */
/* PT · EN · ES: o painel inteiro tem os três idiomas (ver lib/idioma.js). */

/* Navegação sequencial da jornada, no rodapé de cada tela. A ordem de TELAS é
   a ordem do ciclo, então "anterior" e "próxima" são a etapa de fato. */
function NavJornada({ tab, setTab, telas }) {
  const { t } = useIdioma();
  const i = telas.findIndex(x => x.id === telaDe(tab));
  const comoEtapa = e => (e ? { id: e.id, titulo: t(e.rotulo) } : null);
  return (
    <NavEtapa
      anterior={comoEtapa(telas[i - 1])}
      proxima={comoEtapa(telas[i + 1])}
      aoIr={id => setTab(id === 'familias' ? 'cadastro' : id)}
    />
  );
}

/* ------------------------------------------------------------- modos ---- */
/**
 * A faixa no topo que diz, sempre, em que modo o painel está. Sem ela, quem
 * apresenta o exemplo pode achar que está no real, e vice-versa.
 */
function FaixaDoModo({ real, base }) {
  if (!real) {
    return (
      <div className="pn-faixa-modo teste" role="status">
        <b>Modo teste</b>
        <span>Dados de exemplo, só neste navegador. Nada daqui vai para a base.</span>
        <a href={ENDERECOS.painel}>Abrir o painel real</a>
      </div>
    );
  }
  const hora = iso => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const texto = {
    carregando: 'Buscando os dados na base…',
    ok: base.quando ? `Dados da base, atualizados às ${hora(base.quando)}.` : 'Dados da base.',
    erro: `Não deu para ler a base agora. Mostrando o que este navegador já tinha. (${base.mensagem || ''})`,
    'sem-projeto': 'Este site não tem a base configurada (supabase.json). Nada real para mostrar.',
    'sem-sessao': 'Sua sessão terminou. Entre de novo para ver os dados reais.',
  }[base?.situacao] || '';
  return (
    <div className={'pn-faixa-modo real' + (base?.situacao === 'erro' || base?.situacao === 'sem-projeto' ? ' alerta' : '')} role="status">
      <b>Modo real</b>
      <span>{texto}</span>
      <a href={ENDERECOS.painelTeste}>Abrir o modo teste</a>
    </div>
  );
}

/** No modo real, a tela sem dado diz que está vazia por não ter dado, não por erro. */
const VAZIO_POR_TELA = {
  coleta: s => s.coletas.length === 0 && 'Nenhuma coleta na base ainda. As coletas chegam do app Raízes Família, registradas pela família ou pela equipe.',
  validacao: s => s.coletas.length === 0 && s.familias.length === 0 && 'Nada para validar ainda: nenhuma coleta e nenhuma família na base.',
  mercado: s => s.vendas.length === 0 && 'Ainda sem vendas reais. Quando a primeira for registrada, a divisão 60/25/15 aparece aqui.',
  fundo: s => s.propostas.length === 0 && 'Ainda sem propostas no cofre. Elas nascem quando uma comprovação de criança é validada.',
  cadastro: s => s.familias.length === 0 && 'Nenhuma família na base ainda. Cadastre aqui, com o termo, ou pelo modo agente do app Raízes Família.',
  carteira: s => s.familias.length === 0 && 'Nenhuma família na base ainda.',
};

function AvisoSemDados({ tab }) {
  const { state, base } = useStore();
  if (base?.situacao === 'carregando') return null;
  const texto = VAZIO_POR_TELA[tab]?.(state);
  if (!texto) return null;
  return (
    <div className="pn-sem-dados" role="note">
      <b>Ainda sem dados reais.</b> {texto}
    </div>
  );
}

/**
 * A porta do modo real: só entra quem tem sessão com papel. Sem sessão, o
 * painel real não teria nada para mostrar (a base só responde a quem entrou), e
 * mostrar um painel vazio pareceria "não há nada", que é mentira.
 */
function PortaDoReal({ children }) {
  const [sessao, setSessao] = useState(() => auth.atual());
  useEffect(() => auth.aoMudar(setSessao), []);
  if (sessao?.refresh_token && sessao?.papel) return children;

  const semPapel = Boolean(sessao?.refresh_token);
  return (
    <div className="painel-raizes porta-real">
      <div className="porta-real-cartao">
        <img className="porta-real-logo" src="/brand/logos/SVG/raizes-simbolo-positivo.svg" alt="" />
        <h1>Painel da operação</h1>
        {semPapel ? (
          <p>
            Você entrou, mas o seu usuário ainda não tem papel na operação (coletor, validador ou gestor).
            Peça à coordenação para liberar o seu acesso.
          </p>
        ) : (
          <p>
            O painel real mostra o que as famílias e a equipe enviaram pelo app Raízes Família.
            Para ver, entre com o seu e-mail da equipe.
          </p>
        )}
        <div className="porta-real-acoes">
          {!semPapel && <a className="pn-btn" href={ENDERECOS.login}>Entrar</a>}
          <a className="pn-btn ghost" href={ENDERECOS.painelTeste}>Ver o modo teste, com dados de exemplo</a>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ painel ---- */
const CHAVE_MENU_RECOLHIDO = 'rf-menu-recolhido';

function Painel({ tab, setTab }) {
  const { state, dispatch, modo, base, recusadas: recusadasApp, listaRecusadas: listaRecusadasApp } = useStore();
  const real = modo === 'real';
  const telas = telasDo(modo);
  const subabas = subabasDo(modo);
  const { t } = useIdioma();
  const toast = useToast();
  /* O tour e o modo guiado mexem nos dados para mostrar o ciclo: só no teste. */
  const [tourAberto, setTourAberto] = useState(() => !real && !tourVisto());
  const [tourIdx, setTourIdx] = useState(0);
  const [gravando, setGravando] = useState(false);
  const [menuAberto, setMenuAberto] = useState(false);
  /* No celular, idioma, tema e "Como funciona" ficam num menu "⋯" para o topo
     caber numa linha só. Fecha ao tocar fora, com Esc e ao trocar de tela. */
  const [maisAberto, setMaisAberto] = useState(false);
  const maisRef = useRef(null);
  useEffect(() => {
    if (!maisAberto) return undefined;
    const fora = e => { if (maisRef.current && !maisRef.current.contains(e.target)) setMaisAberto(false); };
    const esc = e => { if (e.key === 'Escape') setMaisAberto(false); };
    document.addEventListener('pointerdown', fora);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', fora);
      document.removeEventListener('keydown', esc);
    };
  }, [maisAberto]);
  /* Menu lateral recolhido (só ícones), lembrado entre visitas. Vale no
     computador; no celular o menu já é uma gaveta. */
  const [recolhido, setRecolhido] = useState(() => {
    try { return localStorage.getItem(CHAVE_MENU_RECOLHIDO) === '1'; } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem(CHAVE_MENU_RECOLHIDO, recolhido ? '1' : '0'); } catch { /* navegador sem armazenamento */ }
  }, [recolhido]);

  // trocar de etapa sempre começa do topo da tela
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); setMenuAberto(false); setMaisAberto(false); }, [tab]);

  // modo gravação: esconde tudo que denuncia a simulação (para gravar o pitch)
  useEffect(() => {
    document.body.classList.toggle('gravando', gravando);
    return () => document.body.classList.remove('gravando');
  }, [gravando]);

  const ligarGravacao = () => {
    setGravando(true);
    setTourAberto(false);
    toast('Modo gravação ligado: controles de simulação ocultos', 'info');
  };

  const fecharTour = persistir => {
    encerrarTour(persistir);
    setTourAberto(false);
    setTourIdx(0);
  };

  const alvo = tourAberto ? alvoDoPasso(tourIdx) : null;

  const resetar = () => {
    if (confirm(traduzir('Restaurar dados iniciais da demo?'))) {
      dispatch({ type: 'RESET' });
      toast('Demo restaurada ao estado inicial', 'info');
    }
  };

  /* exportar: baixa o estado como JSON. É o que uma auditoria pediria — e
     funciona offline, sem servidor. */
  const exportar = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `raizes-do-futuro-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('Dados exportados em JSON', 'info');
  };

  const pendencias = usePendencias();
  const irPara = id => setTab(id === 'familias' ? 'cadastro' : id);

  const grupos = [];
  for (const tela of telas) {
    const g = grupos.find(x => x.nome === tela.grupo);
    (g || (grupos.push({ nome: tela.grupo, itens: [] }), grupos[grupos.length - 1])).itens.push(tela);
  }
  const telaAtual = telas.find(x => x.id === telaDe(tab)) || telas[0];

  return (
    <div className={'painel-raizes pn-app' + (menuAberto ? ' menu-aberto' : '') + (recolhido ? ' menu-recolhido' : '')}>
      <SpriteIcones />
      <aside className="pn-rail">
        <div className="pn-brand">
          {/* O símbolo da marca, na versão de cada fundo: o CSS mostra uma só (shell.css). */}
          <span className="pn-seal" aria-hidden="true">
            <img className="pn-logo-claro" src="/brand/logos/SVG/raizes-simbolo-positivo.svg" alt="" />
            <img className="pn-logo-escuro" src="/brand/logos/SVG/raizes-simbolo-negativo.svg" alt="" />
          </span>
          <p className="pn-brand-name">Raízes do Futuro</p>
          <button
            type="button"
            className="pn-recolher"
            aria-expanded={!recolhido}
            aria-label={recolhido ? t('Abrir menu lateral') : t('Recolher menu lateral')}
            title={recolhido ? t('Abrir menu lateral') : t('Recolher menu lateral')}
            onClick={() => setRecolhido(r => !r)}
          >
            <Icon name={recolhido ? 'right' : 'left'} />
          </button>
        </div>

        <nav className="pn-journey" aria-label={t('Telas do painel')}>
          {grupos.map(g => (
            <div className="pn-jgrupo" key={g.nome}>
              {/* O primeiro grupo tem o mesmo nome da primeira tela ("Visão geral"):
                  o rótulo só repetiria, então sai (etapa 8c). */}
              {g.nome !== g.itens[0].rotulo && <div className="pn-jgroup">{t(g.nome)}</div>}
              <ul className="pn-jlist">
                {g.itens.map(tela => {
                  const n = pendencias[tela.id];
                  const ativo = telaAtual.id === tela.id;
                  return (
                    <li key={tela.id} className="pn-jitem">
                      <button
                        type="button"
                        className={'pn-jbtn' + (alvo && telaDe(alvo) === tela.id ? ' tour-alvo' : '')}
                        aria-current={ativo ? 'page' : undefined}
                        title={recolhido ? t(tela.rotulo) : undefined}
                        onClick={() => irPara(tela.id)}
                      >
                        <Icon name={tela.icone} />
                        <span className="pn-jlabel">{t(tela.rotulo)}</span>
                        {n > 0 && (
                          <span className="pn-jbadge" aria-label={`${n} ${t('pendências')}`}>{n}</span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* De volta ao site do projeto. */}
        <a className="pn-voltar" href={ENDERECOS.site} title={recolhido ? t('Voltar ao site') : undefined}>
          <Icon name="left" />
          <span className="pn-jlabel">{t('Voltar ao site')}</span>
        </a>

        {/* Status da rede, lido do estado: o único lugar do painel que fala dele. */}
        <div className="pn-netfoot" title={`Solana devnet · slot ${state.slot}`}>
          <span className="pn-ponto" aria-hidden="true" />
          <div className="pn-net-txt">
            <b>Solana devnet</b>
            <small>slot {state.slot} · {state.transacoes.length} {t('transações')}</small>
          </div>
        </div>
      </aside>

      <div className="pn-main">
        <FaixaDoModo real={real} base={base} />
        <header className="pn-topbar">
          <button
            type="button"
            className="menu-hamb pn-menu-btn"
            aria-label={t('Abrir menu')}
            onClick={() => setMenuAberto(a => !a)}
          >
            <Icon name="menu" />
          </button>
          {/* Contexto antes de tudo: em que grupo estou, e que tela é esta. */}
          <div className="pn-ctx">
            <p className="pn-crumb">
              {telaAtual.grupo !== telaAtual.rotulo && (
                <>
                  <span className="pn-crumb-g">{t(telaAtual.grupo)}</span>
                  <span className="pn-crumb-g" aria-hidden="true"> / </span>
                </>
              )}
              <b>{t(telaAtual.rotulo)}</b>
            </p>
          </div>
          <BuscaGlobal setTab={setTab} />
          <div className="top-acoes">
            <div className="pn-mais-wrap" ref={maisRef}>
              <button
                type="button"
                className="pn-mais"
                aria-label={t('Mais opções')}
                aria-expanded={maisAberto}
                aria-controls="pn-top-extra"
                onClick={() => setMaisAberto(a => !a)}
              >
                <Icon name="mais" />
              </button>
              <div id="pn-top-extra" className={'pn-top-extra' + (maisAberto ? ' aberto' : '')}>
                <div className="pn-extra-linha">
                  <span className="pn-extra-rot">{t('Idioma')}</span>
                  <SeletorIdioma />
                </div>
                <div className="pn-extra-linha">
                  <span className="pn-extra-rot">{t('Tema')}</span>
                  <SeletorTema />
                </div>
                {!real && (
                  <button
                    type="button"
                    className="pn-tbtn pn-extra-ajuda"
                    onClick={() => { setMaisAberto(false); setTourIdx(0); setTourAberto(true); }}
                  >
                    <Icon name="help" />
                    <span className="rotulo-longo">{t('Como funciona')}</span>
                  </button>
                )}
              </div>
            </div>
            <Notificacoes setTab={setTab} />
            <Perfil />
          </div>
        </header>

        <div className="pn-stage">
          {ehSubaba(tab) && (
            <div className="pn-subabas" role="tablist" aria-label={t('Famílias e carteiras')}>
              {subabas.map(([id, rot]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                >
                  {t(rot)}
                </button>
              ))}
            </div>
          )}
          <Suspense fallback={<Carregando />}>
          <div key={tab} className="vista">
            {real && <AvisoSemDados tab={tab} />}
            {tab === 'dashboard' && (real ? <VisaoGeralReal irPara={irPara} /> : <VisaoGeral irPara={irPara} />)}
            {tab === 'trilha' && (real ? <TrilhaReal /> : <Trilha />)}
            {tab === 'coleta' && <Coleta />}
            {tab === 'validacao' && <Validacao />}
            {tab === 'conferencia' && <Conferencia embutido modo={modo} />}
            {tab === 'mercado' && <Mercado />}
            {tab === 'fundo' && <Fundo />}
            {tab === 'cadastro' && <Cadastro />}
            {tab === 'carteira' && <Carteira />}
            {tab === 'familia' && !real && <PaginaFamilia />}
            {tab === 'pedidos' && real && <PedidosFamilias />}
          </div>
          </Suspense>

          <NavJornada tab={tab} setTab={setTab} telas={telas} />

          <footer className="pn-footer">
            <div className="pn-fbtns">
              <button type="button" className="pn-tbtn" onClick={exportar}>
                <Icon name="download" />
                {t('Exportar dados')}
              </button>
              <details className="painel-config">
                <summary className="pn-tbtn">
                  <Icon name="gear" />
                  {t('Configurações')}
                </summary>
                <div className="painel-config-corpo">
                  <p className="mini">{real ? 'Dados reais, lidos da base.' : 'Controles de apresentação e de simulação.'}</p>
                  {recusadasApp > 0 && (
                    <div className="recusadas-lista">
                      <b>{recusadasApp} operação(ões) recusadas</b>
                      <p className="mini">
                        O servidor negou em definitivo, e elas não serão reenviadas. Saíram da
                        fila para não travar o resto do trabalho.
                      </p>
                      {(listaRecusadasApp?.() || []).slice(-4).reverse().map((r, i) => (
                        <div key={i} className="mini recusada-item">
                          <b>{r.op?.tipo}</b> · {String(r.motivo).slice(0, 120)}
                        </div>
                      ))}
                    </div>
                  )}
                  {real ? (
                    <a className="acao sec bloco" href={ENDERECOS.painelTeste}>Abrir o modo teste</a>
                  ) : (
                    <>
                      <button className="acao sec bloco" onClick={ligarGravacao}>Modo gravação</button>
                      <button className="acao sec bloco" onClick={resetar}>Resetar demo</button>
                    </>
                  )}
                </div>
              </details>
            </div>
          </footer>
        </div>
      </div>

      {/* Botao, e nao div com onClick: o veu e uma acao de verdade (fechar o
          menu), e como botao ele recebe foco, responde a Enter e a Espaco, e e
          anunciado com nome. Como div, so servia para quem usa mouse. */}
      {menuAberto && (
        <button
          type="button"
          className="lateral-veu"
          aria-label="Fechar menu"
          onClick={() => setMenuAberto(false)}
        />
      )}

      {gravando && (
        <button className="sair-gravacao" title="Sair do modo gravação" onClick={() => setGravando(false)}><Icon name="close" /></button>
      )}

      <CamadaDeDicas />
      {!real && <DemoNarrador />}
      {tourAberto && !real && (
        <TourPainel indice={tourIdx} setIndice={setTourIdx} setTab={setTab} aoFechar={fecharTour} />
      )}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   As rotas que precisam do estado da operação, com os provedores em volta.
   O `App` decide qual é; aqui só se monta o que ela pede.
--------------------------------------------------------------------------- */
export default function PainelApp({ rota }) {
  const [tab, setTab] = useState('dashboard');

  // rota pública do rastreio: o turista escaneia o QR da peça e cai aqui, sem painel nenhum
  const pagina = paginaDe(rota);
  if (pagina === 'rastreio') {
    const codigo = codigoDoRastreio(rota);
    return (
      <StoreProvider>
        <IdiomaProvider>
          <ToastProvider>
            <DemoProvider setTab={() => {}}>
              <Suspense fallback={<Carregando />}><PaginaRastreio codigo={codigo} /></Suspense>
            </DemoProvider>
          </ToastProvider>
        </IdiomaProvider>
      </StoreProvider>
    );
  }

  // rota standalone da família: abre só o app do celular, sem o painel
  if (pagina === 'familia') {
    return (
      <StoreProvider>
        <ToastProvider>
          <DemoProvider setTab={() => {}}>
            <AvisosDeRede />
            {/* O sprite mora no topo do painel, e esta rota não passa por lá.
                Sem ele, cada `<use>` do app da família aponta para um símbolo
                que não existe e o ícone some sem erro nenhum no console. */}
            <SpriteIcones />
            <div className="rota-familia">
              <Suspense fallback={<Carregando />}><PaginaFamilia standalone /></Suspense>
              {/* `setRota('')` levava ao painel quando o painel morava na raiz.
                  Com a landing na raiz, rota vazia cai no `return <Landing/>` do
                  fim: o link dizia "Voltar ao painel do projeto" e abria a página
                  de apresentação. Agora aponta para onde o painel realmente está.
                  Link comum: o roteador navega sem recarregar e o voltar do
                  navegador continua servindo. */}
              <a className="voltar-painel" href={ENDERECOS.painelTeste}>Voltar ao painel do projeto</a>
            </div>
          </DemoProvider>
        </ToastProvider>
      </StoreProvider>
    );
  }

  /* painel operacional: /painel é o REAL (pede login), /painel/teste é o
     exemplo. O `key` remonta tudo ao trocar de modo: um nunca herda o estado
     do outro. */
  const modo = modoDoPainel(rota);
  const painel = (
    <StoreProvider key={modo} modo={modo}>
      <IdiomaProvider>
        <ToastProvider>
          <DemoProvider setTab={setTab}>
            <AvisosDeRede />
            <Painel tab={tab} setTab={setTab} />
          </DemoProvider>
        </ToastProvider>
      </IdiomaProvider>
    </StoreProvider>
  );
  return modo === 'real' ? <PortaDoReal>{painel}</PortaDoReal> : painel;
}
