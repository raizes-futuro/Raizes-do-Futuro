/* ---------------------------------------------------------------------------
   A lista de famílias para o app de campo: só número e código, nunca nome.

   Fica guardada no aparelho porque a escolha acontece na praia, sem internet. A
   base só devolve família com autorização ativa; quem retirou a autorização some
   daqui na atualização seguinte, e sair da conta apaga a lista.
--------------------------------------------------------------------------- */
export interface FamiliaDaLista { id: number; codigo: string }

const CHAVE_LISTA = 'raizes-validacao:familias';
const CHAVE_ULTIMA = 'raizes-validacao:ultima-familia';

/** `null`: este aparelho nunca recebeu a lista. Vazia é outra coisa: não há família. */
export function familiasGuardadas(): FamiliaDaLista[] | null {
  try {
    const lista = JSON.parse(localStorage.getItem(CHAVE_LISTA) ?? 'null') as unknown;
    return Array.isArray(lista) ? lista as FamiliaDaLista[] : null;
  } catch { return null; }
}

export function guardarFamilias(lista: FamiliaDaLista[]): void {
  try { localStorage.setItem(CHAVE_LISTA, JSON.stringify(lista)); } catch { /* modo privado */ }
}

/** A última escolhida aparece no topo da lista. Não vem marcada: coleta na
 *  família errada é renda na conta errada. */
export function ultimaFamilia(): number | null {
  try { return Number(localStorage.getItem(CHAVE_ULTIMA)) || null; } catch { return null; }
}

export function lembrarFamilia(id: number | null): void {
  if (id === null) return;
  try { localStorage.setItem(CHAVE_ULTIMA, String(id)); } catch { /* modo privado */ }
}

export function esquecerFamilias(): void {
  try {
    localStorage.removeItem(CHAVE_LISTA);
    localStorage.removeItem(CHAVE_ULTIMA);
  } catch { /* modo privado */ }
}
