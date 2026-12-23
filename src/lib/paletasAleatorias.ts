// Generador de paletas aleatorias con filtros de armonía y contraste mínimo.
// Respeta los colores fijados: el base fijado conserva su color y los
// generados fijados conservan su hex exacto mediante `fijados`; el resto se
// sortea de nuevo.

import { PASO_ARMONIA_POR_DEFECTO, coloresArmonia, hsvAHex } from './color'
import { MAX_COLORES_PALETA, coloresDePaleta } from './coloresPaleta'
import { ratioContraste } from './contraste'
import { ARMONIAS } from './paletasGuardadas'
import type {
  Armonia,
  FiltroArmonia,
  OpcionesPaletaAleatoria,
  PaletaActual,
} from '../types'

/** Opciones de contraste mínimo que ofrece la interfaz (ratio WCAG). */
export const CONTRASTES_MINIMOS: ReadonlyArray<number> = Object.freeze([
  1, 3, 4.5, 7,
])

const MAX_CONTRASTE = 21
const INTENTOS = 120

function acotarContraste(valor: number): number {
  return Math.min(MAX_CONTRASTE, Math.max(1, valor))
}

function elegir<T>(lista: ReadonlyArray<T>, azar: () => number): T {
  const indice = Math.min(lista.length - 1, Math.floor(azar() * lista.length))
  return lista[indice]
}

function cantidadColoresArmonia(armonia: Armonia): number {
  return 1 + coloresArmonia('#000000', armonia).length
}

function coloresRequeridos(fijados: Array<string | null> | undefined): number {
  if (!fijados) return 1

  let requeridos = 1
  for (let indice = 0; indice < fijados.length; indice += 1) {
    if (typeof fijados[indice] === 'string') {
      requeridos = Math.max(requeridos, indice + 1)
    }
  }

  return Math.min(MAX_COLORES_PALETA, requeridos)
}

/**
 * Armonías que pueden conservar todos los colores fijados de una paleta: su
 * cantidad de colores (base incluido) alcanza para la última posición fijada.
 */
export function armoniasCompatibles(
  fijados: Array<string | null> | undefined,
): Armonia[] {
  const requeridos = coloresRequeridos(fijados)

  return ARMONIAS.filter(
    (armonia) => cantidadColoresArmonia(armonia) >= requeridos,
  )
}

function elegirArmonia(
  filtro: FiltroArmonia,
  fijados: Array<string | null> | undefined,
  azar: () => number,
): Armonia {
  const compatibles = armoniasCompatibles(fijados)
  if (filtro !== 'todas' && compatibles.includes(filtro)) return filtro
  return elegir(compatibles, azar)
}

function colorBaseAleatorio(azar: () => number, minimo: number): string {
  const h = azar() * 360
  if (minimo <= 1) {
    return hsvAHex({ h, s: azar(), v: azar() })
  }

  // con filtro de contraste, el base se elige claro u oscuro y el generado
  // se genera del lado opuesto para que el ratio sea alcanzable
  const claro = azar() < 0.5
  const s = claro ? azar() * 0.2 : azar() * 0.3
  const v = claro ? 0.9 + azar() * 0.1 : azar() * 0.08
  return hsvAHex({ h, s, v })
}

function esClaro(color: string): boolean {
  return (
    Number(ratioContraste('#000000', color)) >=
    Number(ratioContraste('#ffffff', color))
  )
}

function candidatoAleatorio(
  armonia: Armonia,
  baseFija: string | undefined,
  minimo: number,
  azar: () => number,
  paso: number,
): PaletaActual {
  const color = baseFija ?? colorBaseAleatorio(azar, minimo)
  const claro = esClaro(color)
  const cantidad = coloresArmonia('#000000', armonia, paso).length
  const brillos: number[] = []
  const saturaciones: number[] = []

  for (let indice = 0; indice < cantidad; indice += 1) {
    if (minimo <= 1) {
      saturaciones.push(azar())
      brillos.push(azar())
    } else if (claro) {
      saturaciones.push(azar())
      brillos.push(azar() * (minimo >= 4.5 ? 0.22 : 0.45))
    } else {
      saturaciones.push(azar() * 0.25)
      brillos.push(0.88 + azar() * 0.12)
    }
  }

  return {
    color,
    armonia,
    ...(paso !== PASO_ARMONIA_POR_DEFECTO ? { paso } : {}),
    brillos,
    saturaciones,
  }
}

