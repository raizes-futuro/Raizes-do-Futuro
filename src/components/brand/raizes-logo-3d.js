/**
 * Símbolo do Raízes do Futuro em 3D (three.js).
 * Mesma geometria do site: haste e conector em broto, folha em broto claro,
 * camada terracota atrás (a raiz) e a nervura como recorte em mata.
 *
 * Uso:
 *   import * as THREE from 'three'
 *   import { mountRaizesLogo3D } from './raizes-logo-3d.js'
 *   const stop = mountRaizesLogo3D(document.querySelector('canvas'), THREE)
 *   // ... stop() para desmontar
 *
 * Opções: { spin: true, float: true }. Respeita prefers-reduced-motion (fica parado).
 *
 * Quem precisa comandar o símbolo quadro a quadro (a capa do site, que faz a
 * folha surgir no fim do vídeo) usa `criarSimbolo3D`, que só monta a cena.
 */

/**
 * Monta a cena com o símbolo e devolve as peças para quem anima:
 * `suporte` (o grupo que gira, escala e se move), `camera`, `renderizar()` e
 * `desmontar()`. `distancia` afasta a câmera: 400 enche o canvas com a folha;
 * a capa usa 520, porque o canvas dela ocupa a tela inteira.
 */
export function criarSimbolo3D(canvas, T, { distancia = 400 } = {}) {
  // three r155+ não multiplica mais a luz por π: compensa para ficar igual ao site (feito em r128)
  const k = Number(T.REVISION) >= 155 ? Math.PI : 1
  // three r152+ converte as cores (sRGB → linear → sRGB) e a folha fica mais
  // escura e saturada que no site. Desliga a conversão só enquanto monta a
  // cena e entrega o resultado sem converter, como o r128 fazia.
  const gestaoAntes = T.ColorManagement?.enabled
  if (T.ColorManagement) T.ColorManagement.enabled = false
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  if (T.LinearSRGBColorSpace) R.outputColorSpace = T.LinearSRGBColorSpace
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const S = new T.Scene()
  // near/far apertados evitam z-fighting entre as camadas
  const C = new T.PerspectiveCamera(30, 1, 300, 800)
  C.position.set(0, 0, distancia)
  S.add(new T.HemisphereLight(0xfff6e4, 0x1d3a26, 0.9 * k))
  const d = new T.DirectionalLight(0xffe2b0, 1.1 * k); d.position.set(-200, 260, 300); S.add(d)
  const d2 = new T.DirectionalLight(0x9fd0ff, 0.35 * k); d2.position.set(250, -100, 200); S.add(d2)

  const sh = fn => { const s = new T.Shape(); fn(s); return s }
  const leafS = sh(s => { s.moveTo(58, 70); s.bezierCurveTo(58, 40, 76, 22, 112, 22); s.bezierCurveTo(112, 56, 92, 72, 58, 70) })
  const stemS = sh(s => { s.moveTo(30, 69); s.lineTo(30, 93); s.absarc(45, 93, 15, Math.PI, 0, true); s.lineTo(60, 69); s.absarc(45, 69, 15, 0, -Math.PI, true) })
  const conS = sh(s => { s.moveTo(31.5, 74); s.absarc(62, 74, 30.5, Math.PI, Math.PI * 1.5, false); s.lineTo(62, 58.5); s.absarc(62, 74, 15.5, Math.PI * 1.5, Math.PI, true); s.lineTo(31.5, 74) })
  const ribS = sh(s => { s.moveTo(60.48, 69.53); s.lineTo(110.38, 23.98); s.lineTo(109.84, 23.38); s.lineTo(58.76, 67.59); s.closePath() })
  const ex = { depth: 9, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.2, bevelSegments: 3, curveSegments: 32 }
  const mat = c => new T.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.05, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })

  const leaf = new T.Group()
  const add = (shape, color, z, dy) => { const m = new T.Mesh(new T.ExtrudeGeometry(shape, ex), mat(color)); m.position.set(0, dy, z); leaf.add(m) }
  // camada terracota (raiz), deslocada para baixo e para trás
  ;[stemS, conS, leafS].forEach((sp, i) => add(sp, 0xd2642f, -8 - i * 0.6, 9))
  // haste, conector e folha em planos diferentes (sem z-fighting)
  add(stemS, 0x7fb069, 0, 0); add(conS, 0x7fb069, -0.6, 0); add(leafS, 0xa7d48d, 0.6, 0)
  // nervura: da base até a ponta
  const rib = new T.Mesh(new T.ExtrudeGeometry(ribS, { depth: 1.2, bevelEnabled: false, curveSegments: 8 }), mat(0x1f4d33))
  rib.position.set(0, 0, 10.9); leaf.add(rib)

  leaf.position.set(-71, -65, -4)
  const holder = new T.Group(); holder.scale.set(1, -1, 1); holder.add(leaf); S.add(holder)
  if (T.ColorManagement) T.ColorManagement.enabled = gestaoAntes

  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); C.aspect = w / h; C.updateProjectionMatrix() }
  const ro = new ResizeObserver(size); ro.observe(canvas); size()

  return {
    suporte: holder,
    camera: C,
    renderizar: () => R.render(S, C),
    desmontar: () => { ro.disconnect(); S.traverse(o => { o.geometry?.dispose(); o.material?.dispose() }); R.dispose() },
  }
}

export function mountRaizesLogo3D(canvas, T, opts = {}) {
  const { spin = true, float = true } = opts
  const { suporte: holder, renderizar, desmontar } = criarSimbolo3D(canvas, T)

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let raf = 0
  const frame = now => {
    const t = now / 1000
    holder.rotation.y = spin && !still ? Math.sin(t * 0.45) * 0.32 : 0.15
    holder.rotation.x = spin && !still ? Math.sin(t * 0.35) * 0.04 : 0
    holder.position.y = float && !still ? Math.sin(t * 0.7) * 2.5 : 0
    renderizar()
    if (!still) raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return () => { cancelAnimationFrame(raf); desmontar() }
}
