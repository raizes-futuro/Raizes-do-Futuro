/* Onde a coleta foi feita: nome certo, e nunca um lugar inventado. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { geohashCodificar } from '../../src/validacao/antifraude/geohash.js';
import { detectarPilhaRecontada, detectarSequenciaImprovavel } from '../../src/validacao/antifraude/deteccoes.js';
import { descreverLocal, SEM_LOCALIZACAO } from '../../src/validacao/local/descrever-local.js';
import type { Municipio } from '../../src/validacao/local/descrever-local.js';
import { montarRegistro } from '../../src/validacao/dominio/registro.js';
import type { ConteudoRegistro, RegistroEvidencia } from '../../src/validacao/dominio/tipos.js';
import { conteudoDeTeste } from './fixtures.js';

const lista: Municipio[] = JSON.parse(
  readFileSync(new URL('../../public/dados/municipios.json', import.meta.url), 'utf8'));
const em = (lat: number, lng: number) => descreverLocal(geohashCodificar(lat, lng), lista).texto;

describe('nome do local', () => {
  it.each([
    [-12.9777, -38.5016, 'Perto de Salvador, BA'],
    [-23.5505, -46.6333, 'Perto de São Paulo, SP'],
    [-3.1190, -60.0217, 'Perto de Manaus, AM'],
    [-30.0346, -51.2177, 'Perto de Porto Alegre, RS'],
    [2.8235, -60.6758, 'Perto de Boa Vista, RR'],
    [-13.6540, -38.9250, 'Ilha de Boipeba, Cairu, BA'], // Moreré
  ])('%f, %f → %s', (lat, lng, nome) => expect(em(lat, lng)).toBe(nome));

  it('no meio do oceano, mostra a coordenada e não uma cidade', () => {
    expect(em(-15, -25)).toBe('-15.000, -25.000');
  });

  it('sem localização, diz que não tem', () => {
    expect(descreverLocal(null, lista)).toMatchObject({ texto: SEM_LOCALIZACAO, urlMapa: null });
  });

  it('sem a lista de cidades (offline na primeira vez), mostra a coordenada', () => {
    expect(descreverLocal(geohashCodificar(-12.9777, -38.5016), null).texto).toMatch(/^-12\.97\d, -38\.50\d$/);
  });

  it('avisa do lugar que o app antigo gravava sem GPS, e só nas coletas antigas', () => {
    expect(descreverLocal('7js6dd7', lista, '2026-12-10T12:00:00.000Z').aviso).toBeTruthy();
    expect(descreverLocal('7js6dd7', lista, '2027-02-10T12:00:00.000Z').aviso).toBeNull();
  });
});

describe('antifraude sem localização', () => {
  const uuid = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
  const par = (a: Partial<ConteudoRegistro>, b: Partial<ConteudoRegistro>): [ConteudoRegistro, RegistroEvidencia[]] => [
    conteudoDeTeste({ id: uuid(2), timestampDispositivo: '2026-12-16T12:20:00.000Z', ...a }),
    [montarRegistro(conteudoDeTeste({ id: uuid(1), timestampDispositivo: '2026-12-16T12:00:00.000Z', ...b }), [])],
  ];

  it('desligar o GPS não escapa da pilha recontada do mesmo coletor', () => {
    const achado = detectarPilhaRecontada(...par({ geohash: null }, {}));
    expect(achado?.codigo).toBe('pilha_recontada');
    expect(achado?.motivo).not.toContain('metros');
  });

  it('não acusa coletores diferentes quando falta o local de um deles', () => {
    expect(detectarPilhaRecontada(...par({ geohash: null, coletorPseudonimo: 'b'.repeat(64) }, {}))).toBeNull();
  });

  it('não inventa deslocamento impossível', () => {
    const longe = geohashCodificar(-23.5505, -46.6333);
    expect(detectarSequenciaImprovavel(...par({ geohash: longe, pesoKg: 5 }, {}))?.motivo).toBeTruthy();
    expect(detectarSequenciaImprovavel(...par({ geohash: null, pesoKg: 5 }, {}))).toBeNull();
  });
});
