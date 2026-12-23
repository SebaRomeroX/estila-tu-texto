import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { PaletasContext } from './paletasContext'
import { hexAHsv, hsvAHex, normalizarPaso } from '../lib/color'
import {
  coloresDePaleta,
  coloresDisponibles,
  indiceFijadoEnPaleta,
  totalColoresArmonia,
} from '../lib/coloresPaleta'
import { decodificarPaleta } from '../lib/compartir'
import { regenerarPaleta } from '../lib/paletasAleatorias'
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
  OpcionesPaletaAleatoria,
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
    cambiarPaleta('color', (prev) => {
      const fijados = prev.fijados ? [...prev.fijados] : undefined
      // si el base está fijado, su valor guardado acompaña al color elegido
      if (fijados && typeof fijados[0] === 'string') fijados[0] = color
      return { ...prev, color, ...(fijados ? { fijados } : {}) }
    })
  }

  function cambiarArmonia(armonia: Armonia) {
    // al cambiar de armonía cambian la cantidad y el sentido de los colores:
    // los brillos propios anteriores ya no aplican, pero los roles siguen
    // apuntando a posiciones de la nueva paleta. Los generados fijados se
    // liberan porque cambian de posición; el pin del base sí se conserva.
    cambiarPaleta(null, (prev) => ({
      color: prev.color,
      armonia,
      ...(prev.paso
        ? {
            paso:
              armonia === 'analogico' || armonia === 'split'
                ? normalizarPaso(prev.paso, armonia)
                : prev.paso,
          }
        : {}),
      ...(prev.roles ? { roles: { ...prev.roles } } : {}),
      ...(typeof prev.fijados?.[0] === 'string'
        ? { fijados: [prev.fijados[0]] }
        : {}),
    }))
  }

  function cambiarPaso(paso: number) {
    // el paso cambia los matices generados: los pines de los generados se
    // liberan (igual que al cambiar de armonía), pero el del base se conserva
    cambiarPaleta('paso', (prev) => ({
      ...prev,
      paso: normalizarPaso(paso, prev.armonia),
      ...(typeof prev.fijados?.[0] === 'string'
        ? { fijados: [prev.fijados[0]] }
        : { fijados: undefined }),
    }))
  }

  function cambiarRol(rol: RolSemantico, indice: number) {
    cambiarPaleta(null, (prev) => ({
      ...prev,
      roles: { ...prev.roles, [rol]: indice },
    }))
  }

  function cambiarAjusteGenerado(
    indice: number,
    campo: 'brillos' | 'saturaciones',
    valor: number,
  ) {
    const clave = campo === 'brillos' ? 'brillo' : 'saturacion'
    const propiedad = campo === 'brillos' ? 'v' : 's'
    const acotado = Math.min(1, Math.max(0, valor))

    cambiarPaleta(`${clave}-${indice}`, (prev) => {
      const posicion = indice + 1
      const indiceFijado = indiceFijadoEnPaleta(prev, posicion)
      if (indiceFijado !== null) {
        // un fijado (incluidos los extras) conserva su hex; el ajuste lo actualiza
        const hsv = hexAHsv(prev.fijados?.[indiceFijado] ?? '')
        if (hsv) {
          const fijados = [...(prev.fijados ?? [])]
          fijados[indiceFijado] = hsvAHex({ ...hsv, [propiedad]: acotado })
          return { ...prev, fijados }
        }
      }

      return {
        ...prev,
        [campo]: conAjusteEn(prev[campo], indice, acotado),
      }
    })
  }

  function cambiarBrilloGenerado(indice: number, brillo: number) {
    cambiarAjusteGenerado(indice, 'brillos', brillo)
  }

  function cambiarSaturacionGenerado(indice: number, saturacion: number) {
    cambiarAjusteGenerado(indice, 'saturaciones', saturacion)
  }

  function alternarFijado(indice: number) {
    cambiarPaleta(null, (prev) => {
      const colores = coloresDePaleta(prev)
      if (indice < 0 || indice >= colores.length) return prev

      const totalArmonia = totalColoresArmonia(prev)
      const fijados = colores.map((color, posicion) => {
        if (posicion >= totalArmonia) return color
        const actual = prev.fijados?.[posicion]
        return typeof actual === 'string' ? actual : null
      })

      if (indice >= totalArmonia) {
        // los extras solo existen mientras están fijados: destrabarlos los quita
        fijados.splice(indice, 1)
      } else if (typeof fijados[indice] === 'string') {
        fijados[indice] = null
      } else {
        fijados[indice] = indice === 0 ? prev.color : colores[indice]
      }
      while (fijados.length > 0 && fijados[fijados.length - 1] === null) {
        fijados.pop()
      }

      return {
        ...prev,
        fijados: fijados.length > 0 ? fijados : undefined,
      }
    })
  }

  function regenerar(opciones: OpcionesPaletaAleatoria) {
    cambiarPaleta(null, (prev) => regenerarPaleta(prev, opciones))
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
      paletaActual.fijados,
      paletaActual.paso,
    )
    guardarPaletas(nuevas)
    setPaletas(nuevas)

    return limpio
  }

  function aplicar(paleta: PaletaActual) {
    cambiarPaleta(null, () => ({
      color: paleta.color,
      armonia: paleta.armonia,
      ...(paleta.paso ? { paso: paleta.paso } : {}),
      ...(paleta.brillos ? { brillos: [...paleta.brillos] } : {}),
      ...(paleta.saturaciones
        ? { saturaciones: [...paleta.saturaciones] }
        : {}),
      ...(paleta.fijados ? { fijados: [...paleta.fijados] } : {}),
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
        cambiarPaso,
        cambiarBrilloGenerado,
        cambiarSaturacionGenerado,
        cambiarRol,
        alternarFijado,
        regenerar,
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
