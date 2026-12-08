import { describe, expect, it } from 'vitest'
import {
  colorComplementario,
  hexAHsv,
  hsvAHex,
  posicionARueda,
  ruedaAPosicion,
} from './color'

describe('hsvAHex', () => {
  it('convierte los matices primarios y secundarios', () => {
    expect(hsvAHex({ h: 0, s: 1, v: 1 })).toBe('#ff0000')
    expect(hsvAHex({ h: 60, s: 1, v: 1 })).toBe('#ffff00')
    expect(hsvAHex({ h: 120, s: 1, v: 1 })).toBe('#00ff00')
    expect(hsvAHex({ h: 180, s: 1, v: 1 })).toBe('#00ffff')
    expect(hsvAHex({ h: 240, s: 1, v: 1 })).toBe('#0000ff')
    expect(hsvAHex({ h: 300, s: 1, v: 1 })).toBe('#ff00ff')
  })

  it('cubre los seis tramos del círculo', () => {
    expect(hsvAHex({ h: 30, s: 1, v: 1 })).toBe('#ff8000')
    expect(hsvAHex({ h: 90, s: 1, v: 1 })).toBe('#80ff00')
    expect(hsvAHex({ h: 150, s: 1, v: 1 })).toBe('#00ff80')
    expect(hsvAHex({ h: 210, s: 1, v: 1 })).toBe('#0080ff')
    expect(hsvAHex({ h: 270, s: 1, v: 1 })).toBe('#8000ff')
    expect(hsvAHex({ h: 330, s: 1, v: 1 })).toBe('#ff0080')
  })

  it('normaliza el matiz y recorta saturación y valor', () => {
    expect(hsvAHex({ h: 360, s: 1, v: 1 })).toBe('#ff0000')
    expect(hsvAHex({ h: -120, s: 1, v: 1 })).toBe('#0000ff')
    expect(hsvAHex({ h: 0, s: 2, v: 2 })).toBe('#ff0000')
    expect(hsvAHex({ h: 0, s: 0, v: 1 })).toBe('#ffffff')
    expect(hsvAHex({ h: 0, s: 1, v: 0 })).toBe('#000000')
    expect(hsvAHex({ h: 240, s: 1, v: 0.5 })).toBe('#000080')
  })
})

describe('hexAHsv', () => {
  it('convierte colores hex a HSV', () => {
    expect(hexAHsv('#ff0000')).toEqual({ h: 0, s: 1, v: 1 })
    expect(hexAHsv('#00ff00')).toEqual({ h: 120, s: 1, v: 1 })
    expect(hexAHsv('#0000ff')).toEqual({ h: 240, s: 1, v: 1 })
    expect(hexAHsv('#ffff00')).toEqual({ h: 60, s: 1, v: 1 })
    expect(hexAHsv('#00ffff')).toEqual({ h: 180, s: 1, v: 1 })
    expect(hexAHsv('#ff00ff')).toEqual({ h: 300, s: 1, v: 1 })
  })

  it('acepta la forma corta y sin numeral', () => {
    expect(hexAHsv('f00')).toEqual({ h: 0, s: 1, v: 1 })
    expect(hexAHsv('#0f0')).toEqual({ h: 120, s: 1, v: 1 })
  })

  it('maneja grises y negro sin matiz', () => {
    expect(hexAHsv('#808080')).toEqual({ h: 0, s: 0, v: 128 / 255 })
    expect(hexAHsv('#000000')).toEqual({ h: 0, s: 0, v: 0 })
  })

  it('devuelve null si el color no es hexadecimal', () => {
    expect(hexAHsv('azul')).toBeNull()
    expect(hexAHsv('#12345')).toBeNull()
  })
})

describe('colorComplementario', () => {
  it('gira el matiz 180° conservando saturación y valor', () => {
    expect(colorComplementario('#ff0000')).toBe('#00ffff')
    expect(colorComplementario('#00ffff')).toBe('#ff0000')
    expect(colorComplementario('#ff8000')).toBe('#007fff')
    expect(colorComplementario('#f00')).toBe('#00ffff')
  })

  it('deja igual un gris (sin matiz)', () => {
    expect(colorComplementario('#808080')).toBe('#808080')
  })

  it('devuelve el valor original si el color no es válido', () => {
    expect(colorComplementario('azul')).toBe('azul')
  })
})

describe('posicionARueda', () => {
  it('mapea el ángulo desde las 12 en sentido horario', () => {
    expect(posicionARueda(50, 0, 100, 100)).toEqual({ h: 0, s: 1, v: 1 })
    expect(posicionARueda(100, 50, 100, 100).h).toBeCloseTo(90)
    expect(posicionARueda(50, 100, 100, 100).h).toBeCloseTo(180)
    expect(posicionARueda(0, 50, 100, 100).h).toBeCloseTo(270)
  })

  it('calcula la saturación por radio y la recorta fuera del círculo', () => {
    expect(posicionARueda(75, 50, 100, 100).s).toBeCloseTo(0.5)
    expect(posicionARueda(200, 50, 100, 100).s).toBe(1)
  })

  it('devuelve el centro sin color para distancia o radio cero', () => {
    expect(posicionARueda(50, 50, 100, 100)).toEqual({ h: 0, s: 0, v: 1 })
    expect(posicionARueda(10, 10, 0, 0)).toEqual({ h: 0, s: 0, v: 1 })
  })

  it('usa el lado menor cuando la caja no es cuadrada', () => {
    expect(posicionARueda(100, 25, 100, 50)).toEqual({ h: 90, s: 1, v: 1 })
  })
})

describe('ruedaAPosicion', () => {
  it('ubica el marcador según matiz y saturación', () => {
    expect(ruedaAPosicion(0, 1, 100, 100).x).toBeCloseTo(50)
    expect(ruedaAPosicion(0, 1, 100, 100).y).toBeCloseTo(0)
    expect(ruedaAPosicion(90, 1, 100, 100).x).toBeCloseTo(100)
    expect(ruedaAPosicion(90, 1, 100, 100).y).toBeCloseTo(50)
    expect(ruedaAPosicion(180, 1, 100, 100).y).toBeCloseTo(100)
    expect(ruedaAPosicion(270, 1, 100, 100).x).toBeCloseTo(0)
  })

  it('normaliza el matiz y recorta la saturación', () => {
    expect(ruedaAPosicion(-90, 1, 100, 100).x).toBeCloseTo(0)
    expect(ruedaAPosicion(0, 2, 100, 100).y).toBeCloseTo(0)
    expect(ruedaAPosicion(0, -1, 100, 100)).toEqual({ x: 50, y: 50 })
  })

  it('usa el lado menor cuando la caja no es cuadrada', () => {
    expect(ruedaAPosicion(0, 1, 100, 50).y).toBeCloseTo(0)
  })
})
