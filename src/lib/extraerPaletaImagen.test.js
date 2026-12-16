import { describe, expect, it } from 'vitest'
import {
  DISTANCIA_CERCANIA_IMAGEN,
  LADO_MAXIMO_IMAGEN,
  dimensionesMuestra,
  extraerColoresImagen,
} from './extraerPaletaImagen'

/** Búfer RGBA a partir de una lista de [r, g, b, a]. */
function pixeles(colores) {
  const datos = new Uint8ClampedArray(colores.length * 4)
  colores.forEach(([r, g, b, a], i) => {
    datos.set([r, g, b, a], i * 4)
  })
  return datos
}

describe('dimensionesMuestra', () => {
  it('reduce el lado mayor conservando la proporción', () => {
    expect(dimensionesMuestra(400, 200, 100)).toEqual({ ancho: 100, alto: 50 })
    expect(dimensionesMuestra(200, 400, 100)).toEqual({ ancho: 50, alto: 100 })
  })

  it('no agranda imágenes que ya caben en el lado máximo', () => {
    expect(dimensionesMuestra(40, 20)).toEqual({ ancho: 40, alto: 20 })
    expect(dimensionesMuestra(40, 20, 100)).toEqual({ ancho: 40, alto: 20 })
  })

  it('redondea y garantiza al menos un píxel por lado', () => {
    expect(dimensionesMuestra(1000, 1, 100)).toEqual({ ancho: 100, alto: 1 })
    expect(dimensionesMuestra(0, 0, 100)).toEqual({ ancho: 1, alto: 1 })
    expect(dimensionesMuestra(1, 0, 0)).toEqual({ ancho: 1, alto: 1 })
  })
})

describe('extraerColoresImagen', () => {
  it('devuelve vacío sin píxeles o con cantidad inválida', () => {
    expect(extraerColoresImagen([])).toEqual([])
    expect(extraerColoresImagen(pixeles([[255, 0, 0, 255]]), 0)).toEqual([])
    expect(extraerColoresImagen(pixeles([[255, 0, 0, 255]]), NaN)).toEqual([])
  })

  it('ordena por frecuencia y promedia los colores del mismo cubo', () => {
    const datos = pixeles([
      [255, 0, 0, 255],
      [241, 0, 0, 255],
      [255, 0, 0, 255],
      [255, 0, 0, 255],
      [0, 0, 255, 255],
      [0, 0, 255, 255],
    ])

    expect(extraerColoresImagen(datos)).toEqual(['#fc0000', '#0000ff'])
  })

  it('ignora píxeles transparentes y acepta alfa semitransparente', () => {
    const datos = pixeles([
      [0, 255, 0, 0],
      [0, 255, 0, 127],
      [0, 0, 255, 128],
    ])

    expect(extraerColoresImagen(datos)).toEqual(['#0000ff'])
    expect(extraerColoresImagen(pixeles([[0, 255, 0, 10]]))).toEqual([])
  })

  it('descarta colores cercanos al ya elegido', () => {
    const cercano = DISTANCIA_CERCANIA_IMAGEN - 10
    const datos = pixeles([
      [100, 100, 100, 255],
      [100, 100, 100, 255],
      [100, 100, 100, 255],
      [100, 100, 100, 255],
      // menos frecuente y a `cercano` de distancia del primero
      [100 + cercano, 100, 100, 255],
      [100 + cercano, 100, 100, 255],
      [100 + cercano, 100, 100, 255],
    ])

    expect(extraerColoresImagen(datos)).toEqual(['#646464'])
  })

  it('limita la cantidad de colores y respeta el máximo de la paleta', () => {
    const colores = [
      [255, 0, 0],
      [0, 255, 0],
      [0, 0, 255],
      [255, 255, 0],
      [0, 255, 255],
      [255, 0, 255],
    ]
    // cada color se repite una vez menos que el anterior
    const datos = pixeles(
      colores.flatMap(([r, g, b], indice) =>
        Array.from({ length: colores.length - indice }, () => [r, g, b, 255]),
      ),
    )

    expect(extraerColoresImagen(datos)).toEqual([
      '#ff0000',
      '#00ff00',
      '#0000ff',
      '#ffff00',
      '#00ffff',
    ])
    expect(extraerColoresImagen(datos, 2)).toEqual(['#ff0000', '#00ff00'])
    expect(extraerColoresImagen(datos, 99)).toHaveLength(5)
  })

  it('expone el lado máximo por defecto', () => {
    expect(LADO_MAXIMO_IMAGEN).toBe(96)
  })
})
