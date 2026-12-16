import { useEffect, useRef } from 'react';
import { Botao, juntar, useMovimentoReduzido } from '../components/ui';
import type { Simbolo3D } from '../components/brand/raizes-logo-3d.js';
import MARCADORES from './capa-marcadores.json';
import { ENDERECOS } from '../navegacao/rotas';
import './capa.css';

/* ---------------------------------------------------------------------------
   A capa da página inicial: um vídeo aéreo que anda com a rolagem.

   A seção é alta (620vh) e o "palco" gruda no topo. A posição da rolagem
   (0 a 1) comanda tudo, num laço de requestAnimationFrame que escreve direto
   no DOM, sem renderizar o React a cada quadro:

     · o quadro do vídeo (até 80% da rolagem);
     · os marcadores, que seguem pontos do vídeo quadro a quadro
       (capa-marcadores.json: 240 quadros, coordenadas de 0 a 1 sobre o
       vídeo de 1280×720, ajustadas ao object-fit: cover);
     · os textos e as quatro etapas, cada um na sua faixa (data-a, data-b);
     · no fim, o símbolo da logo em 3D surge à direita.

   O vídeo (9,6 MB) é baixado inteiro antes de aparecer: buscar quadros soltos
   de um arquivo pela rede faz a imagem travar ao rolar. Até lá, e para quem
   pediu economia de dados, fica a foto (poster.jpg). O three.js só é baixado
   quando a rolagem chega perto do fim.

   Com prefers-reduced-motion nada disso roda: a capa vira a foto com o título
   e as quatro etapas, numa altura normal.

   O projeto está em implantação: as imagens são ilustrativas e os marcadores
   descrevem como o ciclo VAI funcionar ("previsto").
--------------------------------------------------------------------------- */

const VIDEO = '/brand/fotos/capa/hero.mp4';
const POSTER = '/brand/fotos/capa/poster.jpg';

/** Quadros rastreados em capa-marcadores.json. */
const QUADROS = 240;
/** O vídeo termina em 80% da rolagem; o resto é o fechamento com o símbolo. */
const FIM_DO_VIDEO = 0.8;

type Ponto = keyof typeof MARCADORES;

const entre = (el: HTMLElement, p: number) => p >= Number(el.dataset.a) && p < Number(el.dataset.b);
/** Curva suave de 0 a 1 entre `a` e `b`. */
const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Converte a posição de um ponto no vídeo para a tela, como o object-fit: cover faz. */
function naTela(ponto: Ponto, quadro: number, largura: number, altura: number): [number, number, number] {
  const trilha = MARCADORES[ponto];
  const i = Math.min(QUADROS - 1, Math.floor(quadro));
  const j = Math.min(QUADROS - 1, i + 1);
  const t = quadro - i;
  const [xi = 0, yi = 0] = trilha[i] ?? [];
  const [xj = xi, yj = yi] = trilha[j] ?? [];
  const escala = Math.max(largura / 1280, altura / 720);
  const ox = (largura - 1280 * escala) / 2;
  const oy = (altura - 720 * escala) / 2;
  return [ox + (xi + (xj - xi) * t) * 1280 * escala, oy + (yi + (yj - yi) * t) * 720 * escala, escala];
}

/** Quem pediu economia de dados (ou está no 2G) fica com a foto. */
function economizarDados(): boolean {
  const conexao = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(conexao?.saveData) || /(^|-)2g$/.test(conexao?.effectiveType ?? '');
}

