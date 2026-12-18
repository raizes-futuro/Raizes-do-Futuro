/* O aceite de quem coleta: prova certa, da pessoa certa, e que dá para retirar. */
import { createHash } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as auth from '../../src/lib/auth.js';
import {
  aceitar, aceiteVale, lerAceite, retirar, sincronizarAceite, TERMO_LIBERADO, TEXTO_TERMO_COLETOR, textoPronto,
} from '../../src/validacao/termo/termo-coletor.js';

const CFG = { url: 'https://base.teste', anonKey: 'k' };
const guardado = new Map<string, string>();

beforeEach(() => {
  guardado.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => guardado.get(k) ?? null,
    setItem: (k: string, v: string) => { guardado.set(k, v); },
    removeItem: (k: string) => { guardado.delete(k); },
  });
  auth._definirSessao({
    access_token: 't', refresh_token: 'r', expira_em: Date.now() + 3_600_000,
    usuario: { id: 'ana', email: 'a@a' }, papel: { papel: 'coletor', nome: 'Ana' },
  } as never);
});

/** Base que grava o que recebeu. `retirados` imita o filtro retirado_em=is.null. */
function base() {
  const pedidos: Array<{ metodo: string; corpo: Record<string, unknown> | null }> = [];
  let retirado: string | null = null;
  const buscar = (async (_url: string, init: RequestInit) => {
    const corpo = init.body ? JSON.parse(String(init.body)) as Record<string, unknown> : null;
    pedidos.push({ metodo: init.method ?? 'GET', corpo });
    if (init.method === 'POST') return new Response('', { status: 201 });
    if (init.method === 'PATCH') {
      const mudou = retirado === null;
      retirado ??= String(corpo?.['retirado_em']);
      return new Response(JSON.stringify(mudou ? [{}] : []), { status: 200 });
    }
    return new Response(JSON.stringify([{ retirado_em: retirado }]), { status: 200 });
  }) as unknown as typeof fetch;
  return { pedidos, buscar };
}

describe('termo de quem coleta', () => {
  it('não é liberado enquanto houver campo por preencher', () => {
    if (TERMO_LIBERADO) expect(TEXTO_TERMO_COLETOR).not.toMatch(/\[|\]/);
    expect(textoPronto('Para fazer um pedido: [nome e telefone].')).toBe(false);
  });

  it('não é liberado com a organização de teste, mesmo aprovado', () => {
    expect(textoPronto('Responsável: Organização de teste, CNPJ 00.000.000/0000-00.')).toBe(false);
    expect(textoPronto('Responsável: Associação X, CNPJ 00.000.000/0000-00.')).toBe(false);
    expect(textoPronto('Responsável: Associação X, CNPJ 12.345.678/0001-95. Pedidos: Ana, (71) 90000-0000.')).toBe(true);
  });

  it('guarda o hash do texto exato, a versão e quem aceitou', async () => {
    const aceite = await aceitar('ana');
    expect(aceite.hash).toBe(createHash('sha256').update(TEXTO_TERMO_COLETOR).digest('hex'));
    expect(lerAceite()).toEqual(aceite);
  });

  it('vale para quem aceitou, e não para outra conta no mesmo celular', async () => {
    const aceite = await aceitar('ana');
    expect(aceiteVale(aceite, 'ana')).toBe(true);
    expect(aceiteVale(aceite, null)).toBe(true); // saiu da conta, continua sem internet
    expect(aceiteVale(aceite, 'joao')).toBe(false);
    expect(aceiteVale(await aceitar(null), 'ana')).toBe(false); // entrou depois: aceita na conta dela
  });

  it('não vale para outra versão nem depois de retirado', async () => {
    const aceite = await aceitar('ana');
    expect(aceiteVale({ ...aceite, versao: 'termo-coletor-v0' }, 'ana')).toBe(false);
    expect(aceiteVale(retirar(aceite), 'ana')).toBe(false);
  });

  it('sobe uma vez só, em nome de quem aceitou', async () => {
    const b = base();
    await aceitar('ana');
    await sincronizarAceite(CFG, 'ana', b);
    await sincronizarAceite(CFG, 'ana', b);
    expect(b.pedidos).toHaveLength(1);
    expect(b.pedidos[0]?.corpo).toMatchObject({ user_id: 'ana', versao_termo: 'termo-coletor-v1' });
  });

  it('não sobe o aceite de uma pessoa na conta de outra', async () => {
    const b = base();
    await aceitar('ana');
    await sincronizarAceite(CFG, 'joao', b);
    expect(b.pedidos).toHaveLength(0);
  });

  it('retirada feita sem internet sobe depois, aceite primeiro', async () => {
    const b = base();
    retirar(await aceitar('ana'));
    const fim = await sincronizarAceite(CFG, 'ana', b);
    expect(b.pedidos.map(p => p.metodo)).toEqual(['POST', 'PATCH']);
    expect(fim?.retiradaEnviadaEm).toBeTruthy();
  });

  it('se a resposta da retirada se perdeu, confirma em vez de falhar', async () => {
    const b = base();
    retirar(await aceitar('ana'));
    await sincronizarAceite(CFG, 'ana', b);
    const { retiradaEnviadaEm: _, ...resto } = lerAceite()!;
    guardado.set('raizes-validacao:aceite-termo', JSON.stringify({ ...resto, retiradaEnviadaEm: null }));
    expect((await sincronizarAceite(CFG, 'ana', b))?.retiradaEnviadaEm).toBeTruthy();
  });
});
