/* ---------------------------------------------------------------------------
   O termo de quem coleta.

   Aparece uma vez, antes da primeira coleta, e depois fica acessível na tela
   inicial: quem pode autorizar precisa poder reler e retirar.
--------------------------------------------------------------------------- */
import React, { useState } from 'react';
import { ABERTURA_TERMO, CONTATO_TERMO, ITENS_TERMO } from '../../termo/termo-coletor.js';
import { IconeConfere } from '../icones.js';

interface Props {
  /** Data do aceite em vigor, ou null quando ainda não aceitou. */
  aceitoEm: string | null;
  /** Texto em revisão: mostra a tela e não deixa aceitar. */
  rascunho: boolean;
  erro: string | null;
  aoAceitar: () => void;
  aoRetirar: () => void;
  aoVoltar: () => void;
}

export default function TelaTermo({ aceitoEm, rascunho, erro, aoAceitar, aoRetirar, aoVoltar }: Props) {
  const [marcado, setMarcado] = useState(false);
  const [confirmando, setConfirmando] = useState(false);

  return (
    <>
      <div className="campo-corpo">
        <button className="botao-voltar" onClick={aoVoltar}>← Voltar</button>
        <h2 className="campo-pergunta">Fotos e local das coletas</h2>

        {rascunho && (
          <div className="aviso" role="status">
            <b className="aviso-titulo">Rascunho em revisão.</b>
            <span>Esta tela é só para leitura. Nada é gravado.</span>
          </div>
        )}

        <div className="termo">
          <p>{ABERTURA_TERMO}</p>
          <p><b>Sei que:</b></p>
          <ul>{ITENS_TERMO.map(item => <li key={item}>{item}</li>)}</ul>
          <p>{CONTATO_TERMO}</p>
        </div>

        {aceitoEm
          ? <p className="campo-dica">Você aceitou em {new Date(aceitoEm).toLocaleDateString('pt-BR')}.</p>
          : (
            <label className="termo-aceite">
              <input type="checkbox" checked={marcado} onChange={e => setMarcado(e.target.checked)} />
              <span>Li, ou alguém leu para mim, e concordo.</span>
            </label>
          )}

        {confirmando && (
          <div className="aviso" role="alert">
            <b className="aviso-titulo">Retirar a autorização?</b>
            <span>
              Você para de registrar coletas e nenhuma foto nova sai deste celular. Para apagar as
              fotos que já foram, fale com o contato acima.
            </span>
          </div>
        )}
        {erro && <div className="aviso" role="alert"><span>{erro}</span></div>}
      </div>

      <div className="campo-rodape">
        {!aceitoEm && (
          <button className="botao botao-principal" disabled={!marcado || rascunho} onClick={aoAceitar}>
            <IconeConfere tamanho={26} /> Aceitar e continuar
          </button>
        )}
        {aceitoEm && !confirmando && (
          <button className="botao botao-secundario" onClick={() => setConfirmando(true)}>
            Retirar autorização
          </button>
        )}
        {aceitoEm && confirmando && (
          <>
            <button className="botao botao-principal" onClick={() => setConfirmando(false)}>Manter</button>
            <button className="botao botao-secundario" onClick={aoRetirar}>Sim, retirar</button>
          </>
        )}
      </div>
    </>
  );
}
