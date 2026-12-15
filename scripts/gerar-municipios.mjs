/* Gera public/dados/municipios.json: [nome, UF, latitude, longitude] da sede de
   todos os municípios do Brasil. O app usa a lista para dizer "perto de tal cidade"
   sem internet e sem mandar a localização da coleta para serviço nenhum.

     node scripts/gerar-municipios.mjs

   Fonte: github.com/kelvins/municipios-brasileiros (licença MIT, dados do IBGE). */
import { writeFileSync } from 'node:fs';

const BASE = 'https://raw.githubusercontent.com/kelvins/municipios-brasileiros/main/csv/';
const ler = async nome => {
  const r = await fetch(BASE + nome);
  if (!r.ok) throw new Error(`${nome}: ${r.status}`);
  const [cabecalho, ...linhas] = (await r.text()).replace(/^\uFEFF/, '').trim().split(/\r?\n/);
  const colunas = cabecalho.split(',');
  return linhas.map(l => Object.fromEntries(l.split(',').map((v, i) => [colunas[i], v])));
};

const ufs = new Map((await ler('estados.csv')).map(e => [e.codigo_uf, e.uf]));
const lista = (await ler('municipios.csv')).map(m =>
  [m.nome, ufs.get(m.codigo_uf), Number(Number(m.latitude).toFixed(3)), Number(Number(m.longitude).toFixed(3))]);

if (lista.length < 5570 || lista.some(([n, uf, a, o]) => !n || !uf || !Number.isFinite(a) || !Number.isFinite(o))) {
  throw new Error(`lista incompleta ou inválida (${lista.length} municípios)`);
}
writeFileSync(new URL('../public/dados/municipios.json', import.meta.url), JSON.stringify(lista) + '\n');
console.log(`${lista.length} municípios`);
