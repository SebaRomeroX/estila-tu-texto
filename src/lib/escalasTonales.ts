// Escalas tonales de un color: pasos 50–900 derivados de su HSV para usar
// como tokens de design system. Los pasos claros son tintas (mismo matiz con
// menos saturación y más valor) y los oscuros son sombras (mismo matiz y
// saturación con menos valor). Cada tono calcula además el color de texto que
// mejor contrasta, con el ratio WCAG.

import { hexAHsv, hsvAHex } from './color'
import { ratioContraste } from './contraste'
import { elegirTextoLegible } from './vistaPaleta'
import type { PasoEscala, TonoEscala } from '../types'

export const PASOS_ESCALA: ReadonlyArray<PasoEscala> = Object.freeze([
  50, 100, 200, 300, 400, 500, 600, 700, 800, 900,
])

interface ReglaPaso {
  valor: number
  factorSaturacion: number
}

const REGLAS_PASO: Readonly<Record<PasoEscala, ReglaPaso>> = {
  50: { valor: 0.96, factorSaturacion: 0.2 },
  100: { valor: 0.9, factorSaturacion: 0.35 },
  200: { valor: 0.8, factorSaturacion: 0.55 },
  300: { valor: 0.68, factorSaturacion: 0.72 },
  400: { valor: 0.58, factorSaturacion: 0.86 },
  500: { valor: 0.48, factorSaturacion: 1 },
  600: { valor: 0.4, factorSaturacion: 1 },
  700: { valor: 0.31, factorSaturacion: 1 },
  800: { valor: 0.22, factorSaturacion: 1 },
  900: { valor: 0.14, factorSaturacion: 1 },
}

/**
 * Escala tonal de un color en orden 50–900. Devuelve una lista vacía si el
 * color no es hexadecimal válido.
 */
export function escalaTonal(color: string): TonoEscala[] {
  const hsv = hexAHsv(color)
  if (!hsv) return []

  return PASOS_ESCALA.map((paso) => {
    const regla = REGLAS_PASO[paso]
    const tono = hsvAHex({
      h: hsv.h,
      s: hsv.s * regla.factorSaturacion,
      v: regla.valor,
    })
    const texto = elegirTextoLegible(tono)

    return {
      paso,
      color: tono,
      texto,
      // `tono` siempre es un hex válido, así que el ratio nunca es null
      contraste: Number(ratioContraste(texto, tono)),
    }
  })
}
