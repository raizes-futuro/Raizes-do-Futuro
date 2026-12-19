import { useState } from 'react';
import { useStore, trunc, tipoTx, fmt } from '../estado/store.jsx';
import { Vazio } from '../painel/ui/primitivos.jsx';
import './visao-geral.css';

/* ---------------------------------------------------------------------------
   Trilha de prova do MODO REAL: os registros que estão na base, do mais novo
   para o mais antigo. As trilhas desenhadas (bônus, renda, peça) são de
   exemplo e ficam no modo teste; aqui só entra o que aconteceu.
--------------------------------------------------------------------------- */

const POR_PAGINA = 30;

export default function TrilhaReal() {
  const { state } = useStore();
  const [quantos, setQuantos] = useState(POR_PAGINA);
  const lista = [...state.transacoes].reverse();

  return (
    <div className="pn-screen tr">
      <header className="tr-head">
        <h1>Trilha de prova</h1>
        <p className="lead">
          Cada registro feito na operação, com o código que prova que ele não foi trocado depois.
          Os dados das crianças não aparecem aqui.
        </p>
      </header>

      {lista.length === 0 ? (
        <Vazio
          titulo="Nenhum registro na base ainda."
          dica="O primeiro aparece quando a equipe cadastrar uma família, validar uma coleta ou registrar uma venda."
        />
      ) : (
        <>
          <ol className="tr-tl">
            {lista.slice(0, quantos).map(tx => (
              <li key={tx.signature || tx.seq}>
                <span className="dot" aria-hidden="true" />
                <h3>{tipoTx(tx.tipo).rot}</h3>
                <div className="when">
                  {tx.ts ? new Date(tx.ts).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : ''}
                  {tx.valor ? ` · ${fmt(tx.valor)}` : ''}
                </div>
                <p>{tx.desc}</p>
                <div className="tr-proof" data-tip={`<b>${tx.tipo}</b>slot ${tx.slot}`}>
                  {tx.tipo} <span className="mono">{trunc(tx.signature, 6, 4)}</span>
                </div>
              </li>
            ))}
          </ol>
          {lista.length > quantos && (
            <button type="button" className="pn-btn ghost" onClick={() => setQuantos(q => q + POR_PAGINA)}>
              Ver mais ({lista.length - quantos})
            </button>
          )}
        </>
      )}
    </div>
  );
}
