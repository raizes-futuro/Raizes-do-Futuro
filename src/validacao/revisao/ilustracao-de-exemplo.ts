/* A "foto" dos cartões de exemplo.

   O dia de exemplo não tem foto de verdade, e inventar uma (uma foto qualquer
   de pilha de vidro) seria encenação: quem assiste acharia que aquela imagem
   saiu do celular de alguém. Então o cartão de exemplo mostra um desenho, e o
   desenho diz em letra legível que é ilustração. Serve para mostrar ONDE a foto
   aparece na conferência, sem fingir que ela existe. */
import type { ClasseMaterial } from '../dominio/tipos.js';
import { ROTULOS_MATERIAL } from '../campo/material.js';

const COR: Record<ClasseMaterial, string> = {
  PET: '#7fb3c8',
  plastico: '#d98c5f',
  aluminio: '#a9aeb3',
  vidro: '#6f9f7a',
  papelao: '#b98d5a',
  outros: '#8a8f7a',
};

/** Pilha de formas na cor do material, com a legenda "ilustração". Imagem SVG em data URL. */
export function ilustracaoDeExemplo(material: ClasseMaterial): string {
  const cor = COR[material] ?? COR.outros;
  const nome = ROTULOS_MATERIAL[material] ?? 'Material';
  // Posições fixas: a mesma coleta desenha sempre a mesma pilha.
  const pecas = [
    [110, 200, 46, 26], [170, 210, 50, 24], [230, 202, 44, 28], [290, 212, 48, 24],
    [140, 170, 46, 24], [200, 178, 52, 26], [260, 172, 46, 24], [175, 142, 44, 22], [235, 146, 46, 22],
  ].map(([x, y, rx, ry], i) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${cor}" fill-opacity="${0.75 + (i % 3) * 0.08}" stroke="#00000022" stroke-width="2"/>`,
  ).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">`
    + `<rect width="400" height="300" fill="#efe6d2"/>`
    + `<rect y="225" width="400" height="75" fill="#e3d5b6"/>`
    + pecas
    + `<rect x="16" y="16" width="270" height="30" rx="8" fill="#1f3a2bcc"/>`
    + `<text x="28" y="37" font-family="sans-serif" font-size="14" fill="#fff">Ilustração · exemplo sem foto real</text>`
    + `<text x="20" y="276" font-family="sans-serif" font-size="18" fill="#3b3a30">${nome}</text>`
    + `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
