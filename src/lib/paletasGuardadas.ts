import { normalizarHex, normalizarPaso } from './color'
import { MAX_COLORES_PALETA } from './coloresPaleta'
import { ROLES_SEMANTICOS } from './rolesPaleta'
import {
  CLAVE_PALETA_ACTUAL,
  CLAVE_PALETAS,
  cargarCrudo,
  guardarObjeto,
} from './persistencia'
import type {
  Armonia,
  PaletaActual,
  PaletaGuardada,
  RolSemantico,
  RolesSemanticos,
} from '../types'

// tope defensivo: un storage manipulado no puede inflar la UI sin límite
export const MAX_PALETAS = 50

export const ARMONIAS: ReadonlyArray<Armonia> = [
  'complementario',
  'split',
  'triadico',
  'analogico',
  'tetrada',
  'monocromatica',
  'complementario-monocromatico',
]

export const PALETA_POR_DEFECTO: Readonly<PaletaActual> = {
  color: '#ff0000',
  armonia: 'complementario',
}

export const NOMBRES_ARMONIA: Readonly<Record<Armonia, string>> = {
  complementario: 'Complementario',
  triadico: 'Triádico',
  analogico: 'Analógico',
  split: 'Split complementaria',
  tetrada: 'Tétrada',
  monocromatica: 'Monocromática',
  'complementario-monocromatico': 'Complementario monocromático',
}

function esArmonia(valor: unknown): valor is Armonia {
  return ARMONIAS.includes(valor as Armonia)
}

/**
 * Acepta #rgb y #rrggbb (con o sin #) y devuelve la forma canónica
 * `#rrggbb`; null si no es hexadecimal.
 */
function normalizarColor(valor: unknown): string | null {
  if (typeof valor !== 'string') return null

  return normalizarHex(valor)
}

/**
 * Sanea una lista de ajustes propios de los colores generados (brillos o
 * saturaciones): números entre 0 y 1, `null` para los que heredan del base.
 * Una lista sin ningún valor propio se descarta para no ensuciar el estado
 * guardado.
 */
function sanearAjustes(valor: unknown): Array<number | null> | undefined {
  if (!Array.isArray(valor)) return undefined

  const ajustes = valor
    .slice(0, 4)
    .map((entrada) =>
      typeof entrada === 'number' && Number.isFinite(entrada)
        ? Math.min(1, Math.max(0, entrada))
        : null,
    )

  return ajustes.some((ajuste) => ajuste !== null) ? ajustes : undefined
}

/**
 * Sanea las asignaciones de roles semánticos: solo índices enteros dentro de
 * la cantidad máxima de colores de una paleta. Un objeto sin asignaciones
 * válidas se descarta.
 */
function sanearRoles(valor: unknown): RolesSemanticos | undefined {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) {
    return undefined
  }

  const objeto = valor as Record<string, unknown>
  const roles: RolesSemanticos = {}

  for (const rol of ROLES_SEMANTICOS) {
    const indice = objeto[rol]
    if (
      typeof indice === 'number' &&
      Number.isInteger(indice) &&
      indice >= 0 &&
      indice < MAX_COLORES_PALETA
    ) {
      roles[rol as RolSemantico] = indice
    }
  }

  return Object.keys(roles).length > 0 ? roles : undefined
}

/**
 * Sanea los colores fijados: hasta el máximo de colores de una paleta, cada
 * entrada es un hex normalizado o null. Una lista sin colores válidos se
 * descarta.
 */
function sanearFijados(valor: unknown): Array<string | null> | undefined {
  if (!Array.isArray(valor)) return undefined

  const fijados = valor
    .slice(0, MAX_COLORES_PALETA)
    .map((entrada) =>
      typeof entrada === 'string' ? normalizarColor(entrada) : null,
    )

  return fijados.some((color) => color !== null) ? fijados : undefined
}

/**
 * Sanea el paso de una armonía configurable: un número finito se recorta al
 * rango permitido; cualquier otra cosa se descarta (usa el default).
 */
function sanearPaso(valor: unknown, armonia: Armonia): number | undefined {
  return typeof valor === 'number' && Number.isFinite(valor)
    ? normalizarPaso(valor, armonia)
    : undefined
}

/**
 * Sanea una entrada desconocida a PaletaGuardada, o null si no es válida.
 */
function sanearPaleta(entrada: unknown): PaletaGuardada | null {
  if (typeof entrada !== 'object' || entrada === null) return null

  const objeto = entrada as Record<string, unknown>
  if (typeof objeto.nombre !== 'string') return null

  const nombre = objeto.nombre.trim()
  const color = normalizarColor(objeto.color)
  if (!nombre || !color || !esArmonia(objeto.armonia)) return null

  const armonia = objeto.armonia
  const paso = sanearPaso(objeto.paso, armonia)
  const brillos = sanearAjustes(objeto.brillos)
  const saturaciones = sanearAjustes(objeto.saturaciones)
  const roles = sanearRoles(objeto.roles)
  const fijados = sanearFijados(objeto.fijados)

  return {
    nombre,
    color,
    armonia,
    ...(paso ? { paso } : {}),
    ...(brillos ? { brillos } : {}),
    ...(saturaciones ? { saturaciones } : {}),
    ...(roles ? { roles } : {}),
    ...(fijados ? { fijados } : {}),
  }
}

