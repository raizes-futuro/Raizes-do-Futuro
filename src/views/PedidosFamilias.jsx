import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStore } from '../estado/store.jsx';
import { useToast } from '../componentes/ui.jsx';
import * as nuvem from '../lib/nuvem.js';
import * as auth from '../lib/auth.js';
import {
  Card, CardCabecalho, CardNota, Botao, Nota, Pill, Tabela, Vazio, FigRow, Fig,
} from '../painel/ui/primitivos.jsx';
import { TelaCabecalho } from '../painel/ui/TelaCabecalho.jsx';

/* ---------------------------------------------------------------------------
   Pedidos e pesquisa: o que as famílias mandam pelo app Raízes Família e que
   uma pessoa da equipe precisa ver.

   Só existe no MODO REAL. Lê duas tabelas do app da família
   (`app_pedidos` e `app_pesquisa_respostas`, do schema-complemento.sql do
   repositório raizes-familia). Se o complemento não foi aplicado na base, a
   tela diz isso em vez de mostrar uma lista vazia que pareceria "nada chegou".

   O que NÃO aparece aqui, de propósito:
   · nome e telefone: o app nunca manda (lista PODE_SUBIR do app da família);
   · ouvidoria: só quem está em `app_ouvidores` lê, nem gestor vê.
--------------------------------------------------------------------------- */

const TIPO_PEDIDO = {
  pedido: 'Pedido',
  saque_confirmado: 'Saque confirmado',
  familia_nova: 'Família nova para cadastrar',
  mudanca_responsavel: 'Mudança de quem cuida das crianças',
  exclusao: 'Pediu para apagar os dados',
};

const AUTORIZACAO = { filhos: 'comprovações dos filhos', avisos: 'avisos', fotos: 'fotos das entregas' };

const SITUACAO = {
  aberto: ['warn', 'aberto'],
  feito: ['ok', 'concluído'],
  aprovado: ['ok', 'aprovado'],
  recusado: ['crit', 'recusado'],
};

/** O que o pedido diz, em uma linha, a partir do que o app deixou subir. */
function descricao(p) {
  const d = p.dados || {};
  if (p.tipo === 'pedido' && d.tipo === 'autorizacao') {
    return `${d.ligada ? 'Ligou' : 'Desligou'} a autorização: ${AUTORIZACAO[d.autorizacao] || d.autorizacao}`;
  }
  if (p.tipo === 'familia_nova') {
    const partes = [d.comunidade && `em ${d.comunidade}`, d.criancas != null && `${d.criancas} criança(s)`,
      d.tem_celular != null && (d.tem_celular ? 'tem celular' : 'sem celular')].filter(Boolean);
    return partes.length ? partes.join(' · ') : 'Cadastrar no painel';
  }
  if (p.tipo === 'saque_confirmado' && d.valor != null) return `Valor: R$ ${Number(d.valor).toLocaleString('pt-BR')}`;
  if (p.tipo === 'pedido' && d.valor != null) return `Valor: R$ ${Number(d.valor).toLocaleString('pt-BR')}`;
  if (p.tipo === 'mudanca_responsavel') return d.validada_agente ? 'Já conferida pelo agente em visita' : 'Precisa de visita para conferir';
  if (p.tipo === 'exclusao') return 'Falar com a família antes de apagar';
  return '';
}

