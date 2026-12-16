// Código CSS de una paleta: variables listas para pegar en cualquier hoja de
// estilos. Los nombres de variable no se traducen (el código es estable); el
// comentario con la armonía sí sigue el idioma de la interfaz.

import { variablesPaleta } from './variablesPaleta'
import type { Idioma, PaletaActual } from '../types'

/**
 * CSS de la paleta activa: siempre el color base y después los generados por
 * la armonía, en el mismo orden que la pantalla.
 */
export function generatePaleta(
  paleta: PaletaActual,
  idioma: Idioma = 'es',
): string {
  const variables = variablesPaleta(paleta, idioma)
  const todas = [
    variables.base,
    ...variables.generados,
    ...variables.roles,
    ...variables.escalas,
  ]

  return [
    `/* ${variables.comentario} */`,
    `:root {`,
    ...todas.map(({ nombre, valor }) => `  ${nombre}: ${valor};`),
    `}`,
  ].join('\n')
}