export function Capa({ id = 'inicio' }: { id?: string }) {
  const reduzido = useMovimentoReduzido();
  const secao = useRef<HTMLElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const tinta = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const folha = useRef<HTMLCanvasElement>(null);
  const etapas = useRef<HTMLOListElement>(null);
  const barra = useRef<HTMLElement>(null);

  useEffect(() => {
    const s = secao.current;
    const pal = palco.current;
    const vid = video.current;
    const tin = tinta.current;
    const marcas = hud.current;
    const lista = etapas.current;
    const bar = barra.current;
    if (reduzido || !s || !pal || !vid || !tin || !marcas || !lista || !bar) return undefined;

    let vivo = true;
    let duracao = 10;
    let pronto = false;
    let ultimoQuadro = -1;
    let alvo = 0;
    let atual = 0;
    let visivel = true;
    let quadro = 0;
    let urlVideo = '';
    let simbolo: Simbolo3D | null = null;
    let pediuSimbolo = false;

    const itens = Array.from(marcas.children) as HTMLElement[];
    const blocos = Array.from(s.querySelectorAll<HTMLElement>('.capa__bloco'));
    const passos = Array.from(lista.children) as HTMLElement[];

    /* O vídeo inteiro antes de mostrar (ver o comentário do topo). */
    if (!economizarDados()) {
      fetch(VIDEO)
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.blob();
        })
        .then((blob) => {
          if (!vivo) return;
          urlVideo = URL.createObjectURL(blob);
          vid.addEventListener(
            'loadeddata',
            () => {
              duracao = vid.duration || 10;
              pronto = true;
              vid.classList.add('pronto');
            },
            { once: true },
          );
          vid.src = urlVideo;
          vid.load();
        })
        .catch(() => {
          /* Sem vídeo, a foto continua: a capa funciona do mesmo jeito. */
        });
    }

    /* O símbolo 3D só quando a rolagem chega perto do fim (o three.js é grande). */
    const pedirSimbolo = () => {
      pediuSimbolo = true;
      const canvas = folha.current;
      if (!canvas) return;
      Promise.all([import('three'), import('../components/brand/raizes-logo-3d.js')])
        .then(([THREE, { criarSimbolo3D }]) => {
          if (!vivo) return;
          simbolo = criarSimbolo3D(canvas, THREE, { distancia: 520 });
        })
        .catch(() => {
          /* Sem WebGL, a capa fecha só com o texto. */
        });
    };

    const medir = () => {
      const r = s.getBoundingClientRect();
      alvo = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
    };

    const desenhar = (agora: number) => {
      quadro = requestAnimationFrame(desenhar);
      if (!visivel) return;

      atual += (alvo - atual) * 0.12;
      const p = atual;
      const tempo = Math.min(1, p / FIM_DO_VIDEO);
      const f = tempo * (QUADROS - 1);

      if (pronto) {
        const t = tempo * (duracao - 0.05);
        if (Math.abs(t - ultimoQuadro) > 1 / 30) {
          vid.currentTime = t;
          ultimoQuadro = t;
        }
      }

      const largura = window.innerWidth;
      const altura = pal.clientHeight;
      for (const el of itens) {
        const ligado = entre(el, p);
        el.classList.toggle('ativo', ligado);
        if (!ligado) continue;
        const [x, y, escala] = naTela(el.dataset.k as Ponto, f, largura, altura);
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        if (el.classList.contains('capa-marcador')) el.classList.toggle('abaixo', y < 200);
        if (el.classList.contains('capa-mira')) el.style.setProperty('--w', `${Math.max(90, 150 * escala * (1 + tempo * 1.6))}px`);
        if (el.classList.contains('capa-leitura')) {
          el.style.setProperty('--w', `${Math.max(80, (70 + tempo * 190) * escala * 1.2)}px`);
          el.style.setProperty('--h', `${Math.max(70, (60 + tempo * 150) * escala * 1.1)}px`);
        }
      }

      for (const b of blocos) b.classList.toggle('ativo', entre(b, p));
      lista.classList.toggle('ativo', p >= 0.12);
      for (const li of passos) {
        li.classList.toggle('ativo', entre(li, p));
        li.classList.toggle('feito', p >= Number(li.dataset.b));
      }

      bar.style.width = `${p * 100}%`;
      tin.style.setProperty('--escuro', (suave(0.8, 0.92, p) * 0.45).toFixed(3));

      if (p > 0.6 && !pediuSimbolo) pedirSimbolo();
      if (simbolo) {
        const g = suave(0.82, 0.95, p);
        const t = agora / 1000;
        const celular = largura < 700;
        const { suporte, camera } = simbolo;
        suporte.visible = g > 0.001;
        suporte.position.set(celular ? 20 : -camera.aspect * 70 + 20, (celular ? -22 : 34) + Math.sin(t * 0.7) * 2.5, 0);
        suporte.scale.set(g, -g, g);
        suporte.rotation.y = Math.sin(t * 0.45) * 0.32 + (1 - g) * 2.2;
        suporte.rotation.x = Math.sin(t * 0.35) * 0.04;
        simbolo.renderizar();
      }
    };

    const observador = new IntersectionObserver((e) => {
      visivel = Boolean(e[0]?.isIntersecting);
    });
    observador.observe(s);
    window.addEventListener('scroll', medir, { passive: true });
    window.addEventListener('resize', medir);
    medir();
    quadro = requestAnimationFrame(desenhar);

    return () => {
      vivo = false;
      cancelAnimationFrame(quadro);
      observador.disconnect();
      window.removeEventListener('scroll', medir);
      window.removeEventListener('resize', medir);
      simbolo?.desmontar();
      vid.removeAttribute('src');
      vid.load();
      if (urlVideo) URL.revokeObjectURL(urlVideo);
    };
  }, [reduzido]);

  return (
    <section ref={secao} id={id} aria-label="Como o ciclo vai funcionar" className={juntar('capa-inicio', reduzido && 'capa--estatica')}>
      <div ref={palco} className="capa__palco">
        <img
          className="capa__poster"
          src={POSTER}
          alt="Vista aérea de morros com mata, mar ao fundo e um ponto de coleta de recicláveis coberto"
        />
        <video ref={video} className="capa__video" muted playsInline preload="none" aria-hidden="true" />
        <div ref={tinta} className="capa__tinta" />

        <div ref={hud} className="capa__hud" aria-hidden="true">
          <div className="capa-marcador" data-k="telhado" data-a="0.12" data-b="0.36">
            <i />
            <span>
              <b>Ponto de coleta parceiro</b>
              <code>PC-01 · previsto</code>
            </span>
          </div>
          <div className="capa-mira" data-k="sacos" data-a="0.12" data-b="0.34">
            <u />
            <u />
            <u />
            <u />
          </div>
          <div className="capa-leitura" data-k="sacos" data-a="0.36" data-b="0.58">
            <em />
            <u />
            <u />
            <u />
            <u />
            <span>
              <code>registro em campo</code>
              PET · alumínio
            </span>
          </div>
          <div className="capa-marcador" data-k="balanca" data-a="0.38" data-b="0.58">
            <i />
            <span>
              <b>Pesagem</b>
              <code>peso · foto (pHash)</code>
            </span>
          </div>
          <div className="capa-marcador" data-k="cartao" data-a="0.42" data-b="0.58">
            <i />
            <span>
              <b>Pilha recontada</b>
              <code>sequência ok</code>
            </span>
          </div>
          <div className="capa-marcador ok" data-k="telhado" data-a="0.58" data-b="0.8">
            <i />
            <span>
              <b>Evidência on-chain</b>
              <code>Relatório de Circularidade</code>
            </span>
          </div>
          <div className="capa-divisao" data-k="cartao" data-a="0.6" data-b="0.8">
            <small>Divisão por código</small>
            <dl>
              <dt>Renda direta</dt>
              <dd>60%</dd>
              <dt>Fundo Infância</dt>
              <dd>25%</dd>
              <dt>Operação</dt>
              <dd>15%</dd>
            </dl>
          </div>
        </div>

        <canvas ref={folha} className="capa__folha" aria-hidden="true" />

        <div className="capa__bloco capa__inicio ativo" data-a="0" data-b="0.12">
          <h1 className="capa__titulo">
            Do resíduo à proteção
            <br />
            da infância
          </h1>
          <p className="capa__subtitulo">Coleta verificada por IA, paga por contrato, com parte garantida para as crianças.</p>
          <span className="capa__dica">
            <i />
            role para descer
          </span>
        </div>

        <ol ref={etapas} className="capa__etapas">
          <li data-n="1" data-a="0.12" data-b="0.36">
            <b>Coleta</b>
          </li>
          <li data-n="2" data-a="0.36" data-b="0.58">
            <b>Validação</b>
          </li>
          <li data-n="3" data-a="0.58" data-b="0.8">
            <b>Prova e receita</b>
          </li>
          <li data-n="4" data-a="0.8" data-b="1.01">
            <b>Cofre e infância</b>
          </li>
        </ol>

        <div className="capa__bloco capa__fim" data-a="0.84" data-b="1.01">
          <h2>
            Cada quilo com prova,
            <br />
            cada real dividido
            <br />
            por contrato
          </h2>
          <Botao variante="claro" href={`${ENDERECOS.contato}?tipo=investimento`}>
            Investir
          </Botao>
        </div>

        <div className="capa__progresso" aria-hidden="true">
          <i ref={barra} />
        </div>
      </div>
    </section>
  );
}
