// Conversión de un color hex a los formatos que la interfaz ofrece copiar:
// HEX (canónico en mayúsculas), RGB y HSL.

import { hexAHsv } from './color'
import { parseHex } from './contraste'
import type { FormatoColor, Hsl, Rgb } from '../types'

export const FORMATOS_COLOR: ReadonlyArray<FormatoColor> = Object.freeze([
  'hex',
  'rgb',
  'hsl',
])

/**
 * `#rgb`/`#rrggbb` a HSL (matiz 0-360, saturación y luminosidad 0-1), o null
 * si el color no es hexadecimal.
 */
export function hexAHsl(color: string): Hsl | null {
  const hsv = hexAHsv(color)
  if (!hsv) return null

  // `hexAHsv` ya validó el hex; parseHex no puede fallar acá
  const rgb = parseHex(color) as Rgb
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const maximo = Math.max(r, g, b)
  const minimo = Math.min(r, g, b)
  const luminosidad = (maximo + minimo) / 2
  const delta = maximo - minimo
  const saturacion =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * luminosidad - 1))

  return { h: hsv.h, s: saturacion, l: luminosidad }
}

/**
 * Texto listo para copiar de un color en el formato pedido, o null si el color
 * no es hexadecimal.
 */
export function formatearColor(
  color: string,
  formato: FormatoColor,
): string | null {
  const rgb = parseHex(color)
  if (!rgb) return null

  if (formato === 'hex') {
    const hex = [rgb.r, rgb.g, rgb.b]
      .map((canal) => canal.toString(16).padStart(2, '0'))
      .join('')
    return `#${hex.toUpperCase()}`
  }

  if (formato === 'rgb') return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`

  const hsl = hexAHsl(color) as Hsl
  return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s * 100)}%, ${Math.round(hsl.l * 100)}%)`
}
