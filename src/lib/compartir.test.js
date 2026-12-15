import { beforeEach, describe, expect, it } from 'vitest'
import {
  codificarEstado,
  codificarPaleta,
  crearEnlace,
  crearEnlacePaleta,
  decodificarEstado,
  decodificarPaleta,
  limpiarHashCompartido,
} from './compartir'
import { ESTILOS_POR_DEFECTO } from './estilos'
import { contenidoDesdeTexto, textoPlano } from './formato'
import { PALETA_POR_DEFECTO } from './paletasGuardadas'
import { TEXTO_POR_DEFECTO } from './texto'

const TEXTO = {
  ...TEXTO_POR_DEFECTO,
  titulo: 'Título con ñ, emoji 🎨 y\nsalto de línea',
}
const CONTENIDO = contenidoDesdeTexto(TEXTO)
const ESTILOS = { ...ESTILOS_POR_DEFECTO, color: '#123456' }

const aBase64 = (texto) =>
  btoa(
    Array.from(new TextEncoder().encode(texto), (byte) =>
      String.fromCharCode(byte),
    ).join(''),
  )
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')

describe('codificarEstado / decodificarEstado', () => {
  it('hace roundtrip con acentos, emoji y saltos de línea', () => {
    const estado = decodificarEstado(`#s=${codificarEstado(TEXTO, ESTILOS)}`)

    expect(estado).toEqual({ contenido: CONTENIDO, estilos: ESTILOS })
  })

  it('conserva el formato por tramos y las citas', () => {
    const contenido = contenidoDesdeTexto(TEXTO)
    contenido.tramos.titulo = [
      { texto: 'Título ', marcas: [] },
      { texto: 'con ñ', marcas: ['negrita', 'cursiva'] },
    ]
    contenido.citas.parrafo2 = true

    const estado = decodificarEstado(
      `#s=${codificarEstado(contenido, ESTILOS)}`,
    )

    expect(estado?.contenido).toEqual(contenido)
  })

  it('acepta el hash sin #', () => {
    expect(
      decodificarEstado(`s=${codificarEstado(TEXTO, ESTILOS)}`),
    ).not.toBeNull()
  })

  it('devuelve null sin enlace, con base64 roto o con JSON inválido', () => {
    expect(decodificarEstado('')).toBeNull()
    expect(decodificarEstado('#seccion')).toBeNull()
    expect(decodificarEstado('#s=%%%')).toBeNull()
    expect(decodificarEstado(`#s=${aBase64('no es json')}`)).toBeNull()
    // base64 sin relleno y con longitud múltiplo de 4 (rama sin padding)
    expect(decodificarEstado('#s=YWJj')).toBeNull()
  })

  it('ignora enlaces de otra versión o que no son objetos', () => {
    expect(decodificarEstado(`#s=${aBase64('{"v":9}')}`)).toBeNull()
    expect(decodificarEstado(`#s=${aBase64('null')}`)).toBeNull()
    expect(decodificarEstado(`#s=${aBase64('[1,2]')}`)).toBeNull()
  })

  it('migra los enlaces v1 (solo strings) al contenido por tramos', () => {
    const payload = aBase64(
      JSON.stringify({
        v: 1,
        texto: { ...TEXTO, intruso: 'x', parrafo1: 42 },
        estilos: { color: '#abcdef', size: 5 },
      }),
    )

    const estado = decodificarEstado(`#s=${payload}`)
    if (!estado) throw new Error('el payload v1 debería decodificar')

    const texto = textoPlano(estado.contenido)
    expect(texto.titulo).toBe(TEXTO.titulo)
    // un tipo incorrecto cae al default
    expect(texto.parrafo1).toBe(TEXTO_POR_DEFECTO.parrafo1)
    expect(texto).not.toHaveProperty('intruso')
    expect(estado.contenido.citas.parrafo1).toBe(false)
    expect(estado.estilos.color).toBe('#abcdef')
    expect(estado.estilos.size).toBe(ESTILOS_POR_DEFECTO.size)
  })

  it('sanea el contenido v2 con tramos y citas inválidos', () => {
    const payload = aBase64(
      JSON.stringify({
        v: 2,
        contenido: {
          tramos: {
            titulo: [
              { texto: 'Bien ', marcas: ['negrita', 'desconocida'] },
              { texto: 'hecho', marcas: 'no-es-array' },
              { texto: '', marcas: [] },
              'basura',
              { texto: 7, marcas: [] },
            ],
            parrafo1: 'no-es-array',
          },
          citas: { titulo: true, parrafo2: 'sí' },
        },
        estilos: { color: '#abcdef' },
      }),
    )

    const estado = decodificarEstado(`#s=${payload}`)
    if (!estado) throw new Error('el payload v2 debería decodificar')

    expect(estado.contenido.tramos.titulo).toEqual([
      { texto: 'Bien ', marcas: ['negrita'] },
      { texto: 'hecho', marcas: [] },
    ])
    // un campo sin array cae al default del campo
    expect(textoPlano(estado.contenido).parrafo1).toBe(
      TEXTO_POR_DEFECTO.parrafo1,
    )
    // las citas solo aceptan true literal
    expect(estado.contenido.citas.titulo).toBe(true)
    expect(estado.contenido.citas.parrafo2).toBe(false)
    expect(estado.estilos.color).toBe('#abcdef')
  })

  it('cae a defaults si contenido y citas no son objetos', () => {
    const payload = aBase64(
      JSON.stringify({
        v: 2,
        contenido: { tramos: 'roto', citas: 5 },
      }),
    )

    const estado = decodificarEstado(`#s=${payload}`)
    if (!estado) throw new Error('el payload v2 debería decodificar')

    expect(textoPlano(estado.contenido)).toEqual(TEXTO_POR_DEFECTO)
  })
})