const quando = iso => (iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');

/* ------------------------------------------------------------ pesquisa -- */
/** Junta as respostas por mês: quantas, quantos disseram que o dinheiro chegou no prazo, e as médias. */
export function resumirPesquisa(respostas) {
  const meses = new Map();
  for (const r of respostas || []) {
    const x = r.respostas || {};
    const chave = `${x.ano || ''}-${x.mes || ''}`;
    const m = meses.get(chave) || { mes: x.mes || 'sem mês', ano: x.ano || '', total: 0, noPrazo: 0, comPrazo: 0, ajuda: [], facil: [], sugestoes: [] };
    m.total++;
    if (x.prazo === 'sim' || x.prazo === 'nao') { m.comPrazo++; if (x.prazo === 'sim') m.noPrazo++; }
    if (Number(x.ajuda) >= 1) m.ajuda.push(Number(x.ajuda));
    if (Number(x.facil) >= 1) m.facil.push(Number(x.facil));
    if (typeof x.texto === 'string' && x.texto.trim()) m.sugestoes.push({ texto: x.texto.trim(), em: r.criada_em });
    meses.set(chave, m);
  }
  const media = l => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null);
  return [...meses.values()].map(m => ({ ...m, ajuda: media(m.ajuda), facil: media(m.facil) }));
}

const nota = v => (v == null ? '·' : v.toLocaleString('pt-BR', { maximumFractionDigits: 1 }));

