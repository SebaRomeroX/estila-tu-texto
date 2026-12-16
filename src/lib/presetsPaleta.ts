import { PASO_ARMONIA_POR_DEFECTO } from './color'
import { PALETA_POR_DEFECTO } from './paletasGuardadas'
import { firmaRoles } from './rolesPaleta'
import type { PaletaActual, PresetPaleta } from '../types'

/**
 * Paletas predefinidas: combinaciones curadas de color base y armonía.
 * "Clásico" replica los valores por defecto de la app; las demás exploran
 * armonías distintas y sirven de punto de partida sin tocar el disco.
 */
export const PRESETS_PALETA: ReadonlyArray<PresetPaleta> = Object.freeze([
  {
    id: 'clasico',
    nombre: 'Clásico',
    paleta: { ...PALETA_POR_DEFECTO },
  },
  {
    id: 'oceano',
    nombre: 'Océano',
    paleta: { color: '#0a6cff', armonia: 'triadico' },
  },
  {
    id: 'bosque',
    nombre: 'Bosque',
    paleta: { color: '#2e7d32', armonia: 'analogico' },
  },
  {
    id: 'atardecer',
    nombre: 'Atardecer',
    paleta: { color: '#ff6b35', armonia: 'complementario' },
  },
  {
    id: 'monocromo',
    nombre: 'Monocromo',
    paleta: { color: '#4a4a4a', armonia: 'analogico' },
  },
])

/**
 * Firma estable de los ajustes propios de una paleta. Los valores nulos,
 * ausentes o inválidos del final se ignoran: una lista de huecos y una lista
 * inexistente significan lo mismo (todo hereda del color base). Los huecos
 * intermedios sí cuentan, porque indican qué color generado hereda.
 */
function firmaAjustes(ajustes: Array<number | null> | undefined): string {
  const lista = ajustes ?? []
  let fin = lista.length
  while (fin > 0) {
    const ultimo = lista[fin - 1]
    if (typeof ultimo === 'number' && Number.isFinite(ultimo)) break
    fin -= 1
  }

  return lista
    .slice(0, fin)
    .map((valor) =>
      typeof valor === 'number' && Number.isFinite(valor)
        ? valor.toFixed(4)
        : '-',
    )
    .join(',')
}

/**
 * Firma estable de los colores fijados: los huecos finales sobran, los hex se
 * comparan sin mayúsculas y `null` marca una posición liberada.
 */
function firmaFijados(fijados: Array<string | null> | undefined): string {
  const lista = fijados ?? []
  let fin = lista.length
  while (fin > 0 && lista[fin - 1] === null) fin -= 1

  return lista
    .slice(0, fin)
    .map((color) => (typeof color === 'string' ? color.toLowerCase() : '-'))
    .join(',')
}

/**
 * true si dos paletas producen exactamente los mismos colores. El color se
 * compara sin distinguir mayúsculas porque `#FF0000` y `#ff0000` son iguales
 * para el usuario y para el CSS.
 */
export function esMismaPaleta(a: PaletaActual, b: PaletaActual): boolean {
  return (
    a.color.toLowerCase() === b.color.toLowerCase() &&
    a.armonia === b.armonia &&
    (a.paso ?? PASO_ARMONIA_POR_DEFECTO) ===
      (b.paso ?? PASO_ARMONIA_POR_DEFECTO) &&
    firmaAjustes(a.brillos) === firmaAjustes(b.brillos) &&
    firmaAjustes(a.saturaciones) === firmaAjustes(b.saturaciones) &&
    firmaFijados(a.fijados) === firmaFijados(b.fijados) &&
    firmaRoles(a) === firmaRoles(b)
  )
}

/**
 * Id del preset activo, o null cuando la paleta es personalizada (incluye
 * haber ajustado brillos o saturaciones sobre un preset).
 */
export function presetPaletaActivo(paleta: PaletaActual): string | null {
  const activo = PRESETS_PALETA.find((preset) =>
    esMismaPaleta(preset.paleta, paleta),
  )

  return activo?.id ?? null
}
