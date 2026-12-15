// Roles semánticos de una paleta: traducen los colores generados a nombres
// estables de design system (fondo, superficie, texto, acento y borde).
// Los roles se asignan por índice sobre los colores de la paleta, así que
// siguen a la paleta cuando el usuario cambia el color base.

import { ratioContraste } from './contraste'
import { coloresDePaleta } from './coloresPaleta'
import type {
  PaletaActual,
  RolSemantico,
  RolesResueltos,
  RolesSemanticos,
} from '../types'

export const ROLES_SEMANTICOS: ReadonlyArray<RolSemantico> = Object.freeze([
  'fondo',
  'superficie',
  'texto',
  'acento',
  'borde',
])

export const NOMBRES_ROLES: Readonly<Record<RolSemantico, string>> = {
  fondo: 'Fondo',
  superficie: 'Superficie',
  texto: 'Texto',
  acento: 'Acento',
  borde: 'Borde',
}

/** Variable CSS estable de cada rol. */
export const VARIABLES_ROL: Readonly<Record<RolSemantico, string>> = {
  fondo: '--color-fondo',
  superficie: '--color-superficie',
  texto: '--color-texto',
  acento: '--color-acento',
  borde: '--color-borde',
}

type IndicesRoles = Record<RolSemantico, number>

/**
 * Asignación por defecto: el color base es el fondo, el primer generado la
 * superficie y el segundo el acento. El texto es el color que más contrasta
 * con el fondo; el borde toma el primer color libre o, si no hay, la
 * superficie.
 */
export function rolesPorDefecto(colores: ReadonlyArray<string>): IndicesRoles {
  const ultimo = Math.max(0, colores.length - 1)
  const fondo = 0
  const superficie = Math.min(1, ultimo)
  const acento = Math.min(2, ultimo)

  let texto = 0
  let mejor = 0
  for (let indice = 0; indice < colores.length; indice += 1) {
    if (indice === fondo) continue

    const ratio = ratioContraste(colores[indice], colores[fondo]) ?? 0
    if (ratio > mejor) {
      mejor = ratio
      texto = indice
    }
  }

  const usados = new Set([fondo, superficie, texto, acento])
  const libre = colores.findIndex((_, indice) => !usados.has(indice))
  const borde = libre >= 0 ? libre : superficie

  return { fondo, superficie, texto, acento, borde }
}

function indiceValido(
  valor: unknown,
  colores: ReadonlyArray<string>,
): valor is number {
  return (
    typeof valor === 'number' &&
    Number.isInteger(valor) &&
    valor >= 0 &&
    valor < colores.length
  )
}

/**
 * Índices efectivos de cada rol: la asignación manual si es válida para la
 * cantidad actual de colores, o el default campo por campo.
 */
export function indicesRoles(paleta: PaletaActual): IndicesRoles {
  const colores = coloresDePaleta(paleta)
  const defecto = rolesPorDefecto(colores)
  const asignados: RolesSemanticos = paleta.roles ?? {}

  return {
    fondo: indiceValido(asignados.fondo, colores)
      ? asignados.fondo
      : defecto.fondo,
    superficie: indiceValido(asignados.superficie, colores)
      ? asignados.superficie
      : defecto.superficie,
    texto: indiceValido(asignados.texto, colores)
      ? asignados.texto
      : defecto.texto,
    acento: indiceValido(asignados.acento, colores)
      ? asignados.acento
      : defecto.acento,
    borde: indiceValido(asignados.borde, colores)
      ? asignados.borde
      : defecto.borde,
  }
}

/** Color final de cada rol semántico de una paleta. */
export function resolverRoles(paleta: PaletaActual): RolesResueltos {
  const colores = coloresDePaleta(paleta)
  const indices = indicesRoles(paleta)

  return {
    fondo: colores[indices.fondo],
    superficie: colores[indices.superficie],
    texto: colores[indices.texto],
    acento: colores[indices.acento],
    borde: colores[indices.borde],
  }
}

/**
 * Firma estable de los roles resueltos: dos paletas con los mismos colores
 * finales de rol son equivalentes aunque una guarde asignaciones explícitas.
 */
export function firmaRoles(paleta: PaletaActual): string {
  const roles = resolverRoles(paleta)

  return ROLES_SEMANTICOS.map((rol) => roles[rol].toLowerCase()).join('|')
}
