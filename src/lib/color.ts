// Disco de color para elegir un color base sin dependencias.
//
// El disco usa HSV: el ángulo es el matiz, el radio la saturación y el valor
// queda en 1. Esa forma coincide exacta con un `conic-gradient` de matices
// tapado por un `radial-gradient` blanco que se desvanece hacia el borde:
// centro blanco (saturación 0) y borde puro (saturación 1).

import { parseHex } from './contraste'
import type { Armonia, Hsv } from '../types'

/** Lleva un matiz al rango [0, 360). */
function normalizarMatiz(matiz: number): number {
  return ((matiz % 360) + 360) % 360
}

/** Recorta un valor al rango [0, 1]. */
function recortar(valor: number): number {
  return Math.min(1, Math.max(0, valor))
}

/** Canal 0-1 a par hexadecimal de dos dígitos. */
function canalHex(valor: number): string {
  return Math.round(recortar(valor) * 255)
    .toString(16)
    .padStart(2, '0')
}

/**
 * HSV a `#rrggbb`. Acepta matiz fuera de rango y saturación/valor fuera de
 * [0, 1] recortándolos en vez de fallar.
 */
export function hsvAHex({ h, s, v }: Hsv): string {
  const matiz = normalizarMatiz(h)
  const saturacion = recortar(s)
  const valor = recortar(v)

  const croma = valor * saturacion
  const x = croma * (1 - Math.abs(((matiz / 60) % 2) - 1))
  const minimo = valor - croma

  let r = 0
  let g = 0
  let b = 0

  switch (Math.floor(matiz / 60)) {
    case 0:
      r = croma
      g = x
      break
    case 1:
      r = x
      g = croma
      break
    case 2:
      g = croma
      b = x
      break
    case 3:
      g = x
      b = croma
      break
    case 4:
      r = x
      b = croma
      break
    default:
      r = croma
      b = x
  }

  return `#${canalHex(r + minimo)}${canalHex(g + minimo)}${canalHex(b + minimo)}`
}

/**
 * Lleva un hex válido (`#rgb` o `#rrggbb`, con o sin `#`) a la forma canónica
 * `#rrggbb`; null si no es hexadecimal.
 */
export function normalizarHex(color: string): string | null {
  const rgb = parseHex(color)
  if (!rgb) return null

  return `#${[rgb.r, rgb.g, rgb.b]
    .map((canal) => canal.toString(16).padStart(2, '0'))
    .join('')}`
}

/**
 * `#rgb`/`#rrggbb` a HSV, o null si el color no es hexadecimal.
 */
export function hexAHsv(color: string): Hsv | null {
  const rgb = parseHex(color)
  if (!rgb) return null

  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const maximo = Math.max(r, g, b)
  const minimo = Math.min(r, g, b)
  const delta = maximo - minimo

  let matiz = 0
  if (delta !== 0) {
    if (maximo === r) matiz = 60 * (((g - b) / delta) % 6)
    else if (maximo === g) matiz = 60 * ((b - r) / delta + 2)
    else matiz = 60 * ((r - g) / delta + 4)
  }

  return {
    h: normalizarMatiz(matiz),
    s: maximo === 0 ? 0 : delta / maximo,
    v: maximo,
  }
}

/**
 * Punto (en px, relativo a la caja) a HSV del disco. Fuera del círculo la
 * saturación se recorta a 1; el matiz sigue el ángulo desde las 12 en sentido
 * horario, igual que el gradiente.
 */
export function posicionARueda(
  x: number,
  y: number,
  ancho: number,
  alto: number,
): Hsv {
  const radio = Math.min(ancho, alto) / 2
  if (radio <= 0) return { h: 0, s: 0, v: 1 }

  const dx = x - ancho / 2
  const dy = y - alto / 2
  const distancia = Math.hypot(dx, dy)
  if (distancia === 0) return { h: 0, s: 0, v: 1 }

  return {
    h: normalizarMatiz((Math.atan2(dx, -dy) * 180) / Math.PI),
    s: Math.min(1, distancia / radio),
    v: 1,
  }
}

/** Paso por defecto entre colores de las armonías configurables, en grados. */
export const PASO_ARMONIA_POR_DEFECTO = 30

export interface RangoPaso {
  minimo: number
  maximo: number
}

/**
 * Rango permitido del paso según la armonía: la analógica necesita pasos más
 * amplios para separar sus cuatro vecinos (10°–60°) y la split-complementaria
 * permite ajustes más finos alrededor del complementario (5°–50°).
 */
