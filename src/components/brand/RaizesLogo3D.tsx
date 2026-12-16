'use client'
// Componente React/Next.js do símbolo 3D. Requer: npm i three  (e npm i -D @types/three)
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { mountRaizesLogo3D } from './raizes-logo-3d'

type Props = { className?: string; spin?: boolean; float?: boolean }

export default function RaizesLogo3D({ className, spin = true, float = true }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!ref.current) return
    try { return mountRaizesLogo3D(ref.current, THREE, { spin, float }) } catch { return }
  }, [spin, float])
  // Sem WebGL, o canvas fica vazio: use a imagem do símbolo como fundo de reserva se precisar
  return <canvas ref={ref} aria-hidden className={className} style={{ width: '100%', height: '100%', display: 'block' }} />
}
