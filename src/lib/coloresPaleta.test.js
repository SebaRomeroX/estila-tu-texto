import { describe, expect, it } from 'vitest'
import {
  MAX_COLORES_PROPIO,
  coloresDePaleta,
  coloresDisponibles,
} from './coloresPaleta'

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
