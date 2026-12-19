import { useEffect, useState } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';
/** Posto no <html> pelo botão "Pausar animações" do painel de acessibilidade do site. */
const ATRIBUTO = 'data-a11y-movimento';

function pedeMenosMovimento(): boolean {
  if (typeof document !== 'undefined' && document.documentElement.hasAttribute(ATRIBUTO)) return true;
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(CONSULTA).matches
    : false;
}

/**
 * `true` quando a pessoa pediu menos movimento no sistema ou no botão
 * "Pausar animações" do site.
 *
 * O CSS já desliga transições com `motion-reduce:`. Este hook é para o que o
 * JavaScript anima (carrossel, cartões empilhados), que o CSS não alcança.
 * Acompanha a mudança ao vivo, sem precisar recarregar a página.
 */
export function useMovimentoReduzido(): boolean {
  const [reduzido, setReduzido] = useState(pedeMenosMovimento);

  useEffect(() => {
    const mudar = () => setReduzido(pedeMenosMovimento());
    const consulta = typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA) : null;
    consulta?.addEventListener('change', mudar);
    // O botão do site muda um atributo no <html>: acompanha sem depender do módulo dele.
    const observador = typeof MutationObserver === 'undefined' ? null : new MutationObserver(mudar);
    observador?.observe(document.documentElement, { attributes: true, attributeFilter: [ATRIBUTO] });
    return () => {
      consulta?.removeEventListener('change', mudar);
      observador?.disconnect();
    };
  }, []);

  return reduzido;
}
