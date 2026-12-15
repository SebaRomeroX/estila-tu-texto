import { describe, expect, it } from 'vitest'
import { PASOS_ESCALA, escalaTonal } from './escalasTonales'
import { hexAHsv, hsvAHex } from './color'

describe('escalaTonal', () => {
  it('devuelve los pasos 50 a 900 en orden', () => {
    const escala = escalaTonal('#ff0000')

    expect(escala.map(({ paso }) => paso)).toEqual(PASOS_ESCALA)
    expect(PASOS_ESCALA).toEqual([
      50, 100, 200, 300, 400, 500, 600, 700, 800, 900,
    ])
  })

  it('deriva todos los tonos del mismo matiz y los aclara u oscurece', () => {
    const escala = escalaTonal('#ff0000')
    const hsvs = escala.map(({ color }) => hexAHsv(color))

    for (const hsv of hsvs) {
      expect(hsv.h).toBeCloseTo(0, 5)
    }
    const valores = hsvs.map(({ v }) => v)
    for (let i = 1; i < valores.length; i += 1) {
      expect(valores[i]).toBeLessThan(valores[i - 1])
    }
    // las tintas claras bajan la saturación; las sombras oscuras la conservan
    expect(hsvs[0].s).toBeCloseTo(0.2, 2)
    expect(hsvs[5].s).toBeCloseTo(1, 2)
    expect(hsvs[9].s).toBeCloseTo(1, 2)
  })

  it('conserva el matiz de un color ya oscuro y desaturado', () => {
    const base = '#663355'
    const hsv = hexAHsv(base)
    const escala = escalaTonal(base)

    expect(escala).toHaveLength(10)
    for (const { color } of escala) {
      // la cuantización a 8 bits por canal mueve el matiz menos de 1°
      expect(Math.abs(hexAHsv(color).h - hsv.h)).toBeLessThan(1.5)
    }
    expect(escala[0].color).toBe(hsvAHex({ h: hsv.h, s: hsv.s * 0.2, v: 0.96 }))
  })

  it('recomienda el texto con mejor contraste y su ratio', () => {
    const escala = escalaTonal('#336699')
    const claro = escala[0]
    const oscuro = escala[9]

    expect(claro.texto).toBe('#000000')
    expect(claro.contraste).toBeGreaterThan(4.5)
    expect(oscuro.texto).toBe('#ffffff')
    expect(oscuro.contraste).toBeGreaterThan(4.5)
  })

  it('mantiene la escala en grises cuando la saturación es cero', () => {
    const escala = escalaTonal('#808080')

    expect(escala[0].color).toBe('#f5f5f5')
    expect(escala[9].color).toBe('#242424')
  })

  it('devuelve una lista vacía para un color inválido', () => {
    expect(escalaTonal('no-color')).toEqual([])
  })
})
