import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { PaletasContext } from './paletasContext'
import { coloresDisponibles } from '../lib/coloresPaleta'
import { EVENTO_DATOS_BORRADOS } from '../lib/persistencia'
import {
  agregarPaleta,
  cargarPaletaActual,
  cargarPaletas,
  guardarPaletaActual,
  guardarPaletas,
  quitarPaleta,
} from '../lib/paletasGuardadas'
import type { Armonia, PaletaActual, PaletaGuardada } from '../types'

interface ParametrosPaletasProvider {
  children: ReactNode
}

/**
 * Devuelve una copia de la lista de ajustes (brillos o saturaciones) con el
 * valor del índice indicado. Los huecos intermedios heredan del color base.
 */
function conAjusteEn(
  lista: Array<number | null> | undefined,
  indice: number,
  valor: number,
): Array<number | null> {
  const ajustes = [...(lista ?? [])]
  while (ajustes.length < indice) ajustes.push(null)
  ajustes[indice] = Math.min(1, Math.max(0, valor))
  return ajustes
}

/**
 * Estado compartido de paletas: borrador activo y lista guardada. Se monta en
 * la raíz para que el editor de texto y el constructor vean lo mismo.
 */
export function PaletasProvider({ children }: ParametrosPaletasProvider) {
  const [paletaActual, setPaletaActual] =
    useState<PaletaActual>(cargarPaletaActual)
  const [paletas, setPaletas] = useState<PaletaGuardada[]>(cargarPaletas)

  // el borrador se guarda solo: recargar la página no pierde la selección
  useEffect(() => {
    guardarPaletaActual(paletaActual)
  }, [paletaActual])

  // "Borrar datos guardados" también limpia las paletas: recargar del storage
  useEffect(() => {
    function recargar() {
      setPaletas(cargarPaletas())
      setPaletaActual(cargarPaletaActual())
    }

    window.addEventListener(EVENTO_DATOS_BORRADOS, recargar)
    return () => window.removeEventListener(EVENTO_DATOS_BORRADOS, recargar)
  }, [])

  function cambiarColor(color: string) {
    setPaletaActual((prev) => ({ ...prev, color }))
  }

  function cambiarArmonia(armonia: Armonia) {
    // al cambiar de armonía cambian la cantidad y el sentido de los colores:
    // los brillos propios anteriores ya no aplican
    setPaletaActual((prev) => ({ color: prev.color, armonia }))
  }

  function cambiarBrilloGenerado(indice: number, brillo: number) {
    setPaletaActual((prev) => ({
      ...prev,
      brillos: conAjusteEn(prev.brillos, indice, brillo),
    }))
  }

  function cambiarSaturacionGenerado(indice: number, saturacion: number) {
    setPaletaActual((prev) => ({
      ...prev,
      saturaciones: conAjusteEn(prev.saturaciones, indice, saturacion),
    }))
  }

  function guardarActual(nombre: string): string | null {
    const limpio = nombre.trim()
    if (!limpio) return null

    const nuevas = agregarPaleta(
      paletas,
      limpio,
      paletaActual.color,
      paletaActual.armonia,
      paletaActual.brillos,
      paletaActual.saturaciones,
    )
    guardarPaletas(nuevas)
    setPaletas(nuevas)

    return limpio
  }

  function aplicar(paleta: PaletaGuardada) {
    setPaletaActual({
      color: paleta.color,
      armonia: paleta.armonia,
      ...(paleta.brillos ? { brillos: [...paleta.brillos] } : {}),
      ...(paleta.saturaciones
        ? { saturaciones: [...paleta.saturaciones] }
        : {}),
    })
  }

  function eliminar(nombre: string) {
    const nuevas = quitarPaleta(paletas, nombre)
    guardarPaletas(nuevas)
    setPaletas(nuevas)
  }

  return (
    <PaletasContext.Provider
      value={{
        paletaActual,
        paletas,
        coloresDisponibles: coloresDisponibles(paletaActual),
        cambiarColor,
        cambiarArmonia,
        cambiarBrilloGenerado,
        cambiarSaturacionGenerado,
        guardarActual,
        aplicar,
        eliminar,
      }}
    >
      {children}
    </PaletasContext.Provider>
  )
}
