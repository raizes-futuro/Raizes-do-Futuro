/**
 * Junta classes, ignorando as vazias e as condicionais falsas.
 *
 *   juntar('flex', ativo && 'bg-mata', className)
 *
 * Não resolve conflito entre classes (não é tailwind-merge): quem passa
 * `className` para um componente acrescenta layout (margem, largura,
 * posição), não troca cor nem tamanho. Para isso existem as variantes.
 */
export function juntar(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