function copiarFijados(
  fijados: Array<string | null> | undefined,
  cantidadColores: number,
): Array<string | null> | undefined {
  if (!fijados) return undefined

  const copia = Array.from({ length: cantidadColores }, (_, indice) => {
    const entrada = fijados[indice]
    if (indice === 0) return entrada ?? null
    return typeof entrada === 'string' ? entrada : null
  })

  return copia.some((color) => color !== null) ? copia : undefined
}

function cumpleContraste(paleta: PaletaActual, minimo: number): boolean {
  const colores = coloresDePaleta(paleta)
  const base = colores[0]
  const fijados = paleta.fijados ?? []

  return colores.slice(1).every((color, indice) => {
    // un color fijado por el usuario no se cambia para cumplir el filtro
    if (typeof fijados[indice + 1] === 'string') return true
    return Number(ratioContraste(color, base)) >= minimo
  })
}

function extremoParaBase(base: string): { s: number; v: number } {
  const negro = Number(ratioContraste('#000000', base))
  const blanco = Number(ratioContraste('#ffffff', base))
  return negro >= blanco ? { s: 0, v: 0 } : { s: 0, v: 1 }
}

function paletaExtremos(
  color: string,
  armonia: Armonia,
  fijados: Array<string | null> | undefined,
  paso: number,
): PaletaActual {
  const cantidad = coloresArmonia('#000000', armonia, paso).length
  const extremo = extremoParaBase(color)
  const brillos = Array.from({ length: cantidad }, () => extremo.v)
  const saturaciones = Array.from({ length: cantidad }, () => extremo.s)

  return {
    color,
    armonia,
    ...(paso !== PASO_ARMONIA_POR_DEFECTO ? { paso } : {}),
    brillos,
    saturaciones,
    ...(fijados ? { fijados } : {}),
  }
}

function buscarPaleta(
  armonia: Armonia,
  baseFija: string | undefined,
  fijados: Array<string | null> | undefined,
  minimo: number,
  azar: () => number,
  paso: number,
): PaletaActual {
  const cantidad = coloresArmonia('#000000', armonia, paso).length
  const fijadosCopia = copiarFijados(fijados, cantidad + 1)

  for (let intento = 0; intento < INTENTOS; intento += 1) {
    const candidato = candidatoAleatorio(armonia, baseFija, minimo, azar, paso)
    const paleta: PaletaActual = {
      ...candidato,
      ...(fijadosCopia ? { fijados: fijadosCopia } : {}),
    }
    if (cumpleContraste(paleta, minimo)) return paleta
  }

  if (baseFija === undefined) {
    // blanco puro + generados negros: contraste 21:1, el máximo posible
    return paletaExtremos('#ffffff', armonia, fijadosCopia, paso)
  }

  // con el base fijado, cada color libre toma el extremo que más contrasta
  return paletaExtremos(baseFija, armonia, fijadosCopia, paso)
}

/**
 * Genera una paleta nueva con la armonía filtrada (o una al azar) y el
 * contraste mínimo pedido entre cada color generado y el base.
 */
export function generarPaletaAleatoria(
  opciones: OpcionesPaletaAleatoria,
  azar: () => number = Math.random,
): PaletaActual {
  const armonia = elegirArmonia(opciones.armonia, undefined, azar)
  const minimo = acotarContraste(opciones.contrasteMinimo)

  return buscarPaleta(
    armonia,
    undefined,
    undefined,
    minimo,
    azar,
    PASO_ARMONIA_POR_DEFECTO,
  )
}

/**
 * Regenera una paleta conservando los colores fijados: si el base está fijado
 * no cambia, y los generados fijados mantienen su hex exacto. El resto se
 * sortea de nuevo con los filtros dados.
 */
export function regenerarPaleta(
  actual: PaletaActual,
  opciones: OpcionesPaletaAleatoria,
  azar: () => number = Math.random,
): PaletaActual {
  const armonia = elegirArmonia(opciones.armonia, actual.fijados, azar)
  const minimo = acotarContraste(opciones.contrasteMinimo)
  const baseFija =
    typeof actual.fijados?.[0] === 'string' ? actual.color : undefined

  return buscarPaleta(
    armonia,
    baseFija,
    actual.fijados,
    minimo,
    azar,
    actual.paso ?? PASO_ARMONIA_POR_DEFECTO,
  )
}
