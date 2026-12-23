// Variables de una paleta en forma estructurada: un solo origen para la
// salida CSS, SCSS y JSON. Los nombres no se traducen (son estables); sólo el
// comentario de la armonía sigue el idioma de la interfaz.

import { coloresDePaleta } from './coloresPaleta'
import { escalaTonal } from './escalasTonales'
import { traducir } from './i18n'
import { NOMBRES_ARMONIA } from './paletasGuardadas'
import { ROLES_SEMANTICOS, VARIABLES_ROL, resolverRoles } from './rolesPaleta'
import type { Armonia, Idioma, PaletaActual } from '../types'

/** Nombres estables de las variables generadas por cada armonía. */
export const VARIABLES_ARMONIA: Readonly<Record<Armonia, readonly string[]>> = {
  complementario: ['--color-complementario'],
  triadico: ['--color-triada-1', '--color-triada-2'],
  analogico: [
    '--color-analogico-1',
    '--color-analogico-2',
    '--color-analogico-3',
    '--color-analogico-4',
  ],
  split: ['--color-split-1', '--color-split-2'],
  tetrada: ['--color-tetrada-1', '--color-tetrada-2', '--color-tetrada-3'],
  monocromatica: [
    '--color-monocromo-1',
    '--color-monocromo-2',
    '--color-monocromo-3',
    '--color-monocromo-4',
  ],
  'complementario-monocromatico': [
    '--color-complementario-monocromatico-1',
    '--color-complementario-monocromatico-2',
    '--color-complementario-monocromatico-3',
  ],
}

export interface VariablePaleta {
  nombre: string
  valor: string
}

export interface VariableEscala extends VariablePaleta {
  /** clave del color dentro de la paleta: `base`, `triada-1`... */
  color: string
  paso: number
}

export interface VariablesPaleta {
  comentario: string
  base: VariablePaleta
  generados: VariablePaleta[]
  roles: VariablePaleta[]
  escalas: VariableEscala[]
}

/** Todos los valores de una paleta con sus nombres de variable CSS. */
export function variablesPaleta(
  paleta: PaletaActual,
  idioma: Idioma = 'es',
): VariablesPaleta {
  const colores = coloresDePaleta(paleta)
  const generados = colores.slice(1)
  const armonia = traducir(idioma, NOMBRES_ARMONIA[paleta.armonia])
  const roles = resolverRoles(paleta)
  const nombresBase = ['--color-base', ...VARIABLES_ARMONIA[paleta.armonia]]
  const extras = Math.max(0, colores.length - nombresBase.length)
  const nombres = [
    ...nombresBase,
    ...Array.from(
      { length: extras },
      (_, indice) => `--color-fijado-${indice + 1}`,
    ),
  ]

  return {
    comentario: traducir(idioma, 'Armonía: {armonia}', { armonia }),
    base: { nombre: nombres[0], valor: colores[0].toUpperCase() },
    generados: generados.map((color, indice) => ({
      nombre: nombres[indice + 1],
      valor: color.toUpperCase(),
    })),
    roles: ROLES_SEMANTICOS.map((rol) => ({
      nombre: VARIABLES_ROL[rol],
      valor: roles[rol].toUpperCase(),
    })),
    escalas: colores.flatMap((color, indice) =>
      escalaTonal(color).map(({ paso, color: tono }) => ({
        nombre: `${nombres[indice]}-${paso}`,
        valor: tono.toUpperCase(),
        color: nombres[indice].replace(/^--color-/, ''),
        paso,
      })),
    ),
  }
}
