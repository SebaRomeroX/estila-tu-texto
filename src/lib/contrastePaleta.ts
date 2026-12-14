// Matriz de contraste WCAG entre los colores de una paleta. La lógica vive
// acá para que la pantalla solo pinte números y avisos ya calculados.

import { evaluarContraste } from './contraste'
import type { ParContraste, ResultadoContraste } from '../types'

/** Umbral de texto normal según WCAG AA. */
export const MINIMO_AA = 4.5

/**
 * Resultado de cada combinación texto × fondo, en el orden recibido. `null`
 * cuando alguno de los colores no es un hexadecimal válido.
 */
export function matrizContraste(
  colores: ReadonlyArray<string>,
): Array<Array<ResultadoContraste | null>> {
  return colores.map((texto) =>
    colores.map((fondo) => evaluarContraste(texto, fondo)),
  )
}

/**
 * Pares distintos (sin repetir el mismo par al revés ni comparar un color
 * consigo mismo) que no alcanzan el mínimo. El orden de los argumentos da
 * igual para el ratio, así que se evalúa una sola vez por combinación.
 */
export function paresBajos(
  colores: ReadonlyArray<string>,
  minimo: number = MINIMO_AA,
): ParContraste[] {
  const pares: ParContraste[] = []

  for (let i = 0; i < colores.length; i += 1) {
    for (let j = i + 1; j < colores.length; j += 1) {
      // colores repetidos en la paleta no son un par de texto/fondo distinto
      if (colores[i].toLowerCase() === colores[j].toLowerCase()) continue

      const resultado = evaluarContraste(colores[i], colores[j])
      if (resultado && resultado.ratio < minimo) {
        pares.push({ texto: colores[i], fondo: colores[j], resultado })
      }
    }
  }

  return pares
}
