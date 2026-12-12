// Colores que el editor de texto puede reutilizar: los de la paleta
// seleccionada, sin repetir.

import { coloresArmonia, hexAHsv, hsvAHex } from './color'
import type { PaletaActual } from '../types'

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
