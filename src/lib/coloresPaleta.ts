// Colores que el editor de texto puede reutilizar: los de la paleta
// seleccionada, sin repetir.

import { coloresArmonia, hexAHsv, hsvAHex } from './color'
import type { PaletaActual } from '../types'

/** Máximo de colores de una paleta: base + 4 generados (analógica). */
export const MAX_COLORES_PALETA = 5

/** Ajustes propios de un color generado; los ausentes se heredan del base. */
export interface AjustesColor {
  /** saturación 0-1 (proximidad al centro del disco) */
  s?: number
  /** brillo 0-1 */
  v?: number
}

/**
 * Aplica saturación y/o brillo (0-1) a un color conservando su matiz. Si el
 * color no es hexadecimal se devuelve sin cambios.
 */
export function colorConAjustes(color: string, ajustes: AjustesColor): string {
  const hsv = hexAHsv(color)
  if (!hsv) return color

  return hsvAHex({
    ...hsv,
    ...(ajustes.s == null ? {} : { s: ajustes.s }),
    ...(ajustes.v == null ? {} : { v: ajustes.v }),
  })
}

/**
 * Colores generados por la armonía, con la saturación y el brillo propios de
 * cada uno cuando el usuario los ajustó; si no, heredan los del color base.
 */
export function coloresGenerados(paleta: PaletaActual): string[] {
  return coloresArmonia(paleta.color, paleta.armonia, paleta.paso).map(
    (color, indice) =>
      colorConAjustes(color, {
        s: paleta.saturaciones?.[indice] ?? undefined,
        v: paleta.brillos?.[indice] ?? undefined,
      }),
  )
}

/**
 * Colores que genera una paleta: el base primero y después su armonía. Los
 * generados fijados conservan su hex exacto aunque cambie el color base.
 */
export function coloresDePaleta(paleta: PaletaActual): string[] {
  const generados = coloresGenerados(paleta)
  const fijados = paleta.fijados

  return [paleta.color, ...generados].map((color, indice) => {
    const fijado = indice > 0 ? fijados?.[indice] : null
    return typeof fijado === 'string' ? fijado : color
  })
}

/**
 * Lista para los selectores de color: los colores de la paleta seleccionada
 * (base + armonía), comparados sin distinguir mayúsculas para no repetirlos.
 */
export function coloresDisponibles(actual: PaletaActual): string[] {
  const vistos = new Set<string>()
  const resultado: string[] = []

  for (const color of coloresDePaleta(actual)) {
    const clave = color.toLowerCase()
    if (vistos.has(clave)) continue

    vistos.add(clave)
    resultado.push(color)
  }

  return resultado
}