/**
 * Lee las paletas guardadas en este navegador. Nunca lanza: JSON roto,
 * storage bloqueado o entradas con forma inválida caen a una lista vacía.
 */
export function cargarPaletas(): PaletaGuardada[] {
  const crudo = cargarCrudo(CLAVE_PALETAS)
  if (!Array.isArray(crudo)) return []

  const lista: PaletaGuardada[] = []
  for (const entrada of crudo) {
    const paleta = sanearPaleta(entrada)
    if (paleta) lista.push(paleta)
  }

  return lista.slice(-MAX_PALETAS)
}

export function guardarPaletas(paletas: PaletaGuardada[]): void {
  guardarObjeto(CLAVE_PALETAS, paletas)
}

/**
 * Agrega o reemplaza (mismo nombre, sin distinguir mayúsculas) y devuelve una
 * lista nueva. El color se normaliza y una entrada inválida no modifica nada.
 */
export function agregarPaleta(
  paletas: PaletaGuardada[],
  nombre: string,
  color: string,
  armonia: Armonia,
  brillos?: Array<number | null>,
  saturaciones?: Array<number | null>,
  roles?: RolesSemanticos,
  fijados?: Array<string | null>,
  paso?: number,
): PaletaGuardada[] {
  const limpio = nombre.trim()
  const colorLimpio = normalizarColor(color)
  if (!limpio || !colorLimpio) return paletas

  const pasoLimpio = sanearPaso(paso, armonia)
  const brillosLimpios = sanearAjustes(brillos)
  const saturacionesLimpios = sanearAjustes(saturaciones)
  const rolesLimpios = sanearRoles(roles)
  const fijadosLimpios = sanearFijados(fijados)
  const sinRepetido = paletas.filter(
    (paleta) => paleta.nombre.toLowerCase() !== limpio.toLowerCase(),
  )

  return [
    ...sinRepetido,
    {
      nombre: limpio,
      color: colorLimpio,
      armonia,
      ...(pasoLimpio ? { paso: pasoLimpio } : {}),
      ...(brillosLimpios ? { brillos: brillosLimpios } : {}),
      ...(saturacionesLimpios ? { saturaciones: saturacionesLimpios } : {}),
      ...(rolesLimpios ? { roles: rolesLimpios } : {}),
      ...(fijadosLimpios ? { fijados: fijadosLimpios } : {}),
    },
  ].slice(-MAX_PALETAS)
}

export function quitarPaleta(
  paletas: PaletaGuardada[],
  nombre: string,
): PaletaGuardada[] {
  return paletas.filter((paleta) => paleta.nombre !== nombre)
}

/**
 * Sanea el borrador activo (color base, armonía y ajustes). Acepta datos de
 * localStorage o de un enlace compartido y nunca lanza: un valor inválido cae
 * al default campo por campo.
 */
export function sanearPaletaActual(entrada: unknown): PaletaActual {
  if (typeof entrada !== 'object' || entrada === null) {
    return { ...PALETA_POR_DEFECTO }
  }

  const objeto = entrada as Record<string, unknown>
  const armonia = esArmonia(objeto.armonia)
    ? objeto.armonia
    : PALETA_POR_DEFECTO.armonia
  const paso = sanearPaso(objeto.paso, armonia)
  const brillos = sanearAjustes(objeto.brillos)
  const saturaciones = sanearAjustes(objeto.saturaciones)
  const roles = sanearRoles(objeto.roles)
  const fijados = sanearFijados(objeto.fijados)

  return {
    color: normalizarColor(objeto.color) ?? PALETA_POR_DEFECTO.color,
    armonia,
    ...(paso ? { paso } : {}),
    ...(brillos ? { brillos } : {}),
    ...(saturaciones ? { saturaciones } : {}),
    ...(roles ? { roles } : {}),
    ...(fijados ? { fijados } : {}),
  }
}

/**
 * Estado de edición actual (color base + armonía). Si el storage está vacío o
 * tiene valores inválidos, cae a los defaults campo por campo.
 */
export function cargarPaletaActual(): PaletaActual {
  return sanearPaletaActual(cargarCrudo(CLAVE_PALETA_ACTUAL))
}

export function guardarPaletaActual(paleta: PaletaActual): void {
  guardarObjeto(CLAVE_PALETA_ACTUAL, paleta)
}
