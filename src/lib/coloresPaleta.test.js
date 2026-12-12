import { describe, expect, it } from 'vitest'
import {
  MAX_COLORES_PROPIO,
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
  it('pone la paleta activa primero y después las guardadas desde la más reciente', () => {
    const guardadas = [
      { nombre: 'Vieja', color: '#0000ff', armonia: 'complementario' },
      { nombre: 'Nueva', color: '#00ff00', armonia: 'complementario' },
    ]

    expect(
      coloresDisponibles(
        { color: '#ff0000', armonia: 'complementario' },
        guardadas,
      ),
    ).toEqual([
      '#ff0000',
      '#00ffff',
      '#00ff00',
      '#ff00ff',
      '#0000ff',
      '#ffff00',
    ])
  })

  it('quita repetidos sin distinguir mayúsculas', () => {
    const guardadas = [
      { nombre: 'Misma', color: '#FF0000', armonia: 'complementario' },
      { nombre: 'Otra', color: '#ff0000', armonia: 'complementario' },
    ]

    expect(
      coloresDisponibles(
        { color: '#ff0000', armonia: 'complementario' },
        guardadas,
      ),
    ).toEqual(['#ff0000', '#00ffff'])
  })

  it('corta en el máximo para no poblar la interfaz sin límite', () => {
    const guardadas = [
      { nombre: 'Uno', color: '#ff0000', armonia: 'analogico' },
      { nombre: 'Dos', color: '#00ff00', armonia: 'analogico' },
      { nombre: 'Tres', color: '#0000ff', armonia: 'analogico' },
      { nombre: 'Cuatro', color: '#123456', armonia: 'analogico' },
    ]

    const colores = coloresDisponibles(
      { color: '#ffff00', armonia: 'analogico' },
      guardadas,
    )

    expect(colores).toHaveLength(MAX_COLORES_PROPIO)
    expect(new Set(colores.map((color) => color.toLowerCase())).size).toBe(
      MAX_COLORES_PROPIO,
    )
  })
})