export function rangoPaso(armonia: Armonia): RangoPaso {
  return armonia === 'analogico'
    ? { minimo: 10, maximo: 60 }
    : { minimo: 5, maximo: 50 }
}

/** Recorta y redondea el paso de una armonía al rango permitido. */
export function normalizarPaso(paso: number, armonia: Armonia): number {
  const { minimo, maximo } = rangoPaso(armonia)

  return Math.min(maximo, Math.max(minimo, Math.round(paso)))
}

/**
 * Desplazamientos fijos de matiz de las armonías que no dependen del paso.
 * - complementario: el opuesto en la rueda (180°).
 * - triádico: dos tercios a cada lado (120° y 240°).
 * - tétrada: los cuatro puntos cardinales de la rueda (90°, 180° y 270°).
 */
const DESPLAZAMIENTOS_FIJOS: Readonly<
  Record<'complementario' | 'triadico' | 'tetrada', readonly number[]>
> = {
  complementario: [180],
  triadico: [120, 240],
  tetrada: [90, 180, 270],
}

/**
 * Desplazamientos de matiz de cada armonía de matiz, en grados.
 * - analógico: vecinos a -2, -1, +1 y +2 pasos (30° por defecto).
 * - split: dos vecinos alrededor del complementario, a un paso de distancia.
 */
function desplazamientos(
  armonia: Exclude<Armonia, 'monocromatica' | 'complementario-monocromatico'>,
  paso: number,
): readonly number[] {
  if (armonia === 'analogico') return [-2 * paso, -paso, paso, 2 * paso]
  if (armonia === 'split') return [180 - paso, 180 + paso]
  return DESPLAZAMIENTOS_FIJOS[armonia]
}

/**
 * Colores de una armonía monocromática: mismo matiz, con tintas y sombras
 * obtenidas variando saturación y valor. Si el base es casi blanco o casi
 * negro, se usan valores absolutos para que la escala no colapse.
 */
function coloresMonocromaticos(hsv: Hsv): string[] {
  const valores =
    hsv.v >= 0.9 || hsv.v <= 0.1 ? [0.9, 0.75, 0.6, 0.45] : [1, 0.85, 0.7, 0.55]
  const saturaciones = [0.25, 0.6, 1, 1]

  return valores.map((valor, indice) =>
    hsvAHex({
      h: hsv.h,
      s: hsv.s * saturaciones[indice],
      v: valor,
    }),
  )
}

/**
 * Colores del complementario monocromático: el opuesto puro y, desde cada
 * extremo del disco, una versión a mitad de camino hacia el centro (misma
 * saturación a la mitad, mismo brillo). El color base se agrega aparte.
 */
function coloresComplementarioMonocromatico(hsv: Hsv): string[] {
  const saturacionInterior = hsv.s * 0.5

  return [
    hsvAHex({ ...hsv, h: hsv.h + 180 }),
    hsvAHex({ ...hsv, s: saturacionInterior }),
    hsvAHex({ ...hsv, h: hsv.h + 180, s: saturacionInterior }),
  ]
}

/**
 * Colores de una armonía a partir del color base. `paso` solo afecta a las
 * armonías configurables (analógica y split). Devuelve un arreglo vacío si el
 * color no es hexadecimal (la UI siempre le pasa uno válido).
 */
export function coloresArmonia(
  color: string,
  armonia: Armonia,
  paso: number = PASO_ARMONIA_POR_DEFECTO,
): string[] {
  const hsv = hexAHsv(color)
  if (!hsv) return []

  if (armonia === 'monocromatica') return coloresMonocromaticos(hsv)
  if (armonia === 'complementario-monocromatico') {
    return coloresComplementarioMonocromatico(hsv)
  }

  return desplazamientos(armonia, normalizarPaso(paso, armonia)).map((grados) =>
    hsvAHex({ ...hsv, h: hsv.h + grados }),
  )
}

/**
 * Inverso de `posicionARueda`: HSV a punto (en px) dentro de la caja. Se usa
 * con 100×100 para obtener el marcador en porcentajes.
 */
export function ruedaAPosicion(
  h: number,
  s: number,
  ancho: number,
  alto: number,
): { x: number; y: number } {
  const radio = Math.min(ancho, alto) / 2
  const radianes = (normalizarMatiz(h) * Math.PI) / 180
  const saturacion = recortar(s)

  return {
    x: ancho / 2 + Math.sin(radianes) * radio * saturacion,
    y: alto / 2 - Math.cos(radianes) * radio * saturacion,
  }
}
