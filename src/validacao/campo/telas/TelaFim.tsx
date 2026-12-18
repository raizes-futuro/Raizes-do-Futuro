/* ---------------------------------------------------------------------------
   Confirmação e resultado.

   Duas responsabilidades, e a segunda é delicada: contar ao catador que o
   registro foi sinalizado para conferência.

   O texto foi escrito com cuidado para não acusar ninguém. O sistema comparou
   fotos e horários, achou uma coincidência, e pediu que uma pessoa olhasse.
   Isso é diferente de "você fez algo errado", e a diferença precisa aparecer na
   tela, porque quem lê está trabalhando e vai ler rápido.

   O registro é guardado de qualquer forma. Sinalização nunca impede a coleta de
   existir: ela chama alguém para conferir.
--------------------------------------------------------------------------- */
import React from 'react';
import type { ClasseMaterial, Sinalizacao } from '../../dominio/tipos.js';
import type { FamiliaDaLista } from '../../nuvem/familias.js';
import { ROTULOS_MATERIAL } from '../material.js';
import { IconeAtencao, IconeConfere } from '../icones.js';

/** Onde a coleta está sendo feita, do jeito que a tela sabe neste momento. */
export type EstadoLocal =
  | { fase: 'buscando' }
  | { fase: 'achou'; texto: string }
  | { fase: 'sem' };

/** A escolha da família, do jeito que a tela sabe. */
export interface EscolhaFamilia {
  /** Com login feito. Sem login, a pergunta não aparece. */
  pergunta: boolean;
  /** null: o celular ainda não recebeu a lista. */
  lista: FamiliaDaLista[] | null;
  ultima: number | null;
  /** undefined = ainda não escolheu; null = não é de família cadastrada. */
  valor: number | null | undefined;
  aoEscolher: (id: number | null | undefined) => void;
}

interface PropsConfirmacao {
  familia: EscolhaFamilia;
  material: ClasseMaterial;
  pesoTexto: string;
  /** Ponto fixo configurado para o aparelho, ou null quando não há. */
  pontoColetaId: string | null;
  local: EstadoLocal;
  aoBuscarLocal: () => void;
  /** A foto vai para a coordenação (envio ligado e termo aceito)? */
  fotoVaiParaBase: boolean;
  salvando: boolean;
  aoSalvar: () => void;
  aoVoltar: () => void;
}

export function TelaConfirmacao({
  material, pesoTexto, pontoColetaId, local, aoBuscarLocal, familia, fotoVaiParaBase, salvando, aoSalvar, aoVoltar,
}: PropsConfirmacao) {
  const falta = familia.pergunta && Boolean(familia.lista?.length) && familia.valor === undefined;
  const ultima = familia.lista?.find(f => f.id === familia.ultima);
  return (
    <>
      <div className="campo-corpo">
        <button className="botao-voltar" onClick={aoVoltar}>← Voltar</button>
        <h2 className="campo-pergunta">Confere?</h2>

        <div className="resumo">
          <div className="resumo-linha"><span>Material</span><b>{ROTULOS_MATERIAL[material]}</b></div>
          <div className="resumo-linha"><span>Peso</span><b>{pesoTexto} kg</b></div>
          {pontoColetaId && (
            <div className="resumo-linha"><span>Ponto</span><b>{pontoColetaId}</b></div>
          )}
          <div className="resumo-linha">
            <span>Local</span>
            <b>{local.fase === 'achou' ? local.texto : local.fase === 'buscando' ? 'Procurando…' : 'Sem localização'}</b>
          </div>
        </div>

        {familia.pergunta && familia.lista && familia.lista.length > 0 && (
          <label className="campo-familia">
            De qual família é esta coleta?
            <select
              value={familia.valor === undefined ? '' : String(familia.valor ?? 'nenhuma')}
              onChange={e => familia.aoEscolher(
                e.target.value === '' ? undefined : e.target.value === 'nenhuma' ? null : Number(e.target.value))}
            >
              <option value="">Escolha a família</option>
              {ultima && <option value={ultima.id}>{ultima.codigo} (a última)</option>}
              {familia.lista.filter(f => f !== ultima).map(f => <option key={f.id} value={f.id}>{f.codigo}</option>)}
              <option value="nenhuma">Não é de família cadastrada</option>
            </select>
          </label>
        )}
        {familia.pergunta && familia.lista === null && (
          <p className="campo-dica">
            Este celular ainda não recebeu a lista de famílias. Se a coleta for de uma família,
            ligue a internet e espere a lista aparecer aqui antes de guardar.
          </p>
        )}

        {local.fase === 'sem' && (
          <div className="aviso">
            <b className="aviso-titulo"><IconeAtencao tamanho={24} /> O celular não informou o local.</b>
            <span>Ligue a localização do celular e permita o uso neste aplicativo. Se não der, pode guardar assim mesmo.</span>
            <button className="botao botao-secundario" onClick={aoBuscarLocal}>Tentar de novo</button>
          </div>
        )}

        <p className="campo-dica">
          {fotoVaiParaBase
            ? 'Uma cópia da foto vai para a coordenação quando houver internet.'
            : 'A foto fica guardada só neste celular.'}
        </p>
      </div>

      <div className="campo-rodape">
        <button className="botao botao-principal" disabled={salvando || falta} onClick={aoSalvar}>
          {falta ? 'Escolha a família' : salvando ? 'Guardando…' : <><IconeConfere tamanho={26} /> Guardar coleta</>}
        </button>
      </div>
    </>
  );
}

interface PropsSucesso {
  pesoTexto: string;
  /** Onde ficou registrada: "Perto de Salvador, BA" ou "Sem localização". */
  local: string;
  material: ClasseMaterial;
  /** Código da família, quando a coleta é de uma. */
  familia: string | null;
  sinalizacoes: Sinalizacao[];
  aoNovaColeta: () => void;
  aoVerFila: () => void;
}

export function TelaSucesso({
  pesoTexto, local, material, familia, sinalizacoes, aoNovaColeta, aoVerFila,
}: PropsSucesso) {
  return (
    <>
      <div className="campo-corpo">
        <div className="sucesso">
          <span className="marca"><IconeConfere tamanho={44} /></span>
          <h2 className="campo-pergunta">Coleta guardada</h2>
          <p className="campo-dica">
            {pesoTexto} kg de {ROTULOS_MATERIAL[material]}. Vai subir sozinha quando pegar internet.
          </p>
          <p className="campo-dica"><b>Local:</b> {local}</p>
          {familia && (
            <p className="campo-dica">
              <b>Família:</b> {familia}. A coleta aparece no app dela depois que a coordenação aprovar.
            </p>
          )}
        </div>

        {sinalizacoes.length > 0 && (
          <div className="aviso">
            <b className="aviso-titulo"><IconeAtencao tamanho={24} /> Esta coleta vai passar por conferência.</b>
            <span>
              {sinalizacoes.length === 1
                ? 'O aplicativo achou uma coincidência com outro registro:'
                : 'O aplicativo achou coincidências com outros registros:'}
            </span>
            <ul className="aviso-lista">
              {sinalizacoes.map(s => <li key={s.codigo}>{s.motivo}</li>)}
            </ul>
            <span>A coleta está guardada. A coordenação vai olhar e falar com você.</span>
          </div>
        )}
      </div>

      <div className="campo-rodape">
        <button className="botao botao-principal" onClick={aoNovaColeta}>+ Nova coleta</button>
        <button className="botao botao-secundario" onClick={aoVerFila}>Ver minhas coletas</button>
      </div>
    </>
  );
}
