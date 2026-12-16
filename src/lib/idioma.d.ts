/* Tipos de idioma.js, para o site novo (TypeScript). */

export type IdIdioma = 'pt' | 'en' | 'es';

export const IDIOMAS: ReadonlyArray<{ id: IdIdioma; rotulo: string; nome: string; html: string }>;

/** Traduz um texto fora do DOM. Sem tradução, devolve o original. */
export function traduzir(s: string): string;
export function idiomaAtual(): IdIdioma;
/** Avisa quando o idioma muda. Devolve a função que para de avisar. */
export function ouvirIdioma(f: () => void): () => void;
export function definirIdioma(id: IdIdioma): Promise<void>;
export function iniciarIdioma(): void;
