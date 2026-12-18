// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ENDERECOS,
  PAGINAS,
  codigoDoRastreio,
  corrigirEnderecoAntigo,
  enderecoDoHashAntigo,
  interceptarLinks,
  navegar,
  paginaDe,
} from './rotas';

describe('paginaDe', () => {
  it('cada endereço abre a sua página', () => {
    expect(paginaDe('/')).toBe('site');
    expect(paginaDe('/mapa')).toBe('mapa');
    expect(paginaDe('/contato?tipo=investimento')).toBe('contato');
    expect(paginaDe('/rastreio/RF-7K2M')).toBe('rastreio');
    expect(paginaDe('/investors')).toBe('investidores');
  });

  it('endereço desconhecido abre o site, como antes', () => {
    expect(paginaDe('/nao-existe')).toBe('site');
  });
});

describe('codigoDoRastreio', () => {
  it('lê o código da peça, com ou sem acento codificado', () => {
    expect(codigoDoRastreio('/rastreio/RF-7K2M')).toBe('RF-7K2M');
    expect(codigoDoRastreio(ENDERECOS.rastreio('RF ÇÃ'))).toBe('RF ÇÃ');
    expect(codigoDoRastreio('/rastreio')).toBe('');
  });
});

describe('enderecoDoHashAntigo', () => {
  it('leva os links antigos para os endereços novos', () => {
    expect(enderecoDoHashAntigo('#/contato?tipo=investimento')).toBe('/contato?tipo=investimento');
    expect(enderecoDoHashAntigo('#/painel')).toBe('/painel');
    expect(enderecoDoHashAntigo('#/familia')).toBe('/familia');
    expect(enderecoDoHashAntigo('#/investors')).toBe('/investors');
  });

  it('mantém o QR code já impresso nas etiquetas funcionando', () => {
    expect(enderecoDoHashAntigo('#/rastreio/RF-7K2M')).toBe('/rastreio/RF-7K2M');
  });

  it('a raiz antiga e o #/explorar abriam o mapa, e continuam abrindo', () => {
    expect(enderecoDoHashAntigo('#/')).toBe('/mapa');
    expect(enderecoDoHashAntigo('#/explorar')).toBe('/mapa');
  });

  it('#/site vira a raiz, guardando a seção pedida', () => {
    expect(enderecoDoHashAntigo('#/site')).toBe('/');
    expect(enderecoDoHashAntigo('#/site#faq')).toBe('/#faq');
  });

  it('rota antiga desconhecida vai para o site, não para um endereço que não existe', () => {
    expect(enderecoDoHashAntigo('#/qualquer')).toBe('/');
  });

  it('âncora de seção (#faq) não é link antigo', () => {
    expect(enderecoDoHashAntigo('#faq')).toBeNull();
    expect(enderecoDoHashAntigo('')).toBeNull();
  });
});

describe('vercel.json', () => {
  /* Sem a regra na Vercel, quem recarrega /contato recebe "página não
     encontrada". Este teste quebra se uma página nova esquecer a regra. */
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
    rewrites: Array<{ source: string; destination: string }>;
  };

  it('toda página tem a sua regra, apontando para o index.html', () => {
    const origens = new Set(vercel.rewrites.map(r => r.source));
    for (const segmento of Object.keys(PAGINAS).filter(s => s !== '')) {
      const esperado = segmento === 'rastreio' ? '/rastreio/:codigo' : `/${segmento}`;
      expect(origens, `falta a regra de /${segmento} no vercel.json`).toContain(esperado);
    }
    expect(vercel.rewrites.every(r => r.destination === '/index.html')).toBe(true);
  });

  it('não sobra regra de página que não existe mais', () => {
    for (const { source } of vercel.rewrites) {
      expect(Object.keys(PAGINAS)).toContain(source.split('/')[1]);
    }
  });
});

describe('no navegador', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'));
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('corrige o link antigo sem criar entrada nova no histórico', () => {
    window.history.replaceState(null, '', '/#/rastreio/RF-7K2M');
    const antes = window.history.length;
    expect(corrigirEnderecoAntigo()).toBe(true);
    expect(window.location.pathname).toBe('/rastreio/RF-7K2M');
    expect(window.location.hash).toBe('');
    expect(window.history.length).toBe(antes);
  });

  it('navegar troca o endereço e avisa quem está ouvindo', () => {
    let avisos = 0;
    const ouvir = () => (avisos += 1);
    window.addEventListener('rf:navegou', ouvir);
    navegar('/contato?tipo=investimento');
    window.removeEventListener('rf:navegou', ouvir);
    expect(window.location.pathname + window.location.search).toBe('/contato?tipo=investimento');
    expect(avisos).toBe(1);
  });

  it('link comum do site navega sem recarregar; link externo e nova aba passam direto', () => {
    const desligar = interceptarLinks();
    document.body.innerHTML = `
      <a id="interno" href="/painel">Painel</a>
      <a id="externo" href="https://exemplo.org/">Fora</a>
      <a id="aba" href="/contato" target="_blank">Contato</a>
      <a id="arquivo" href="/campo.html">Campo</a>`;
    /* Anota se o roteador segurou o clique e depois segura de qualquer jeito:
       o jsdom não sabe abrir outra página e reclamaria no console. */
    let segurou = false;
    const anotar = (e: Event) => {
      segurou = e.defaultPrevented;
      e.preventDefault();
    };
    window.addEventListener('click', anotar);
    const clicar = (id: string) => {
      document.getElementById(id)?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
      return segurou;
    };

    expect(clicar('interno')).toBe(true);
    expect(window.location.pathname).toBe('/painel');
    expect(clicar('externo')).toBe(false);
    expect(clicar('aba')).toBe(false);
    expect(clicar('arquivo')).toBe(false);
    window.removeEventListener('click', anotar);
    desligar();
  });
});
