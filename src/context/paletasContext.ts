import { createContext } from 'react'
import { coloresDePaleta } from '../lib/coloresPaleta'
import { PALETA_POR_DEFECTO } from '../lib/paletasGuardadas'
import type { ContextoPaletas } from '../types'

// valor por defecto con la misma forma que el provider: permite renderizar
// componentes sueltos en tests sin envolverlos y tipa el contexto sin
// `undefined` (strict)
const CONTEXTO_POR_DEFECTO: ContextoPaletas = {
  paletaActual: { ...PALETA_POR_DEFECTO },
  paletas: [],
  coloresDisponibles: coloresDePaleta(PALETA_POR_DEFECTO),
  cambiarColor: () => {},
  cambiarArmonia: () => {},
  cambiarPaso: () => {},
  cambiarBrilloGenerado: () => {},
  cambiarSaturacionGenerado: () => {},
  cambiarRol: () => {},
  alternarFijado: () => {},
  regenerar: () => {},
  guardarActual: () => null,
  aplicar: () => {},
  eliminar: () => {},
  puedeDeshacer: false,
  puedeRehacer: false,
  deshacer: () => {},
  rehacer: () => {},
  limpiarHistorial: () => {},
}

export const PaletasContext = createContext(CONTEXTO_POR_DEFECTO)
