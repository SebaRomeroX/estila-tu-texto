import { describe, expect, it } from 'vitest'
import {
  coloresArmonia,
  hexAHsv,
  hsvAHex,
  normalizarHex,
  normalizarPaso,
  posicionARueda,
  rangoPaso,
  ruedaAPosicion,
} from './color'

describe('normalizarHex', () => {
  it('completa el hex corto y devuelve la forma canónica', () => {
    expect(normalizarHex('#0f0')).toBe('#00ff00')
    expect(normalizarHex('FF0000')).toBe('#ff0000')
    expect(normalizarHex('#A1B2C3')).toBe('#a1b2c3')
  })

  it('devuelve null para valores que no son hex', () => {
    expect(normalizarHex('azul')).toBeNull()
    expect(normalizarHex('#12345')).toBeNull()
    expect(normalizarHex('')).toBeNull()
  })
})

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

describe('coloresArmonia', () => {
  it('genera el complementario girando el matiz 180°', () => {
    expect(coloresArmonia('#ff0000', 'complementario')).toEqual(['#00ffff'])
    expect(coloresArmonia('#00ffff', 'complementario')).toEqual(['#ff0000'])
    expect(coloresArmonia('#ff8000', 'complementario')).toEqual(['#007fff'])
    expect(coloresArmonia('#f00', 'complementario')).toEqual(['#00ffff'])
  })

  it('genera los dos colores triádicos a 120° y 240°', () => {
    expect(coloresArmonia('#ff0000', 'triadico')).toEqual([
      '#00ff00',
      '#0000ff',
    ])
  })

  it('genera cuatro colores analógicos cada 30°', () => {
    expect(coloresArmonia('#ff0000', 'analogico')).toEqual([
      '#ff00ff',
      '#ff0080',
      '#ff8000',
      '#ffff00',
    ])
  })

  it('conserva saturación y valor del color base', () => {
    expect(coloresArmonia('#808080', 'triadico')).toEqual([
      '#808080',
      '#808080',
    ])
    expect(coloresArmonia('#800000', 'complementario')).toEqual(['#008080'])
  })

  it('permite configurar el paso de la analógica', () => {
    expect(coloresArmonia('#ff0000', 'analogico', 45)).toEqual([
      '#8000ff',
      '#ff00bf',
      '#ffbf00',
      '#80ff00',
    ])
    expect(coloresArmonia('#ff0000', 'analogico', 120)).toEqual([
      '#0000ff',
      '#ff00ff',
      '#ffff00',
      '#00ff00',
    ])
  })

  it('genera la split-complementaria alrededor del complementario', () => {
    expect(coloresArmonia('#ff0000', 'split')).toEqual(['#00ff80', '#0080ff'])
    expect(coloresArmonia('#ff0000', 'split', 20)).toEqual([
      '#00ffaa',
      '#00aaff',
    ])
  })

  it('genera la tétrada a 90°, 180° y 270°', () => {
    expect(coloresArmonia('#ff0000', 'tetrada')).toEqual([
      '#80ff00',
      '#00ffff',
      '#8000ff',
    ])
  })

  it('genera la monocromática con tintas y sombras del mismo matiz', () => {
    expect(coloresArmonia('#ff0000', 'monocromatica')).toEqual([
      '#e6acac',
      '#bf4d4d',
      '#990000',
      '#730000',
    ])
  })

  it('genera el complementario monocromático con dos tintas hacia adentro', () => {
    expect(coloresArmonia('#ff0000', 'complementario-monocromatico')).toEqual([
      '#00ffff',
      '#ff8080',
      '#80ffff',
    ])
    expect(coloresArmonia('#800000', 'complementario-monocromatico')).toEqual([
      '#008080',
      '#804040',
      '#408080',
    ])
  })

  it('resuelve la monocromática en extremos sin colapsar en negro', () => {
    expect(coloresArmonia('#ffffff', 'monocromatica')).toEqual([
      '#e6e6e6',
      '#bfbfbf',
      '#999999',
      '#737373',
    ])
    expect(coloresArmonia('#000000', 'monocromatica')).toEqual([
      '#e6e6e6',
      '#bfbfbf',
      '#999999',
      '#737373',
    ])
    expect(coloresArmonia('#800000', 'monocromatica')).toEqual([
      '#ffbfbf',
      '#d95757',
      '#b30000',
      '#8c0000',
    ])
  })

  it('devuelve un arreglo vacío si el color no es válido', () => {
    expect(coloresArmonia('azul', 'complementario')).toEqual([])
    expect(coloresArmonia('azul', 'monocromatica')).toEqual([])
  })
})

describe('rangoPaso', () => {
  it('da 10°–60° a la analógica y 5°–50° a la split', () => {
    expect(rangoPaso('analogico')).toEqual({ minimo: 10, maximo: 60 })
    expect(rangoPaso('split')).toEqual({ minimo: 5, maximo: 50 })
  })
})

describe('normalizarPaso', () => {
  it('redondea y recorta el paso al rango de su armonía', () => {
    expect(normalizarPaso(30, 'analogico')).toBe(30)
    expect(normalizarPaso(27.6, 'analogico')).toBe(28)
    expect(normalizarPaso(1, 'analogico')).toBe(10)
    expect(normalizarPaso(999, 'analogico')).toBe(60)
    expect(normalizarPaso(1, 'split')).toBe(5)
    expect(normalizarPaso(999, 'split')).toBe(50)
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
