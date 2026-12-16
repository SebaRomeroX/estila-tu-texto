// Extracción de colores dominantes de una imagen usando sólo los píxeles
// RGBA que entrega el canvas. Sin dependencias: agrupa por cubos de color,
// ordena por frecuencia y descarta tonos casi repetidos.

import { MAX_COLORES_PALETA } from './coloresPaleta'

/** Lado máximo al que se reduce la imagen antes de analizarla. */
export const LADO_MAXIMO_IMAGEN = 96

/** Distancia RGB a partir de la cual dos colores se consideran distintos. */
export const DISTANCIA_CERCANIA_IMAGEN = 60

interface Cubo {
  r: number
  g: number
  b: number
  n: number
}

interface ColorElegido {
  r: number
  g: number
  b: number
  hex: string
}

/** RGB entero a `#rrggbb` en minúsculas. */
function hexDeRgb(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((canal) => canal.toString(16).padStart(2, '0'))
    .join('')}`
}

/**
 * Dimensiones con las que se analiza una imagen: conserva la proporción y
 * reduce el lado mayor a `ladoMaximo`; las imágenes chicas no se agrandan.
 * Cualquier dimensión inválida se lleva al menos a 1 px.
 */
export function dimensionesMuestra(
  ancho: number,
  alto: number,
  ladoMaximo: number = LADO_MAXIMO_IMAGEN,
): { ancho: number; alto: number } {
  const lado = Math.max(1, Math.floor(ladoMaximo))
  const mayor = Math.max(ancho, alto)

  if (mayor <= lado) {
    return {
      ancho: Math.max(1, Math.round(ancho)),
      alto: Math.max(1, Math.round(alto)),
    }
  }

  const escala = lado / mayor

  return {
    ancho: Math.max(1, Math.round(ancho * escala)),
    alto: Math.max(1, Math.round(alto * escala)),
  }
}

/**
 * Hasta `cantidad` colores dominantes (por defecto 5) de un búfer RGBA, en
 * orden de frecuencia y sin repetir tonos cercanos. Ignora píxeles
 * transparentes.
 */
export function extraerColoresImagen(
  pixeles: ArrayLike<number>,
  cantidad: number = MAX_COLORES_PALETA,
): string[] {
  const limite = Math.min(MAX_COLORES_PALETA, Math.floor(cantidad))
  if (!(limite > 0)) return []

  const cubos = new Map<number, Cubo>()

  for (let i = 0; i + 3 < pixeles.length; i += 4) {
    if (pixeles[i + 3] < 128) continue

    const r = pixeles[i]
    const g = pixeles[i + 1]
    const b = pixeles[i + 2]
    const clave = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4)
    const cubo = cubos.get(clave)

    if (cubo) {
      cubo.r += r
      cubo.g += g
      cubo.b += b
      cubo.n += 1
    } else {
      cubos.set(clave, { r, g, b, n: 1 })
    }
  }

  const ordenados = [...cubos.values()].sort((a, b) => b.n - a.n)
  const elegidos: ColorElegido[] = []
  const umbral = DISTANCIA_CERCANIA_IMAGEN ** 2

  for (const cubo of ordenados) {
    const r = Math.round(cubo.r / cubo.n)
    const g = Math.round(cubo.g / cubo.n)
    const b = Math.round(cubo.b / cubo.n)
    const cercano = elegidos.some((elegido) => {
      const dr = elegido.r - r
      const dg = elegido.g - g
      const db = elegido.b - b
      return dr * dr + dg * dg + db * db <= umbral
    })

    if (cercano) continue

    elegidos.push({ r, g, b, hex: hexDeRgb(r, g, b) })
    if (elegidos.length >= limite) break
  }

  return elegidos.map(({ hex }) => hex)
}
