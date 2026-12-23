import { describe, expect, it } from 'vitest'
import {
  colorConAjustes,
  coloresDePaleta,
  coloresDisponibles,
  coloresGenerados,
  indiceFijadoEnPaleta,
  totalColoresArmonia,
} from './coloresPaleta'

describe('colorConAjustes', () => {
  it('aplica el brillo conservando matiz y saturación', () => {
    expect(colorConAjustes('#00ffff', { v: 0.5 })).toBe('#008080')
    expect(colorConAjustes('#ff0000', { v: 0 })).toBe('#000000')
  })

  it('aplica la saturación conservando matiz y brillo', () => {
    expect(colorConAjustes('#00ffff', { s: 0 })).toBe('#ffffff')
    expect(colorConAjustes('#800000', { s: 0 })).toBe('#808080')
  })

  it('combina saturación y brillo', () => {
    expect(colorConAjustes('#00ffff', { s: 0.5, v: 0.5 })).toBe('#408080')
  })

  it('deja el color intacto si no es hexadecimal', () => {
    expect(colorConAjustes('azul', { s: 0 })).toBe('azul')
  })
})

describe('coloresGenerados', () => {
  it('aplica el brillo propio de cada color generado', () => {
    expect(
      coloresGenerados({
        color: '#ff0000',
        armonia: 'triadico',
        brillos: [0.5, null],
      }),
    ).toEqual(['#008000', '#0000ff'])
  })

  it('aplica la saturación propia de cada color generado', () => {
    expect(
      coloresGenerados({
        color: '#ff0000',
        armonia: 'triadico',
        saturaciones: [0, null],
      }),
    ).toEqual(['#ffffff', '#0000ff'])
  })

  it('combina saturación y brillo propios', () => {
    expect(
      coloresGenerados({
        color: '#ff0000',
        armonia: 'triadico',
        saturaciones: [0],
        brillos: [0.5],
      }),
    ).toEqual(['#808080', '#0000ff'])
  })

  it('hereda saturación y brillo del base cuando no hay valores propios', () => {
    expect(
      coloresGenerados({ color: '#800000', armonia: 'analogico' }),
    ).toEqual(['#800080', '#800040', '#804000', '#808000'])
  })
})

describe('coloresDePaleta', () => {
  it('devuelve el color base primero y después su armonía', () => {
    expect(
      coloresDePaleta({ color: '#ff0000', armonia: 'complementario' }),
    ).toEqual(['#ff0000', '#00ffff'])

    expect(coloresDePaleta({ color: '#ff0000', armonia: 'triadico' })).toEqual([
      '#ff0000',
      '#00ff00',
      '#0000ff',
    ])
  })

  it('aplica los ajustes propios sin tocar el color base', () => {
    expect(
      coloresDePaleta({
        color: '#ff0000',
        armonia: 'triadico',
        brillos: [0.5],
      }),
    ).toEqual(['#ff0000', '#008000', '#0000ff'])

    expect(
      coloresDePaleta({
        color: '#ff0000',
        armonia: 'triadico',
        saturaciones: [0.5],
      }),
    ).toEqual(['#ff0000', '#80ff80', '#0000ff'])
  })

  it('conserva el hex exacto de los generados fijados', () => {
    expect(
      coloresDePaleta({
        color: '#ff0000',
        armonia: 'triadico',
        fijados: ['#ff0000', '#123456', null],
      }),
    ).toEqual(['#ff0000', '#123456', '#0000ff'])
  })

  it('conserva como extras los fijados que no caben en la armonía', () => {
    expect(
      coloresDePaleta({
        color: '#ff0000',
        armonia: 'complementario',
        fijados: [null, null, '#00ff00', null, '#0000ff'],
      }),
    ).toEqual(['#ff0000', '#00ffff', '#00ff00', '#0000ff'])
  })
})

describe('totalColoresArmonia', () => {
  it('cuenta el base y los generados de la armonía', () => {
    expect(
      totalColoresArmonia({ color: '#ff0000', armonia: 'complementario' }),
    ).toBe(2)
    expect(
      totalColoresArmonia({ color: '#ff0000', armonia: 'analogico' }),
    ).toBe(5)
  })
})

describe('indiceFijadoEnPaleta', () => {
  it('encuentra el índice real de un fijado de armonía o de un extra', () => {
    const paleta = {
      color: '#ff0000',
      armonia: 'complementario',
      fijados: ['#ff0000', null, null, '#123456'],
    }

    expect(indiceFijadoEnPaleta(paleta, 0)).toBe(0)
    expect(indiceFijadoEnPaleta(paleta, 1)).toBeNull()
    expect(indiceFijadoEnPaleta(paleta, 2)).toBe(3)
    expect(indiceFijadoEnPaleta(paleta, 3)).toBeNull()
    expect(
      indiceFijadoEnPaleta({ color: '#ff0000', armonia: 'complementario' }, 1),
    ).toBeNull()
  })
})

describe('coloresDisponibles', () => {
  it('devuelve solo los colores de la paleta seleccionada', () => {
    expect(
      coloresDisponibles({ color: '#ff0000', armonia: 'triadico' }),
    ).toEqual(['#ff0000', '#00ff00', '#0000ff'])
  })

  it('quita repetidos sin distinguir mayúsculas', () => {
    // con saturación 0 el base y su complementario son el mismo gris
    expect(
      coloresDisponibles({ color: '#808080', armonia: 'complementario' }),
    ).toEqual(['#808080'])
  })

  it('incluye los ajustes propios de la armonía', () => {
    expect(
      coloresDisponibles({
        color: '#ff0000',
        armonia: 'triadico',
        brillos: [0.5],
        saturaciones: [0.5],
      }),
    ).toEqual(['#ff0000', '#408040', '#0000ff'])
  })
})
