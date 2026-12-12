import { describe, expect, it } from 'vitest'
import {
  colorConBrillo,
  coloresDePaleta,
  coloresDisponibles,
  coloresGenerados,
} from './coloresPaleta'

describe('colorConBrillo', () => {
  it('oscurece el color conservando matiz y saturación', () => {
    expect(colorConBrillo('#00ffff', 0.5)).toBe('#008080')
    expect(colorConBrillo('#ff0000', 0)).toBe('#000000')
  })

  it('deja el color intacto si no es hexadecimal', () => {
    expect(colorConBrillo('azul', 0.5)).toBe('azul')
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

  it('hereda el brillo del base cuando no hay valor propio', () => {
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

  it('aplica los brillos propios sin tocar el color base', () => {
    expect(
      coloresDePaleta({
        color: '#ff0000',
        armonia: 'triadico',
        brillos: [0.5],
      }),
    ).toEqual(['#ff0000', '#008000', '#0000ff'])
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

  it('incluye los brillos propios de la armonía', () => {
    expect(
      coloresDisponibles({
        color: '#ff0000',
        armonia: 'triadico',
        brillos: [0.5],
      }),
    ).toEqual(['#ff0000', '#008000', '#0000ff'])
  })
})
