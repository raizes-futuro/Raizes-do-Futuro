/* ---------------------------------------------------------------------------
   O termo de quem coleta: o texto, e a prova de que a pessoa aceitou.

   O texto mora no código pelo mesmo motivo do termo da família
   (src/estado/store.jsx): o hash gravado tem de ser o DESTE texto.

   O aceite é da PESSOA, e não do aparelho. Se outra conta entrar no mesmo
   celular, o termo aparece de novo.

   TERMO_LIBERADO = false enquanto a revisão jurídica não termina e houver campo
   entre colchetes. Assim:
     · o app não pede aceite a ninguém
     · nenhuma foto sobe, nem com VITE_ENVIAR_FOTOS=sim
     · campo.html?ver-termo mostra a tela, sem gravar nada
   Para liberar: preencher os colchetes, trocar para true e aplicar a migração 10.
   Mudou o texto depois de liberado? Suba a versão: todo mundo aceita de novo.
--------------------------------------------------------------------------- */
import type { ConfigSupabase } from '../../lib/auth.js';
import { enviarAceite, enviarRetirada } from '../nuvem/supabase.js';

export const TERMO_LIBERADO: boolean = false;
export const VERSAO_TERMO_COLETOR = 'termo-coletor-v1';

export const ABERTURA_TERMO =
  'Autorizo o Raízes do Futuro a guardar as fotos e o local aproximado das coletas que eu registrar neste aplicativo.';

export const ITENS_TERMO = [
  'Uma cópia da foto vai do celular para um armazenamento fechado na internet, sem link público, em um servidor que fica em [país].',
  'Só a coordenação do projeto vê essas fotos e o local das coletas.',
  'As fotos servem para duas coisas: conferir a coleta e ensinar o aplicativo a reconhecer os materiais.',
  'O registro leva o peso, o material, a data e o local aproximado, com uns 150 metros de precisão. Não leva meu nome nem o ponto exato.',
  'Devo fotografar só o material, sem pessoas, crianças, casas ou placas de carro.',
  'A foto fica no celular por 30 dias e no armazenamento por 90 dias, contados da coleta, e depois é apagada na limpeza mensal. Se a coleta estiver em conferência, a foto fica até a decisão.',
  'Para ensinar o aplicativo, as fotos são copiadas por um tempo curto para um computador da coordenação e apagadas dele no fim.',
  'Depois que a foto é apagada, o aplicativo continua usando o que aprendeu com ela, mas não guarda a imagem.',
  'A foto e o local fazem parte do registro: sem esta autorização, não é possível registrar coletas no aplicativo.',
  'Posso retirar a autorização ou pedir para ver ou apagar minhas fotos a qualquer momento, sem custo. Se eu retirar, paro de registrar coletas, e o que já recebi continua sendo meu.',
];

export const CONTATO_TERMO = 'Responsável pelos dados: [organização e CNPJ]. Para fazer um pedido: [nome e telefone].';

/** O texto exato que vira hash. */
export const TEXTO_TERMO_COLETOR = [
  ABERTURA_TERMO, '', 'Sei que:', ...ITENS_TERMO.map(i => `· ${i}`), '', CONTATO_TERMO,
].join('\n');

export interface AceiteTermo {
  id: string;
  versao: string;
  hash: string;
  aceitoEm: string;
  /** Conta que estava conectada no aceite, ou null se não havia nenhuma. */
  usuarioId: string | null;
  enviadoEm: string | null;
  retiradoEm: string | null;
  retiradaEnviadaEm: string | null;
}

const CHAVE = 'raizes-validacao:aceite-termo';

export function lerAceite(): AceiteTermo | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    return bruto ? JSON.parse(bruto) as AceiteTermo : null;
  } catch { return null; }
}

/** Lança se não conseguir gravar: aceite que some não é prova de nada. */
function guardar(aceite: AceiteTermo): AceiteTermo {
  localStorage.setItem(CHAVE, JSON.stringify(aceite));
  return aceite;
}

/** Este aceite vale para quem está usando o app agora? */
export function aceiteVale(aceite: AceiteTermo | null, usuarioId: string | null): boolean {
  return aceite !== null
    && aceite.versao === VERSAO_TERMO_COLETOR
    && aceite.retiradoEm === null
    && (usuarioId === null || aceite.usuarioId === usuarioId);
}

export async function aceitar(usuarioId: string | null, agora = new Date()): Promise<AceiteTermo> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(TEXTO_TERMO_COLETOR));
  return guardar({
    id: crypto.randomUUID(),
    versao: VERSAO_TERMO_COLETOR,
    hash: [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join(''),
    aceitoEm: agora.toISOString(),
    usuarioId, enviadoEm: null, retiradoEm: null, retiradaEnviadaEm: null,
  });
}

export function retirar(aceite: AceiteTermo, agora = new Date()): AceiteTermo {
  return guardar({ ...aceite, retiradoEm: agora.toISOString() });
}

/**
 * Leva o aceite, e a retirada se houve, para a base. Só em nome de quem aceitou.
 * Lança em falha; o que já foi fica marcado, e o resto vai na próxima.
 */
export async function sincronizarAceite(
  cfg: ConfigSupabase,
  usuarioId: string,
  opcoes: { agora?: () => Date; buscar?: typeof fetch } = {},
): Promise<AceiteTermo | null> {
  const agora = opcoes.agora ?? (() => new Date());
  let aceite = lerAceite();
  if (!aceite || aceite.usuarioId !== usuarioId) return aceite;
  if (!aceite.enviadoEm) {
    await enviarAceite(cfg, aceite, opcoes.buscar);
    aceite = guardar({ ...(lerAceite() ?? aceite), enviadoEm: agora().toISOString() });
  }
  if (aceite.retiradoEm && !aceite.retiradaEnviadaEm) {
    await enviarRetirada(cfg, aceite.id, aceite.retiradoEm, opcoes.buscar);
    aceite = guardar({ ...aceite, retiradaEnviadaEm: agora().toISOString() });
  }
  return aceite;
}
