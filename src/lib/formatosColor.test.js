import { describe, expect, it } from 'vitest'
import { FORMATOS_COLOR, formatearColor, hexAHsl } from './formatosColor'

describe('FORMATOS_COLOR', () => {
  it('ofrece hex, rgb y hsl', () => {
    expect(FORMATOS_COLOR).toEqual(['hex', 'rgb', 'hsl'])
  })
})

describe('hexAHsl', () => {
  it('convierte primarios y secundarios', () => {
    expect(hexAHsl('#ff0000')).toEqual({ h: 0, s: 1, l: 0.5 })
    expect(hexAHsl('#00ff00')).toEqual({ h: 120, s: 1, l: 0.5 })
    expect(hexAHsl('#0000ff')).toEqual({ h: 240, s: 1, l: 0.5 })
    expect(hexAHsl('#ffff00')).toEqual({ h: 60, s: 1, l: 0.5 })
    expect(hexAHsl('#00ffff')).toEqual({ h: 180, s: 1, l: 0.5 })
    expect(hexAHsl('#ff00ff')).toEqual({ h: 300, s: 1, l: 0.5 })
  })

  it('calcula grises y extremos sin saturación', () => {
    expect(hexAHsl('#808080')).toEqual({ h: 0, s: 0, l: 128 / 255 })
    expect(hexAHsl('#ffffff')).toEqual({ h: 0, s: 0, l: 1 })
    expect(hexAHsl('#000000')).toEqual({ h: 0, s: 0, l: 0 })
  })

  it('devuelve null si el color no es hexadecimal', () => {
    expect(hexAHsl('azul')).toBeNull()
  })
})

describe('formatearColor', () => {
  it('formatea en HEX mayúsculas, RGB y HSL', () => {
    expect(formatearColor('#ff0000', 'hex')).toBe('#FF0000')
    expect(formatearColor('#0f0', 'rgb')).toBe('rgb(0, 255, 0)')
    expect(formatearColor('#ff0000', 'hsl')).toBe('hsl(0, 100%, 50%)')
    expect(formatearColor('#0000ff', 'hsl')).toBe('hsl(240, 100%, 50%)')
  })

  it('devuelve null si el color no es hexadecimal', () => {
    expect(formatearColor('azul', 'hex')).toBeNull()
  })
})
