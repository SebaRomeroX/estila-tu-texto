import { describe, expect, it } from 'vitest'
import { MINIMO_AA, matrizContraste, paresBajos } from './contrastePaleta'

describe('matrizContraste', () => {
  it('calcula todas las combinaciones en el orden recibido', () => {
    const matriz = matrizContraste(['#000000', '#ffffff'])

    expect(matriz).toHaveLength(2)
    expect(matriz[0]).toHaveLength(2)
    expect(matriz[0][0]?.ratio).toBe(1)
    expect(matriz[0][1]?.ratio).toBeCloseTo(21)
    expect(matriz[1][0]?.ratio).toBeCloseTo(21)
  })

  it('marca con null los colores que no son hexadecimales', () => {
    const matriz = matrizContraste(['#000000', 'azul'])

    expect(matriz[0][1]).toBeNull()
    expect(matriz[1][0]).toBeNull()
  })
})

describe('paresBajos', () => {
  it('devuelve cada par distinto que no alcanza el mínimo', () => {
    const pares = paresBajos(['#000000', '#ffffff', '#777777'], 10)

    expect(pares.map(({ texto, fondo }) => [texto, fondo])).toEqual([
      ['#000000', '#777777'],
      ['#ffffff', '#777777'],
    ])
    expect(pares[0].resultado.ratio).toBeLessThan(10)
  })

  it('no repite el par al revés ni compara un color consigo mismo', () => {
    const pares = paresBajos(['#000000', '#000000'], 10)

    expect(pares).toHaveLength(0)
  })

  it('usa 4.5:1 por defecto y descarta colores inválidos', () => {
    expect(MINIMO_AA).toBe(4.5)
    expect(paresBajos(['#000000', '#ffffff'])).toEqual([])
    expect(paresBajos(['#000000', 'azul'], 10)).toEqual([])
  })
})
