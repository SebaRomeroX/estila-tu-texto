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
 * Cantidad de colores que aporta la armonía actual, contando el color base.
 * Los colores fijados fuera de estas posiciones son extras de la paleta.
 */
export function totalColoresArmonia(paleta: PaletaActual): number {
  return 1 + coloresArmonia(paleta.color, paleta.armonia, paleta.paso).length
}

/**
 * Colores que genera una paleta: el base primero y después su armonía. Los
 * generados fijados conservan su hex exacto aunque cambie el color base y los
 * fijados que quedan fuera de la armonía se conservan como extras al final.
 */
export function coloresDePaleta(paleta: PaletaActual): string[] {
  const generados = coloresGenerados(paleta)
  const fijados = paleta.fijados ?? []
  const armonia = [paleta.color, ...generados].map((color, indice) => {
    const fijado = indice > 0 ? fijados[indice] : null
    return typeof fijado === 'string' ? fijado : color
  })
  const extras = fijados
    .slice(armonia.length)
    .flatMap((color) => (typeof color === 'string' ? [color] : []))

  return [...armonia, ...extras].slice(0, MAX_COLORES_PALETA)
}

/**
 * Índice real en `fijados` del color ubicado en la posición visible indicada,
 * o null si esa posición no está fijada. Los extras se muestran compactos
 * después de la armonía, por lo que su posición visible puede no coincidir
 * con su índice guardado si había huecos.
 */
export function indiceFijadoEnPaleta(
  paleta: PaletaActual,
  posicion: number,
): number | null {
  const totalArmonia = totalColoresArmonia(paleta)
  const fijados = paleta.fijados ?? []

  if (posicion < totalArmonia) {
    return typeof fijados[posicion] === 'string' ? posicion : null
  }

  let extraVisible = totalArmonia
  for (let indice = totalArmonia; indice < fijados.length; indice += 1) {
    if (typeof fijados[indice] !== 'string') continue
    if (extraVisible === posicion) return indice
    extraVisible += 1
  }

  return null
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
