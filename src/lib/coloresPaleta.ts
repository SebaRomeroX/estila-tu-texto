// Colores que el editor de texto puede reutilizar: los de la paleta activa y
// los de las paletas guardadas, sin repetir y con un tope para no poblar la
// UI sin límite.

import { coloresArmonia } from './color'
import type { PaletaActual, PaletaGuardada } from '../types'

export const MAX_COLORES_PROPIO = 12

/**
 * Colores que genera una paleta: el base primero y después su armonía.
 */
export function coloresDePaleta(paleta: PaletaActual): string[] {
  return [paleta.color, ...coloresArmonia(paleta.color, paleta.armonia)]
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
