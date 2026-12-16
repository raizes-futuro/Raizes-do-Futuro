import { useEffect, useState } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';

function pedeMenosMovimento(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(CONSULTA).matches
    : false;
}

/**
 * `true` quando a pessoa pediu menos movimento no sistema.
 *
 * O CSS já desliga transições com `motion-reduce:`. Este hook é para o que o
 * JavaScript anima (carrossel, cartões empilhados), que o CSS não alcança.
 * Acompanha a mudança ao vivo, sem precisar recarregar a página.
 */
export function useMovimentoReduzido(): boolean {
  const [reduzido, setReduzido] = useState(pedeMenosMovimento);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const consulta = window.matchMedia(CONSULTA);
    const mudar = () => setReduzido(consulta.matches);
    consulta.addEventListener('change', mudar);
    return () => consulta.removeEventListener('change', mudar);
  }, []);

  return reduzido;
}
