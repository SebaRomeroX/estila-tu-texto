import { useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { PaletasContext } from './paletasContext'
import { IdiomaContext } from './idiomaContext'
import { coloresDisponibles } from '../lib/coloresPaleta'
import { EVENTO_DATOS_BORRADOS } from '../lib/persistencia'
import {
  NOMBRES_ARMONIA,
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
 * Estado compartido de paletas: borrador activo y lista guardada. Se monta en
 * la raíz para que el editor de texto y el constructor vean lo mismo.
 */
export function PaletasProvider({ children }: ParametrosPaletasProvider) {
  const { t } = useContext(IdiomaContext)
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
    setPaletaActual((prev) => {
      const brillos = [...(prev.brillos ?? [])]
      while (brillos.length < indice) brillos.push(null)
      brillos[indice] = Math.min(1, Math.max(0, brillo))

      return { ...prev, brillos }
    })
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
    )
    guardarPaletas(nuevas)
    setPaletas(nuevas)

    return limpio
  }

  /**
   * Crea una paleta nueva a partir de un color (por ejemplo, el de un campo
   * del editor de texto) con la armonía activa. El nombre sugerido esquiva
   * los ya usados para no reemplazar una paleta existente sin querer.
   */
  function crearDesdeColor(color: string): string | null {
    // ya existe una paleta con ese color y armonía: no se duplica al tocar
    // varias veces el botón desde distintos campos
    const existente = paletas.find(
      (paleta) =>
        paleta.color.toLowerCase() === color.toLowerCase() &&
        paleta.armonia === paletaActual.armonia,
    )
    if (existente) return null

    const nombreArmonia = t(NOMBRES_ARMONIA[paletaActual.armonia])
    const hex = color.toUpperCase()

    let numero = paletas.length + 1
    let nombre = `${numero}. ${hex} · ${nombreArmonia}`
    while (
      paletas.some(
        (paleta) => paleta.nombre.toLowerCase() === nombre.toLowerCase(),
      )
    ) {
      numero += 1
      nombre = `${numero}. ${hex} · ${nombreArmonia}`
    }

    const nuevas = agregarPaleta(paletas, nombre, color, paletaActual.armonia)
    if (nuevas === paletas) return null

    guardarPaletas(nuevas)
    setPaletas(nuevas)

    return nombre
  }

  function aplicar(paleta: PaletaGuardada) {
    setPaletaActual({
      color: paleta.color,
      armonia: paleta.armonia,
      ...(paleta.brillos ? { brillos: [...paleta.brillos] } : {}),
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
        coloresDisponibles: coloresDisponibles(paletaActual, paletas),
        cambiarColor,
        cambiarArmonia,
        cambiarBrilloGenerado,
        guardarActual,
        crearDesdeColor,
        aplicar,
        eliminar,
      }}
    >
      {children}
    </PaletasContext.Provider>
  )
}
