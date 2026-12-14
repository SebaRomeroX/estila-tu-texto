// Roles de la vista previa de una paleta aplicada. El texto de cada superficie
// se elige por contraste para que la muestra sea legible con cualquier paleta,
// incluidas las de un solo color.

import { ratioContraste } from './contraste'
import type { RolesVistaPaleta } from '../types'

/**
 * Blanco o negro, el que mejor contraste dé sobre el fondo. Si el color no es
 * un hexadecimal válido, cae a negro (igual que si ambos ratios fueran 0).
 */
export function elegirTextoLegible(fondo: string): string {
  const blanco = ratioContraste('#ffffff', fondo) ?? 0
  const negro = ratioContraste('#000000', fondo) ?? 0

  return negro >= blanco ? '#000000' : '#ffffff'
}

/**
 * Reparte los colores de la paleta en los roles de la muestra: el primero es
 * el fondo, el segundo la superficie y el tercero el acento. Si faltan, cada
 * rol hereda del anterior.
 */
export function rolesVistaPaleta(
  colores: ReadonlyArray<string>,
): RolesVistaPaleta {
  const fondo = colores[0] ?? '#000000'
  const superficie = colores[1] ?? fondo
  const acento = colores[2] ?? superficie

  return {
    fondo,
    texto: elegirTextoLegible(fondo),
    superficie,
    textoSuperficie: elegirTextoLegible(superficie),
    acento,
    textoAcento: elegirTextoLegible(acento),
  }
}
