import { useStore, fmt } from '../estado/store.jsx';
import { useIdioma } from '../lib/i18n.jsx';
import { useDemo, useDestaque } from '../componentes/demo.jsx';
import { Icon } from '../painel/ui/Icones.jsx';
import { MES as D, TOTAIS } from '../painel/demo/setembro.js';
import './visao-geral.css';

/* ---------------------------------------------------------------------------
   Visão geral: o relatório do mês.

   Os números do mês (quilos, receita, divisão) vêm de
   `painel/demo/setembro.js`, que é DEMONSTRAÇÃO até a equipe decidir a base.
   A tela diz isso no (?) ao lado do título. A fila de hoje, ao contrário,
   lê o store: é o que já existe de verdade no painel.

   Etapa 8c: a tela ficou enxuta. Cada número aparece uma vez só (a receita
   no topo, a divisão embaixo) e as provas na cadeia saíram, porque são a
   tela seguinte, a Trilha de prova.
--------------------------------------------------------------------------- */

const brl = (v) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const kg = (v) => v.toLocaleString('pt-BR');

export function Kpi({ rotulo, valor, unidade, delta }) {
  return (
    <div className="vg-kpi">
      <div className="vg-cap">{rotulo}</div>
      <div className="v">
        {valor}
        {unidade && <small>{unidade}</small>}
      </div>
      {delta && <div className="d">{delta}</div>}
    </div>
  );
}

/* ------------------------------------------------- divisão do dinheiro -- */
/**
 * Para onde foi cada real: uma barra com as três fatias do contrato e, embaixo,
 * uma coluna por destino com o valor e a regra. A receita total já está no
 * indicador do topo, então a barra não repete o total nem a origem.
 *
 * Cada bloco leva à tela da etapa: clique ou Enter abre.
 */
