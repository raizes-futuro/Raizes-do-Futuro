import { useState } from 'react';
import { useStore, trunc } from '../estado/store.jsx';
import { Icon } from '../painel/ui/Icones.jsx';
import { TRILHAS } from '../painel/demo/setembro.js';
import './visao-geral.css';

/* ---------------------------------------------------------------------------
   Trilha de prova: um valor pago, e todas as provas que ele atravessou.

   As trilhas vêm de `painel/demo/setembro.js` (DEMONSTRAÇÃO). As etapas que
   são transações do cofre (a divisão da venda, a liberação do bônus) trocam o
   código de exemplo pela assinatura real da última transação do mesmo tipo no
   store, quando houver uma, e dizem que o código é real.

   Etapa 8c: sem cartões. À esquerda, o valor e a lista de valores com linhas
   finas; à direita, a linha do tempo com pontos discretos e o código de cada
   prova numa linha só.
--------------------------------------------------------------------------- */
export default function Trilha() {
  const { state } = useStore();
  const [id, setId] = useState(TRILHAS[0].id);
  const trilha = TRILHAS.find(x => x.id === id);

  const ultimaDoTipo = tipo => [...state.transacoes].reverse().find(tx => tx.tipo === tipo);

  return (
    <div className="pn-screen tr">
      <header className="tr-head">
        <h1>Um real, do resíduo na praia até a criança</h1>
        <p className="lead">Escolha um valor pago e veja cada prova que ele atravessou.</p>
      </header>

      <div className="tr-grid">
        <aside className="tr-lado">
          <span className="vg-cap">Rastreando</span>
          <div className="tr-valor">{trilha.valor}</div>
          <p className="tr-contexto">{trilha.contexto}</p>

          <div className="vg-cap tr-cap-lista" id="tr-outros">
            Valores para rastrear
          </div>
          <div className="tr-outros" role="group" aria-labelledby="tr-outros">
            {TRILHAS.map(x => (
              <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>
                {x.rotulo}
                {x.id === id && <Icon name="check" className="sm" />}
              </button>
            ))}
          </div>

          <p className="tr-privado">
            <Icon name="shield" className="sm" />
            Os dados das crianças não aparecem aqui. O painel mostra que a comprovação foi feita e por quem, nunca o
            conteúdo.
          </p>
        </aside>

        <div>
          <ol className="tr-tl" key={id}>
            {trilha.etapas.map(([titulo, quando, texto, [tipo, codigo, nota], tipoTx], i) => {
              const real = tipoTx ? ultimaDoTipo(tipoTx) : null;
              return (
                <li key={titulo} style={{ animationDelay: `${i * 0.08}s` }}>
                  <span className="dot" aria-hidden="true" />
                  <h3>{titulo}</h3>
                  <div className="when">{quando}</div>
                  <p>{texto}</p>
                  <div className="tr-proof" data-tip={`<b>${tipo}</b>${real ? 'transação real no painel' : nota}`}>
                    {tipo} <span className="mono">{real ? trunc(real.signature, 6, 4) : codigo}</span>
                    {real && <span className="real">registro real · slot {real.slot}</span>}
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="vg-demo">
            Trilhas de demonstração. Os códigos marcados como registro real vêm das transações do cofre neste painel.
          </p>
        </div>
      </div>
    </div>
  );
}
