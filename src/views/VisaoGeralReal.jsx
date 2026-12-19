import { useMemo } from 'react';
import { useStore, fmt, consentimentoAtivo } from '../estado/store.jsx';
import { useIdioma } from '../lib/i18n.jsx';
import { Kpi, FilaDeHoje } from './VisaoGeral.jsx';
import './visao-geral.css';

/* ---------------------------------------------------------------------------
   Visão geral do MODO REAL: os mesmos blocos da Visão geral de teste, mas cada
   número é contado do que está na base. Nada aqui vem de `painel/demo/`.

   Enquanto a base estiver vazia, a tela mostra zero e diz por quê: zero
   honesto é melhor do que o número da landing, que é meta e não medição.
--------------------------------------------------------------------------- */

const kg = v => Number(v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 });

/** Segunda-feira da semana de uma data `AAAA-MM-DD`, no mesmo formato. */
function inicioDaSemana(data) {
  const d = new Date(`${String(data).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Quilos validados nas últimas `n` semanas, da mais antiga para a mais recente. */
export function quilosPorSemana(coletas, n = 8, hoje = new Date()) {
  const semanas = [];
  const base = new Date(hoje);
  base.setHours(12, 0, 0, 0);
  base.setDate(base.getDate() - ((base.getDay() + 6) % 7));
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(d.getDate() - i * 7);
    semanas.push([d.toISOString().slice(0, 10), 0]);
  }
  const indice = new Map(semanas.map((s, i) => [s[0], i]));
  for (const c of coletas || []) {
    if (c.status !== 'validada') continue;
    const i = indice.get(inicioDaSemana(c.data));
    if (i != null) semanas[i][1] += Number(c.kg) || 0;
  }
  return semanas;
}

function Barras({ semanas, t }) {
  const maior = Math.max(...semanas.map(s => s[1]));
  const max = maior > 0 ? Math.ceil(maior / 50) * 50 : 100;
  const curto = iso => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  return (
    <div className="vg-bars" role="img" aria-label={t('Quilos validados por semana')}>
      {[0.25, 0.5, 0.75, 1].map(f => (
        <div key={f} className="gl" style={{ bottom: `calc((100% - 28px) * ${f} + 28px)` }}>
          <span>{kg(max * f)}</span>
        </div>
      ))}
      {semanas.map(([inicio, quilos]) => (
        <div key={inicio} className="vg-bar" data-tip={`<b>${kg(quilos)} kg ${t('validados')}</b>${t('semana de')} ${curto(inicio)}`}>
          <span className="col"><i style={{ height: `${(quilos / max) * 100}%` }} /></span>
          <small>{curto(inicio)}</small>
        </div>
      ))}
    </div>
  );
}

function Divisao({ caixas, t }) {
  const partes = [
    { nome: t('Renda das famílias'), valor: caixas.renda || 0, cor: 'renda', nota: t('60% · incondicional') },
    { nome: t('Fundo Infância'), valor: (caixas.fundo || 0) + (caixas.fundoLiberado || 0), cor: 'inf', nota: `25% · ${fmt(caixas.fundoLiberado || 0)} ${t('liberados')}` },
    { nome: t('Operação'), valor: caixas.operacao || 0, cor: 'op', nota: t('15% · validação, logística, infraestrutura') },
  ];
  const total = partes.reduce((a, p) => a + p.valor, 0);
  if (total <= 0) {
    return <p className="vg-sub">{t('Nenhuma venda registrada ainda. A divisão aparece aqui na primeira venda.')}</p>;
  }
  return (
    <div className="vg-div">
      <div className="vg-div-barra">
        {partes.filter(p => p.valor > 0).map(p => (
          <div key={p.nome} className="band vg-div-seg" style={{ flexGrow: p.valor, background: `var(--c-${p.cor})`, color: `var(--c-${p.cor}-on)` }}>
            <span aria-hidden="true">{Math.round((p.valor / total) * 100)}%</span>
          </div>
        ))}
      </div>
      <ul className="vg-div-leg">
        {partes.map(p => (
          <li key={p.nome}>
            <span className="vg-div-nome"><i style={{ background: `var(--c-${p.cor})` }} aria-hidden="true" />{p.nome}</span>
            <b>{fmt(p.valor)}</b>
            <small>{p.nota}</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function VisaoGeralReal({ irPara }) {
  const { t } = useIdioma();
  const { state } = useStore();

  const n = useMemo(() => {
    const validadas = state.coletas.filter(c => c.status === 'validada');
    const familias = state.familias;
    return {
      kgValidados: validadas.reduce((a, c) => a + (Number(c.kg) || 0), 0),
      coletasValidadas: validadas.length,
      coletasPendentes: state.coletas.filter(c => c.status === 'pendente').length,
      receita: state.vendas.reduce((a, v) => a + (Number(v.valor) || 0), 0),
      vendas: state.vendas.length,
      familias: familias.length,
      autorizadas: familias.filter(f => consentimentoAtivo(f)).length,
      criancas: familias.reduce((a, f) => a + (Number(f.criancas) || 0), 0),
      semanas: quilosPorSemana(state.coletas),
    };
  }, [state]);

  return (
    <div className="pn-screen vg">
      <header className="vg-head">
        <div className="vg-titulo">
          <h1>{t('Relatório da operação')}</h1>
        </div>
      </header>

      <div className="vg-kpis">
        <Kpi
          rotulo={t('Resíduo validado')}
          valor={kg(n.kgValidados)}
          unidade="kg"
          delta={`${n.coletasValidadas} ${t('coleta(s) validada(s)')} · ${n.coletasPendentes} ${t('esperando')}`}
        />
        <Kpi rotulo={t('Receita registrada')} valor={fmt(n.receita)} delta={`${n.vendas} ${t('venda(s)')}`} />
        <Kpi
          rotulo={t('Famílias')}
          valor={n.familias}
          delta={`${n.autorizadas} ${t('com autorização em dia')} · ${n.criancas} ${t('criança(s)')}`}
        />
      </div>

      <div className="pn-card pad pn-flow">
        <h2 className="vg-t">{t('Para onde foi cada real')}</h2>
        <p className="vg-sub">{t('Somado de todas as vendas registradas na base.')}</p>
        <Divisao caixas={state.caixas} t={t} />
      </div>

      <div className="vg-g21">
        <div className="pn-card pad vg-graf">
          <h2 className="vg-t">{t('Quilos validados por semana')}</h2>
          <p className="vg-sub">{t('Últimas oito semanas. Só entra o que foi validado.')}</p>
          <Barras semanas={n.semanas} t={t} />
        </div>
        <FilaDeHoje irPara={irPara} t={t} />
      </div>
    </div>
  );
}