/* --------------------------------------------------------------- tela -- */
export default function PedidosFamilias() {
  const { state, base } = useStore();
  const toast = useToast();
  const [pedidos, setPedidos] = useState(undefined); // undefined = carregando, null = tabela não existe
  const [pesquisa, setPesquisa] = useState(undefined);
  const [erro, setErro] = useState(null);
  const [concluindo, setConcluindo] = useState(null);
  const [verTodos, setVerTodos] = useState(false);
  const papel = auth.atual()?.papel?.papel;
  const podeConcluir = papel === 'validador' || papel === 'gestor';

  const codigoDe = useMemo(() => {
    const m = new Map(state.familias.map(f => [Number(f.id), f.codigo || f.resp]));
    return id => (id == null ? 'sem família' : m.get(Number(id)) || `família ${id}`);
  }, [state.familias]);

  const carregar = useCallback(async () => {
    setErro(null);
    try {
      const [p, r] = await Promise.all([nuvem.lerPedidosDasFamilias(), nuvem.lerRespostasDaPesquisa()]);
      setPedidos(p);
      setPesquisa(r);
    } catch (e) {
      setErro(e instanceof Error ? e.message : String(e));
      setPedidos(p => (p === undefined ? [] : p));
      setPesquisa(r => (r === undefined ? [] : r));
    }
  }, []);

  useEffect(() => {
    void carregar();
    const id = setInterval(() => void carregar(), 30000);
    return () => clearInterval(id);
  }, [carregar]);

  const concluir = async p => {
    setConcluindo(p.id);
    try {
      await nuvem.concluirPedidoDaFamilia(p.id);
      toast('Pedido concluído', 'info');
      await carregar();
    } catch (e) {
      toast(`Não deu para concluir: ${e instanceof Error ? e.message : String(e)}`, 'alerta');
    }
    setConcluindo(null);
  };

  const abertos = (pedidos || []).filter(p => p.status === 'aberto');
  const lista = verTodos ? pedidos || [] : abertos;
  const meses = useMemo(() => resumirPesquisa(pesquisa), [pesquisa]);
  const sugestoes = meses.flatMap(m => m.sugestoes.map(s => ({ ...s, mes: m.mes }))).slice(0, 20);
  /* `null` também vem quando o site não tem base nenhuma: aí quem explica é a
     faixa do topo, e este aviso apontaria o arquivo errado. */
  const faltaComplemento = base?.situacao === 'ok' && (pedidos === null || pesquisa === null);

  return (
    <div className="pn-screen">
      <TelaCabecalho area="Famílias · Pedidos e pesquisa" titulo="O que as famílias mandaram pelo app">
        Pedidos que esperam alguém da equipe e as respostas da pesquisa do mês. Nome e telefone não chegam
        aqui: o app só manda o código da família.
      </TelaCabecalho>

      {erro && <Nota tipo="w" icone="alert">Não deu para ler a base agora: {erro}</Nota>}
      {faltaComplemento && (
        <Nota tipo="w" icone="alert">
          A base ainda não tem as tabelas do app da família. Rode o <b>schema-complemento.sql</b> do repositório
          raizes-familia no SQL Editor do Supabase.
        </Nota>
      )}

      <Card>
        <CardCabecalho
          titulo={`Pedidos das famílias${abertos.length ? ` · ${abertos.length} aberto(s)` : ''}`}
          acessorio={(
            <Botao tom="ghost" pequeno onClick={() => setVerTodos(v => !v)}>
              {verTodos ? 'Só os abertos' : 'Ver todos'}
            </Botao>
          )}
        />
        {pedidos === undefined && <p className="mini">Carregando…</p>}
        {pedidos !== undefined && lista.length === 0 && (
          <Vazio
            titulo={verTodos ? 'Nenhum pedido chegou ainda.' : 'Nenhum pedido aberto.'}
            dica="Quando uma família pedir algo pelo app (mudar quem cuida das crianças, apagar os dados, cadastrar família nova), aparece aqui."
          />
        )}
        {lista.length > 0 && (
          <Tabela>
            <thead>
              <tr><th>Quando</th><th>Família</th><th>Pedido</th><th>Protocolo</th><th>Situação</th><th /></tr>
            </thead>
            <tbody>
              {lista.map(p => {
                const [tom, rot] = SITUACAO[p.status] || ['wait', p.status];
                return (
                  <tr key={p.id}>
                    <td>{quando(p.criado_em)}</td>
                    <td>{codigoDe(p.familia_id)}</td>
                    <td>
                      <b>{TIPO_PEDIDO[p.tipo] || p.tipo}</b>
                      {descricao(p) && <><br /><small>{descricao(p)}</small></>}
                    </td>
                    <td className="pn-mono">{p.protocolo || '·'}</td>
                    <td><Pill tom={tom}>{rot}</Pill></td>
                    <td>
                      {p.status === 'aberto' && podeConcluir && (
                        <Botao pequeno disabled={concluindo === p.id} onClick={() => concluir(p)}>
                          {concluindo === p.id ? 'Concluindo…' : 'Concluir'}
                        </Botao>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Tabela>
        )}
        {!podeConcluir && abertos.length > 0 && (
          <CardNota>Só quem valida ou gere pode concluir um pedido.</CardNota>
        )}
      </Card>

      <Card>
        <CardCabecalho titulo="Pesquisa do mês" />
        {pesquisa === undefined && <p className="mini">Carregando…</p>}
        {pesquisa !== undefined && meses.length === 0 && (
          <Vazio
            titulo="Nenhuma resposta ainda."
            dica="O app pergunta uma vez por mês se o dinheiro chegou no prazo, quanto o programa ajudou e se o app é fácil de usar."
          />
        )}
        {meses.map(m => (
          <div key={`${m.ano}-${m.mes}`} style={{ marginBottom: 16 }}>
            <p className="mini" style={{ marginBottom: 6 }}><b>{m.mes} {m.ano}</b> · {m.total} resposta(s)</p>
            <FigRow colunas={3}>
              <Fig
                rotulo="Dinheiro no prazo"
                valor={m.comPrazo ? `${Math.round((m.noPrazo / m.comPrazo) * 100)}%` : '·'}
                apoio={`${m.noPrazo} de ${m.comPrazo} disseram que sim`}
              />
              <Fig rotulo="Quanto ajudou" valor={nota(m.ajuda)} apoio="média de 1 (nada) a 5 (muito)" />
              <Fig rotulo="Facilidade do app" valor={nota(m.facil)} apoio="média de 1 (difícil) a 5 (fácil)" />
            </FigRow>
          </div>
        ))}
        {sugestoes.length > 0 && (
          <>
            <p className="mini" style={{ margin: '12px 0 6px' }}><b>Sugestões</b> (sem autor)</p>
            <ul className="pn-sugestoes">
              {sugestoes.map((s, i) => (
                <li key={i}>“{s.texto}” <small>· {s.mes}</small></li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}
