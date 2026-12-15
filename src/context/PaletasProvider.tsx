import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { PaletasContext } from './paletasContext'
import { coloresDisponibles } from '../lib/coloresPaleta'
import { decodificarPaleta } from '../lib/compartir'
import { EVENTO_DATOS_BORRADOS } from '../lib/persistencia'
import {
  agregarPaleta,
  cargarPaletaActual,
  cargarPaletas,
  guardarPaletaActual,
  guardarPaletas,
  quitarPaleta,
} from '../lib/paletasGuardadas'
import { esMismaPaleta } from '../lib/presetsPaleta'
import type {
  Armonia,
  PaletaActual,
  PaletaGuardada,
  RolSemantico,
} from '../types'

// cuántos estados se conservan en la sesión (el historial no se persiste)
const LIMITE_HISTORIAL = 50
// cambios seguidos sobre el mismo control dentro de esta ventana se funden en
// una sola entrada: arrastrar un slider no llena el historial de pasos
const VENTANA_COALESCENCIA = 700

interface EstadoHistorial {
  entradas: PaletaActual[]
  indice: number
  /** control que originó el último cambio, para la coalescencia */
  coalescencia: { campo: string | null; momento: number }
}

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

function paletaInicial(): EstadoHistorial {
  // init lazy: una paleta compartida gana; si no hay, el borrador guardado
  return {
    entradas: [decodificarPaleta(window.location.hash) ?? cargarPaletaActual()],
    indice: 0,
    coalescencia: { campo: null, momento: 0 },
  }
}

/**
 * Agrega un estado al historial (o reemplaza el último si es el mismo control
 * dentro de la ventana de coalescencia). Al cambiar después de deshacer, el
 * futuro se descarta.
 */
function agregarEntrada(
  prev: EstadoHistorial,
  nuevo: PaletaActual,
  campo: string | null,
  ahora: number,
): EstadoHistorial {
  const base = prev.entradas.slice(0, prev.indice + 1)
  const puedeCoalescer =
    campo !== null &&
    base.length > 1 &&
    prev.coalescencia.campo === campo &&
    ahora - prev.coalescencia.momento < VENTANA_COALESCENCIA

  const entradas = puedeCoalescer
    ? [...base.slice(0, -1), nuevo]
    : [...base, nuevo]
  const recortadas = entradas.slice(-LIMITE_HISTORIAL)

  return {
    entradas: recortadas,
    indice: recortadas.length - 1,
    coalescencia: { campo, momento: ahora },
  }
}

/**
 * Estado compartido de paletas: borrador activo (con historial de sesión) y
 * lista guardada. Se monta en la raíz para que el editor de texto y el
 * constructor vean lo mismo.
 */
export function PaletasProvider({ children }: ParametrosPaletasProvider) {
  const [historial, setHistorial] = useState<EstadoHistorial>(paletaInicial)
  const [paletas, setPaletas] = useState<PaletaGuardada[]>(cargarPaletas)

  const paletaActual = historial.entradas[historial.indice]

  // el borrador se guarda solo: recargar la página no pierde la selección
  useEffect(() => {
    guardarPaletaActual(paletaActual)
  }, [paletaActual])

  // "Borrar datos guardados" también limpia las paletas: recargar del storage
  useEffect(() => {
    function recargar() {
      setPaletas(cargarPaletas())
      setHistorial(paletaInicial())
    }

    window.addEventListener(EVENTO_DATOS_BORRADOS, recargar)
    return () => window.removeEventListener(EVENTO_DATOS_BORRADOS, recargar)
  }, [])

  /**
   * Aplica un cambio al borrador con historial. `campo` identifica el control
   * para fundir arrastres seguidos; `null` crea siempre un paso nuevo (cambiar
   * de armonía, aplicar un preset o una paleta guardada).
   */
  function cambiarPaleta(
    campo: string | null,
    actualizar: (actual: PaletaActual) => PaletaActual,
  ) {
    const ahora = Date.now()

    setHistorial((prev) => {
      const actual = prev.entradas[prev.indice]
      const nuevo = actualizar(actual)
      if (esMismaPaleta(actual, nuevo)) return prev

      return agregarEntrada(prev, nuevo, campo, ahora)
    })
  }

  function cambiarColor(color: string) {
    cambiarPaleta('color', (prev) => ({ ...prev, color }))
  }

  function cambiarArmonia(armonia: Armonia) {
    // al cambiar de armonía cambian la cantidad y el sentido de los colores:
    // los brillos propios anteriores ya no aplican, pero los roles siguen
    // apuntando a posiciones de la nueva paleta
    cambiarPaleta(null, (prev) => ({
      color: prev.color,
      armonia,
      ...(prev.roles ? { roles: { ...prev.roles } } : {}),
    }))
  }

  function cambiarRol(rol: RolSemantico, indice: number) {
    cambiarPaleta(null, (prev) => ({
      ...prev,
      roles: { ...prev.roles, [rol]: indice },
    }))
  }

  function cambiarBrilloGenerado(indice: number, brillo: number) {
    cambiarPaleta(`brillo-${indice}`, (prev) => ({
      ...prev,
      brillos: conAjusteEn(prev.brillos, indice, brillo),
    }))
  }

  function cambiarSaturacionGenerado(indice: number, saturacion: number) {
    cambiarPaleta(`saturacion-${indice}`, (prev) => ({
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
      paletaActual.roles,
    )
    guardarPaletas(nuevas)
    setPaletas(nuevas)

    return limpio
  }

  function aplicar(paleta: PaletaActual) {
    cambiarPaleta(null, () => ({
      color: paleta.color,
      armonia: paleta.armonia,
      ...(paleta.brillos ? { brillos: [...paleta.brillos] } : {}),
      ...(paleta.saturaciones
        ? { saturaciones: [...paleta.saturaciones] }
        : {}),
      ...(paleta.roles ? { roles: { ...paleta.roles } } : {}),
    }))
  }

  function eliminar(nombre: string) {
    const nuevas = quitarPaleta(paletas, nombre)
    guardarPaletas(nuevas)
    setPaletas(nuevas)
  }

  const deshacer = useCallback(() => {
    setHistorial((prev) => {
      if (prev.indice <= 0) return prev

      return {
        ...prev,
        indice: prev.indice - 1,
        coalescencia: { campo: null, momento: 0 },
      }
    })
  }, [])

  const rehacer = useCallback(() => {
    setHistorial((prev) => {
      if (prev.indice >= prev.entradas.length - 1) return prev

      return {
        ...prev,
        indice: prev.indice + 1,
        coalescencia: { campo: null, momento: 0 },
      }
    })
  }, [])

  function limpiarHistorial() {
    setHistorial((prev) => ({
      entradas: [prev.entradas[prev.indice]],
      indice: 0,
      coalescencia: { campo: null, momento: 0 },
    }))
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
        cambiarRol,
        guardarActual,
        aplicar,
        eliminar,
        puedeDeshacer: historial.indice > 0,
        puedeRehacer: historial.indice < historial.entradas.length - 1,
        deshacer,
        rehacer,
        limpiarHistorial,
      }}
    >
      {children}
    </PaletasContext.Provider>
  )
}