function DivisaoDoMes({ irPara, t }) {
  const T = D.receita;
  const partes = [
    { nome: t('Renda das famílias'), valor: D.renda, cor: 'renda', go: 'carteira', nota: t('60% · incondicional · 30 famílias') },
    { nome: t('Fundo Infância'), valor: D.infancia, cor: 'inf', go: 'validacao', nota: `25% · ${brl(D.bonusLiberado)} ${t('liberados')}, ${brl(D.reservado)} ${t('reservados')}` },
    { nome: t('Operação'), valor: D.operacao, cor: 'op', go: 'fundo', nota: t('15% · validação, logística, infraestrutura') },
  ];

  const clicavel = (go) => ({
    role: 'button',
    tabIndex: 0,
    onClick: () => irPara(go),
    onKeyDown: (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        irPara(go);
      }
    },
  });

  return (
    <div className="vg-div" role="group" aria-label={`${t('Para onde foi cada real de setembro')}: ${brl(T)}`}>
      <div className="vg-div-barra">
        {partes.map((p) => {
          const pct = Math.round((p.valor / T) * 100);
          return (
            <div
              key={p.nome}
              className="band vg-div-seg"
              style={{ flexGrow: p.valor, background: `var(--c-${p.cor})`, color: `var(--c-${p.cor}-on)` }}
              aria-label={`${p.nome}: ${brl(p.valor)} (${pct}%)`}
              {...clicavel(p.go)}
            >
              <span aria-hidden="true">{pct}%</span>
            </div>
          );
        })}
      </div>
      <ul className="vg-div-leg">
        {partes.map((p) => (
          <li key={p.nome}>
            <span className="vg-div-nome">
              <i style={{ background: `var(--c-${p.cor})` }} aria-hidden="true" />
              {p.nome}
            </span>
            <b>{brl(p.valor)}</b>
            <small>{p.nota}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------- barras -- */
const AVISO_EXEMPLO =
  'O ciclo ainda não começou. Os números seguem as metas da primeira fase; quando a operação começar, cada um virá de uma prova registrada.';

function Barras({ t }) {
  const max = 400;
  return (
    <div className="vg-bars" role="img" aria-label={t('Quilos validados por semana, de agosto a setembro')}>
      {[100, 200, 300, 400].map((v) => (
        <div key={v} className="gl" style={{ bottom: `calc((100% - 28px) * ${v / max} + 28px)` }}>
          <span>{v}</span>
        </div>
      ))}
      {D.semanas.map((w, i) => (
        <div
          key={w[0]}
          className={`vg-bar${i < 4 ? ' agosto' : ''}`}
          data-tip={`<b>${w[1]} kg ${t('validados')}</b>${t('semana de')} ${w[0]} · ${i < 4 ? t('agosto') : t('setembro')}`}
        >
          <span className="col"><i style={{ height: `${(w[1] / max) * 100}%` }} /></span>
          <small>{w[0]}</small>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------- fila e provas (store) -- */
export function FilaDeHoje({ irPara, t }) {
  const { state } = useStore();
  const hoje = new Date().toISOString().slice(0, 10);
  const coletasPend = state.coletas.filter((c) => c.status === 'pendente').length;
  const coletasHoje = state.coletas.filter((c) => c.data === hoje);
  const condicoes = state.familias.flatMap((f) => f.condicoes || []);
  const condPend = condicoes.filter((c) => c.status === 'pendente' || c.status === 'validada-aguardando').length;
  const propostas = state.propostas.filter((p) => p.status === 'aguardando');
  const linhas = [
    [coletasPend, `${coletasPend} ${t('coleta(s) aguardando validação')}`, t('Validação da equipe de território'), 'validacao', coletasPend ? ['warn', t('Validar')] : ['ok', t('Em dia')]],
    [condPend, `${condPend} ${t('comprovação(ões) de crianças')}`, t('Validação presencial'), 'validacao', condPend ? ['info', t('Validar')] : ['ok', t('Em dia')]],
    [
      propostas.length,
      propostas.length ? `${t('Proposta no cofre aguardando assinatura')}` : t('Nenhuma proposta no cofre'),
      propostas.length ? `${propostas[0].assinaturas.length} ${t('de 2 assinaturas')} · ${fmt(propostas[0].valor)}` : t('Cofre 2-de-3'),
      'fundo',
      propostas.length ? ['warn', t('Assinar')] : ['ok', t('Em dia')],
    ],
    [coletasHoje.length, `${coletasHoje.length} ${t('coleta(s) registrada(s) hoje')}`, t('Todas com foto e peso'), 'coleta', ['ok', t('Em dia')]],
  ];
  return (
    <div className="pn-card pad">
      <h2 className="vg-t">{t('Fila de hoje')}</h2>
      <p className="vg-sub">{t('O que depende de uma pessoa da equipe.')}</p>
      <div className="vg-list">
        {linhas.map(([, tit, sub, go, [tom, chip]]) => (
          <button key={tit} type="button" className="vg-det" onClick={() => irPara(go)}>
            <span>
              {tit}
              <small>{sub}</small>
            </span>
            <span className={`vg-chip st-${tom}`}>
              <i />
              {chip}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- tela -- */
export default function VisaoGeral({ irPara }) {
  const { t } = useIdioma();
  const { rodando, iniciar, parar } = useDemo();
  const focoFluxo = useDestaque('fluxo');
  const focoGraf = useDestaque('graficos');
  const pctKg = Math.round((D.kg / D.kgAnterior - 1) * 100);

  return (
    <div className="pn-screen vg">
      <header className="vg-head">
        <div className="vg-titulo">
          <h1>{t('Relatório de')} {D.nome}</h1>
          {/* Os números ainda são de exemplo: a explicação fica na dica do (?). */}
          <button
            type="button"
            className="vg-ajuda"
            aria-label={`${t('Dados de exemplo')}. ${t(AVISO_EXEMPLO)}`}
            data-tip={`<b>${t('Dados de exemplo')}</b>${t(AVISO_EXEMPLO)}`}
          >
            <Icon name="help" />
          </button>
        </div>
        {/* O modo guiado: executa a jornada inteira trocando de tela sozinho. */}
        {rodando ? (
          <button type="button" className="pn-btn ghost" onClick={parar}>
            <Icon name="close" className="sm" />
            {t('Parar demonstração')}
          </button>
        ) : (
          <button type="button" className="pn-btn" onClick={iniciar}>
            <Icon name="play" className="sm" />
            {t('Ver o ciclo completo')}
          </button>
        )}
      </header>

      <div className="vg-kpis">
        <Kpi rotulo={t('Resíduo validado')} valor={TOTAIS.toneladas} unidade="t" delta={<>{kg(D.kg)} kg {t('em setembro')}, <b className="up">+{pctKg}%</b> {t('sobre agosto')}</>} />
        <Kpi rotulo={t('Receita do mês')} valor={brl(D.receita)} delta={`${t('Empresas (ESG)')} ${brl(D.esg)} · ${t('Turismo')} ${brl(D.turismo)}`} />
        <Kpi rotulo={t('Crianças com bônus')} valor={`${TOTAIS.emDia} ${t('de')} ${TOTAIS.criancas}`} delta={`${Math.round((TOTAIS.emDia / TOTAIS.criancas) * 100)}% ${t('com saúde e escola em dia')}`} />
      </div>

      <div className={`pn-card pad pn-flow${focoFluxo ? ' ' + focoFluxo : ''}`}>
        <h2 className="vg-t">{t('Para onde foi cada real de setembro')}</h2>
        <p className="vg-sub">{t('O contrato divide sozinho, antes de qualquer decisão humana.')}</p>
        <DivisaoDoMes irPara={irPara} t={t} />
      </div>

      <div className="vg-g21">
        <div className={`pn-card pad vg-graf${focoGraf ? ' ' + focoGraf : ''}`}>
          <h2 className="vg-t">{t('Quilos validados por semana')}</h2>
          <p className="vg-sub">{t('Só entra aqui o que foi validado. Coleta pendente ou recusada fica de fora.')}</p>
          <Barras t={t} />
          <div className="vg-legend" style={{ marginTop: 16 }}>
            <span><b style={{ background: 'var(--c-neutral)' }} />{t('Agosto')}</span>
            <span><b style={{ background: 'var(--c-renda)' }} />{t('Setembro')}</span>
          </div>
        </div>
        <FilaDeHoje irPara={irPara} t={t} />
      </div>

    </div>
  );
}
