// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ENDERECO_VLIBRAS, VLibras } from './VLibras';

afterEach(cleanup);

describe('VLibras', () => {
  it('carrega o script do gov.br uma vez só, mesmo abrindo várias páginas', () => {
    render(<VLibras />);
    cleanup();
    render(<VLibras />);
    expect(document.querySelectorAll(`script[src="${ENDERECO_VLIBRAS}"]`)).toHaveLength(1);
  });
});
