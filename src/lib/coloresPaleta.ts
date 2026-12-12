// Colores que el editor de texto puede reutilizar: los de la paleta activa y
// los de las paletas guardadas, sin repetir y con un tope para no poblar la
// UI sin límite.

import { coloresArmonia, hexAHsv, hsvAHex } from './color'
import type { PaletaActual, PaletaGuardada } from '../types'

export const MAX_COLORES_PROPIO = 12

/**
 * Aplica un brillo (0-1) a un color conservando su matiz y saturación. Si el
 * color no es hexadecimal se devuelve sin cambios.
 */
export function colorConBrillo(color: string, brillo: number): string {
  const hsv = hexAHsv(color)
  if (!hsv) return color

  return hsvAHex({ ...hsv, v: brillo })
}

/**
 * Colores generados por la armonía, con el brillo propio de cada uno cuando
 * el usuario lo ajustó; si no, heredan el brillo del color base.
 */
export function coloresGenerados(paleta: PaletaActual): string[] {
  return coloresArmonia(paleta.color, paleta.armonia).map((color, indice) => {
    const brillo = paleta.brillos?.[indice]
    return brillo == null ? color : colorConBrillo(color, brillo)
  })
}

/**
 * Colores que genera una paleta: el base primero y después su armonía.
 */
export function coloresDePaleta(paleta: PaletaActual): string[] {
  return [paleta.color, ...coloresGenerados(paleta)]
}

/**
 * Lista para los selectores de color: la paleta activa primero y después las
 * guardadas de la más reciente a la más vieja. Se comparan sin distinguir
 * mayúsculas y se corta en `MAX_COLORES_PROPIO`.
 */
export function coloresDisponibles(
  actual: PaletaActual,
  paletas: PaletaGuardada[],
): string[] {
  const candidatos = [...coloresDePaleta(actual)]
  for (let indice = paletas.length - 1; indice >= 0; indice -= 1) {
    candidatos.push(...coloresDePaleta(paletas[indice]))
  }

  const vistos = new Set<string>()
  const resultado: string[] = []

  for (const color of candidatos) {
    const clave = color.toLowerCase()
    if (vistos.has(clave)) continue

    vistos.add(clave)
    resultado.push(color)
    if (resultado.length === MAX_COLORES_PROPIO) break
  }

  return resultado
}
