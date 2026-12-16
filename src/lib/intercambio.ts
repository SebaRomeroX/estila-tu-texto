// Intercambio de paletas: importar colores desde texto libre (listas de hex o
// variables CSS) y exportar la paleta a otros formatos (JSON de tokens, SCSS
// y variante oscura de roles). Toda la lógica es pura y sin DOM.

import { normalizarHex } from './color'
import { MAX_COLORES_PALETA } from './coloresPaleta'
import { escalaTonal } from './escalasTonales'
import { ROLES_SEMANTICOS, VARIABLES_ROL, resolverRoles } from './rolesPaleta'
import { variablesPaleta } from './variablesPaleta'
import type {
  Armonia,
  Idioma,
  PaletaActual,
  PasoEscala,
  RolSemantico,
  RolesResueltos,
  RolesSemanticos,
} from '../types'

// Acepta #rgb o #rrggbb y evita cortar un hex más largo a la mitad.
const HEX_RE = /#(?:[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/gi

// Variable CSS de un rol con su valor hex.
const ROL_RE =
  /--color-(fondo|superficie|texto|acento|borde)\s*:\s*(#[0-9a-f]{3,6})(?![0-9a-f])/gi

const ARMONIA_POR_CANTIDAD: Readonly<Record<number, Armonia>> = {
  1: 'complementario',
  2: 'complementario',
  3: 'triadico',
  4: 'tetrada',
  5: 'analogico',
}

const PASO_OSCURO: Readonly<Record<RolSemantico, PasoEscala>> = {
  fondo: 900,
  superficie: 800,
  texto: 50,
  acento: 400,
  borde: 700,
}

/** Normaliza y deduplica una lista de colores manteniendo el orden. */
function normalizarColores(colores: ReadonlyArray<string>): string[] {
  const vistos = new Set<string>()
  const salida: string[] = []

  for (const color of colores) {
    const hex = normalizarHex(color)
    if (!hex || vistos.has(hex)) continue

    vistos.add(hex)
    salida.push(hex)
  }

  return salida
}

/**
 * Extrae los colores hex de un texto (lista de hex, variables CSS o cualquier
 * mezcla) en el orden en que aparecen, normalizados y sin repetir.
 */
export function extraerColores(texto: string): string[] {
  const coincidencias = String(texto).match(HEX_RE) ?? []

  return normalizarColores(coincidencias)
}

/**
 * Paleta armada a partir de una lista de colores: el primero es el base y los
 * restantes quedan fijados en los generados de la armonía que mejor los
 * contiene (hasta cinco colores). Devuelve null si no hay ninguno válido.
 */
export function paletaDesdeColores(
  colores: ReadonlyArray<string>,
): PaletaActual | null {
  const limpios = normalizarColores(colores).slice(0, MAX_COLORES_PALETA)
  if (limpios.length === 0) return null

  const armonia = ARMONIA_POR_CANTIDAD[limpios.length]
  const fijados = limpios.length > 1 ? [null, ...limpios.slice(1)] : undefined

  return {
    color: limpios[0],
    armonia,
    ...(fijados ? { fijados } : {}),
  }
}

/**
 * Roles semánticos declarados como variables CSS en el texto, apuntando al
 * índice del color correspondiente dentro de los primeros colores importados.
 */
function rolesDesdeTexto(
  texto: string,
  colores: ReadonlyArray<string>,
): RolesSemanticos | undefined {
  const usados = colores.slice(0, MAX_COLORES_PALETA)
  const roles: RolesSemanticos = {}

  for (const coincidencia of texto.matchAll(ROL_RE)) {
    const rol = coincidencia[1].toLowerCase() as RolSemantico
    const color = normalizarHex(coincidencia[2]) as string
    const indice = usados.indexOf(color)
    if (indice >= 0) roles[rol] = indice
  }

  return Object.keys(roles).length > 0 ? roles : undefined
}

/**
 * Importa una paleta desde texto libre: lista de hex o variables CSS. Los
 * roles declarados en el texto se conservan si su color quedó en la paleta.
 */
export function importarPaleta(texto: string): PaletaActual | null {
  const colores = extraerColores(texto)
  const paleta = paletaDesdeColores(colores)
  if (!paleta) return null

  const roles = rolesDesdeTexto(texto, colores)

  return roles ? { ...paleta, roles } : paleta
}

/** JSON de tokens de la paleta: colores, roles y escalas agrupadas. */
export function generarTokensJson(
  paleta: PaletaActual,
  idioma: Idioma = 'es',
): string {
  const variables = variablesPaleta(paleta, idioma)
  const colores: Record<string, string> = {}
  for (const variable of [variables.base, ...variables.generados]) {
    colores[variable.nombre.replace(/^--color-/, '')] = variable.valor
  }

  const roles: Record<string, string> = {}
  for (const variable of variables.roles) {
    roles[variable.nombre.replace(/^--color-/, '')] = variable.valor
  }

  const escalas: Record<string, Record<string, string>> = {}
  for (const variable of variables.escalas) {
    escalas[variable.color] ??= {}
    escalas[variable.color][String(variable.paso)] = variable.valor
  }

  return JSON.stringify(
    {
      paleta: {
        color: paleta.color.toUpperCase(),
        armonia: paleta.armonia,
        ...(paleta.paso ? { paso: paleta.paso } : {}),
      },
      colores,
      roles,
      escalas,
    },
    null,
    2,
  )
}

/** SCSS de la paleta: las mismas variables CSS pero como `$nombre`. */
export function generarScss(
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
    `// ${variables.comentario}`,
    ...todas.map(
      ({ nombre, valor }) => `$${nombre.replace(/^--/, '')}: ${valor};`,
    ),
  ].join('\n')
}

/** Tono de la escala de un color, o el color original si no es hexadecimal. */
function tonoOscuro(color: string, paso: PasoEscala): string {
  const tono = escalaTonal(color).find((entrada) => entrada.paso === paso)

  return (tono?.color ?? color).toUpperCase()
}

/**
 * Roles de la variante oscura: fondo y superficie toman los tonos más oscuros
 * de sus colores, el texto el más claro, el acento un medio y el borde uno
 * oscuro. Así el texto claro destaca sobre fondos oscuros con cualquier base.
 */
export function rolesOscuros(paleta: PaletaActual): RolesResueltos {
  const roles = resolverRoles(paleta)

  return {
    fondo: tonoOscuro(roles.fondo, PASO_OSCURO.fondo),
    superficie: tonoOscuro(roles.superficie, PASO_OSCURO.superficie),
    texto: tonoOscuro(roles.texto, PASO_OSCURO.texto),
    acento: tonoOscuro(roles.acento, PASO_OSCURO.acento),
    borde: tonoOscuro(roles.borde, PASO_OSCURO.borde),
  }
}

/** CSS de la variante oscura de los roles, lista para pegar. */
export function generarCssOscuro(paleta: PaletaActual): string {
  const roles = rolesOscuros(paleta)

  return [
    '@media (prefers-color-scheme: dark) {',
    '  :root {',
    ...ROLES_SEMANTICOS.map(
      (rol) => `    ${VARIABLES_ROL[rol]}: ${roles[rol]};`,
    ),
    '  }',
    '}',
  ].join('\n')
}
