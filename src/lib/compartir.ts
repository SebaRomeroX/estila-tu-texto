import { ESTILOS_POR_DEFECTO } from './estilos'
import {
  contenidoDesdeTexto,
  normalizarContenido,
  sanearContenido,
} from './formato'
import { sanearPaletaActual } from './paletasGuardadas'
import { sanearObjeto } from './persistencia'
import { TEXTO_POR_DEFECTO } from './texto'
import type {
  EntradaTexto,
  EstadoCompartido,
  Estilos,
  PaletaActual,
} from '../types'

// Versión del formato del enlace: si cambia la forma del estado, los enlaces
// viejos se migran en vez de aplicarse mal. v1 guardaba solo strings; v2
// agrega los tramos con formato y las citas.
const VERSION = 2

// La paleta usa su propio parámetro (`p`) para que un enlace pueda llevar
// texto y paleta sin pisarse. v1 es la primera forma del payload.
const VERSION_PALETA = 1

/**
 * base64url (sin +, / ni relleno) de un string UTF-8: seguro dentro del hash.
 */
function aBase64Url(texto: string): string {
  const bytes = new TextEncoder().encode(texto)
  let binario = ''
  for (const byte of bytes) binario += String.fromCharCode(byte)

  return btoa(binario)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

/**
 * Inverso de aBase64Url, tolerante al relleno que falte.
 */
function deBase64Url(codificado: string): string {
  const base64 = codificado.replaceAll('-', '+').replaceAll('_', '/')
  const relleno = base64.length % 4
  const conRelleno = relleno ? base64 + '='.repeat(4 - relleno) : base64
  const binario = atob(conRelleno)
  const bytes = Uint8Array.from(binario, (caracter) => caracter.charCodeAt(0))

  return new TextDecoder().decode(bytes)
}

/**
 * Serializa contenido + estilos para meterlos en el hash de la URL. Acepta la
 * forma vieja (strings) para no romper llamadas existentes.
 */
export function codificarEstado(
  entrada: EntradaTexto,
  estilos: Estilos,
): string {
  return aBase64Url(
    JSON.stringify({
      v: VERSION,
      contenido: normalizarContenido(entrada),
      estilos,
    }),
  )
}

/**
 * Lee el estado de un hash (#s=...). Devuelve null si no hay enlace, si el
 * base64 o el JSON están rotos, si la versión no coincide o si el contenido
 * no es un objeto. El estado se sanea con los defaults: un enlace manipulado
 * no puede meter claves ni tipos que la app no conozca.
 */
export function decodificarEstado(hash: string): EstadoCompartido | null {
  try {
    const parametros = new URLSearchParams(String(hash).replace(/^#/, ''))
    const codificado = parametros.get('s')
    if (!codificado) return null

    const datos: unknown = JSON.parse(deBase64Url(codificado))
    if (typeof datos !== 'object' || datos === null) return null

    const objeto = datos as Record<string, unknown>
    const estilos = sanearObjeto(objeto.estilos, ESTILOS_POR_DEFECTO)

    if (objeto.v === 1) {
      // enlaces viejos: el texto era un objeto plano de strings
      return {
        contenido: contenidoDesdeTexto(
          sanearObjeto(objeto.texto, TEXTO_POR_DEFECTO),
        ),
        estilos,
      }
    }

    if (objeto.v !== VERSION) return null

    return {
      contenido: sanearContenido(objeto.contenido, TEXTO_POR_DEFECTO),
      estilos,
    }
  } catch {
    // base64 roto, JSON inválido o hash ausente
    return null
  }
}

/**
 * Arma la URL completa para compartir. No modifica la ubicación actual: el
 * enlace se copia sin ensuciar el historial ni pisar ediciones al recargar.
 */
export function crearEnlace(
  entrada: EntradaTexto,
  estilos: Estilos,
  base: string,
): string {
  const url = new URL(base)
  url.hash = `s=${codificarEstado(entrada, estilos)}`

  return url.toString()
}

/**
 * Serializa una paleta para el hash de la URL. Se guarda la forma completa
 * (color, armonía, brillos y saturaciones) para que el enlace reproduzca
 * exactamente lo que el usuario ve.
 */
export function codificarPaleta(paleta: PaletaActual): string {
  return aBase64Url(JSON.stringify({ v: VERSION_PALETA, paleta }))
}

/**
 * Lee una paleta de un hash (#p=...). Devuelve null si no hay enlace, si el
 * base64 o el JSON están rotos o si la versión no coincide. La paleta se
 * sanea con los defaults: un enlace manipulado no puede meter tipos raros.
 */
export function decodificarPaleta(hash: string): PaletaActual | null {
  try {
    const parametros = new URLSearchParams(String(hash).replace(/^#/, ''))
    const codificado = parametros.get('p')
    if (!codificado) return null

    const datos: unknown = JSON.parse(deBase64Url(codificado))
    if (typeof datos !== 'object' || datos === null) return null

    const objeto = datos as Record<string, unknown>
    if (objeto.v !== VERSION_PALETA) return null

    return sanearPaletaActual(objeto.paleta)
  } catch {
    // base64 roto, JSON inválido o hash ausente
    return null
  }
}

/**
 * Arma la URL completa para compartir una paleta. No modifica la ubicación
 * actual: el enlace se copia sin ensuciar el historial.
 */
export function crearEnlacePaleta(paleta: PaletaActual, base: string): string {
  const url = new URL(base)
  url.hash = `p=${codificarPaleta(paleta)}`

  return url.toString()
}

/**
 * Si la URL actual trae un estado compartido válido (texto o paleta), lo quita
 * del hash: el enlace se aplica una vez y a partir de ahí manda la persistencia
 * normal. Un ancla cualquiera (#seccion) se respeta.
 */
export function limpiarHashCompartido(): void {
  const hash = window.location.hash
  if (decodificarEstado(hash) === null && decodificarPaleta(hash) === null) {
    return
  }

  const { pathname, search } = window.location
  window.history.replaceState(null, '', `${pathname}${search}`)
}
