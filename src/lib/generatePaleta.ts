// Código CSS de una paleta: variables listas para pegar en cualquier hoja de
// estilos. Los nombres de variable no se traducen (el código es estable); el
// comentario con la armonía sí sigue el idioma de la interfaz.

import { coloresDePaleta } from './coloresPaleta'
import { escalaTonal } from './escalasTonales'
import { NOMBRES_ARMONIA } from './paletasGuardadas'
import { ROLES_SEMANTICOS, VARIABLES_ROL, resolverRoles } from './rolesPaleta'
import { traducir } from './i18n'
import type { Armonia, Idioma, PaletaActual } from '../types'

const VARIABLES: Readonly<Record<Armonia, readonly string[]>> = {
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
}

/**
 * CSS de la paleta activa: siempre el color base y después los generados por
 * la armonía, en el mismo orden que la pantalla.
 */
export function generatePaleta(
  paleta: PaletaActual,
  idioma: Idioma = 'es',
): string {
  const colores = coloresDePaleta(paleta)
  const generados = colores.slice(1)
  const armonia = traducir(idioma, NOMBRES_ARMONIA[paleta.armonia])
  const roles = resolverRoles(paleta)
  const nombres = ['--color-base', ...VARIABLES[paleta.armonia]]

  return [
    `/* ${traducir(idioma, 'Armonía: {armonia}', { armonia })} */`,
    `:root {`,
    `  --color-base: ${colores[0].toUpperCase()};`,
    ...generados.map(
      (color, indice) =>
        `  ${VARIABLES[paleta.armonia][indice]}: ${color.toUpperCase()};`,
    ),
    ...ROLES_SEMANTICOS.map(
      (rol) => `  ${VARIABLES_ROL[rol]}: ${roles[rol].toUpperCase()};`,
    ),
    ...colores.flatMap((color, indice) =>
      escalaTonal(color).map(
        ({ paso, color: tono }) =>
          `  ${nombres[indice]}-${paso}: ${tono.toUpperCase()};`,
      ),
    ),
    `}`,
  ].join('\n')
}
