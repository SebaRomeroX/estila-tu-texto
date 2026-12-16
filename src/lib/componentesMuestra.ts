// Roles de la vista previa sobre componentes de muestra (botón, tarjeta,
// alerta y código). Parte de los roles semánticos de la paleta y elige el
// texto legible sobre superficie y acento.

import { resolverRoles } from './rolesPaleta'
import { elegirTextoLegible } from './vistaPaleta'
import type { PaletaActual } from '../types'

export interface RolesMuestra {
  fondo: string
  texto: string
  superficie: string
  textoSuperficie: string
  acento: string
  textoAcento: string
  borde: string
  alerta: string
  textoAlerta: string
  bordeAlerta: string
  codigo: string
  textoCodigo: string
}

/** Colores listos para pintar los componentes de muestra de una paleta. */
export function rolesMuestra(paleta: PaletaActual): RolesMuestra {
  const roles = resolverRoles(paleta)
  const textoSuperficie = elegirTextoLegible(roles.superficie)
  const textoAcento = elegirTextoLegible(roles.acento)

  return {
    fondo: roles.fondo,
    texto: roles.texto,
    superficie: roles.superficie,
    textoSuperficie,
    acento: roles.acento,
    textoAcento,
    borde: roles.borde,
    alerta: roles.superficie,
    textoAlerta: textoSuperficie,
    bordeAlerta: roles.acento,
    codigo: roles.fondo,
    textoCodigo: roles.texto,
  }
}