describe('crearEnlace', () => {
  it('conserva path y query, y reemplaza el hash', () => {
    const enlace = crearEnlace(
      TEXTO,
      ESTILOS,
      'https://ejemplo.test/app?x=1#viejo',
    )
    const url = new URL(enlace)

    expect(url.pathname).toBe('/app')
    expect(url.search).toBe('?x=1')
    expect(url.hash.startsWith('#s=')).toBe(true)
    expect(decodificarEstado(url.hash)).toEqual({
      contenido: CONTENIDO,
      estilos: ESTILOS,
    })
  })
})

describe('paletas compartidas', () => {
  const PALETA = {
    color: '#123456',
    armonia: 'analogico',
    brillos: [null, 0.5],
    saturaciones: [0.25, null],
    fijados: [null, '#00ff00'],
    roles: { fondo: 2, borde: 0 },
  }

  it('hace roundtrip con armonía y ajustes por color', () => {
    expect(decodificarPaleta(`#p=${codificarPaleta(PALETA)}`)).toEqual(PALETA)
  })

  it('acepta el hash sin # y sanea una paleta parcial', () => {
    expect(decodificarPaleta(`p=${codificarPaleta(PALETA)}`)).not.toBeNull()

    const payload = aBase64(
      JSON.stringify({
        v: 1,
        paleta: { color: '#0f0', armonia: 'otra', brillos: [0.5, 'x', 2] },
      }),
    )

    expect(decodificarPaleta(`#p=${payload}`)).toEqual({
      color: '#00ff00',
      armonia: PALETA_POR_DEFECTO.armonia,
      brillos: [0.5, null, 1],
    })
  })

  it('devuelve null sin enlace, roto, con otra versión o sin objeto', () => {
    expect(decodificarPaleta('')).toBeNull()
    expect(decodificarPaleta('#seccion')).toBeNull()
    expect(decodificarPaleta('#p=%%%')).toBeNull()
    expect(decodificarPaleta(`#p=${aBase64('no es json')}`)).toBeNull()
    expect(decodificarPaleta(`#p=${aBase64('null')}`)).toBeNull()
    expect(decodificarPaleta(`#p=${aBase64('{"v":9}')}`)).toBeNull()
  })

  it('arma la URL de la paleta conservando path y query', () => {
    const enlace = crearEnlacePaleta(
      PALETA,
      'https://ejemplo.test/app?x=1#viejo',
    )
    const url = new URL(enlace)

    expect(url.pathname).toBe('/app')
    expect(url.search).toBe('?x=1')
    expect(url.hash.startsWith('#p=')).toBe(true)
    expect(decodificarPaleta(url.hash)).toEqual(PALETA)
  })
})

describe('limpiarHashCompartido', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('quita el estado compartido válido', () => {
    window.location.hash = `s=${codificarEstado(TEXTO, ESTILOS)}`

    limpiarHashCompartido()

    expect(window.location.hash).toBe('')
  })

  it('quita también una paleta compartida', () => {
    window.location.hash = `p=${codificarPaleta({
      color: '#ff0000',
      armonia: 'complementario',
    })}`

    limpiarHashCompartido()

    expect(window.location.hash).toBe('')
  })

  it('respeta un ancla que no es un estado', () => {
    window.location.hash = 'seccion'

    limpiarHashCompartido()

    expect(window.location.hash).toBe('#seccion')
  })
})
