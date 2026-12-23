import { describe, expect, it } from 'vitest'
import {
  CONTRASTES_MINIMOS,
  armoniasCompatibles,
  generarPaletaAleatoria,
  regenerarPaleta,
} from './paletasAleatorias'
import { coloresDePaleta } from './coloresPaleta'
import { ratioContraste } from './contraste'

/** azar determinista: devuelve los valores dados en ciclo */
function azarCiclico(valores) {
  let indice = 0
  return () => {
    const valor = valores[indice % valores.length]
    indice += 1
    return valor
  }
}

function contrasteConBase(colores) {
  return Math.min(
    ...colores
      .slice(1)
      .map((color) => Number(ratioContraste(color, colores[0]))),
  )
}

describe('CONTRASTES_MINIMOS', () => {
  it('ofrece las opciones de ratio de la interfaz', () => {
    expect(CONTRASTES_MINIMOS).toEqual([1, 3, 4.5, 7])
  })
})

describe('armoniasCompatibles', () => {
  const ARMONIAS = [
    'complementario',
    'split',
    'triadico',
    'analogico',
    'tetrada',
    'monocromatica',
    'complementario-monocromatico',
  ]

  it('ofrece todas las armonías sin fijados o con solo el base', () => {
    expect(armoniasCompatibles(undefined)).toEqual(ARMONIAS)
    expect(armoniasCompatibles([])).toEqual(ARMONIAS)
    expect(armoniasCompatibles(['#ff0000'])).toEqual(ARMONIAS)
  })

  it('descarta las armonías más cortas que la última posición fijada', () => {
    expect(armoniasCompatibles(['#ff0000', '#00ff00', '#0000ff'])).toEqual([
      'split',
      'triadico',
      'analogico',
      'tetrada',
      'monocromatica',
      'complementario-monocromatico',
    ])
    expect(
      armoniasCompatibles(['#ff0000', null, '#00ff00', '#0000ff']),
    ).toEqual([
      'analogico',
      'tetrada',
      'monocromatica',
      'complementario-monocromatico',
    ])
    expect(armoniasCompatibles([null, null, null, null, '#00ff00'])).toEqual([
      'analogico',
      'monocromatica',
    ])
  })

  it('limita los fijados sobrantes al máximo de colores de una paleta', () => {
    expect(
      armoniasCompatibles([
        '#111111',
        '#222222',
        '#333333',
        '#444444',
        '#555555',
        '#666666',
        '#777777',
      ]),
    ).toEqual(['analogico', 'monocromatica'])
  })
})

describe('generarPaletaAleatoria', () => {
  it('elige una armonía al azar cuando el filtro es todas', () => {
    const paleta = generarPaletaAleatoria(
      { armonia: 'todas', contrasteMinimo: 1 },
      azarCiclico([0.9, 0.2, 0.4, 0.6, 0.1, 0.7, 0.3, 0.8]),
    )

    expect([
      'complementario',
      'triadico',
      'analogico',
      'split',
      'tetrada',
      'monocromatica',
      'complementario-monocromatico',
    ]).toContain(paleta.armonia)
    expect(coloresDePaleta(paleta)).toHaveLength(
      paleta.armonia === 'complementario'
        ? 2
        : paleta.armonia === 'triadico'
          ? 3
          : paleta.armonia === 'complementario-monocromatico'
            ? 4
            : 5,
    )
  })

  it('respeta la armonía filtrada y el contraste mínimo', () => {
    const paleta = generarPaletaAleatoria(
      { armonia: 'triadico', contrasteMinimo: 4.5 },
      azarCiclico([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]),
    )

    expect(paleta.armonia).toBe('triadico')
    expect(paleta.fijados).toBeUndefined()
    expect(contrasteConBase(coloresDePaleta(paleta))).toBeGreaterThanOrEqual(
      4.5,
    )
  })

  it('genera con base clara y colores oscuros para cualquier contraste', () => {
    const paleta = generarPaletaAleatoria(
      { armonia: 'complementario', contrasteMinimo: 3 },
      azarCiclico([0.2, 0.1, 0.3, 0.4, 0.5, 0.6, 0.7]),
    )

    expect(contrasteConBase(coloresDePaleta(paleta))).toBeGreaterThanOrEqual(3)
  })

  it('genera con base oscura y colores claros cuando toca', () => {
    // h, luego 0.9 para caer del lado oscuro del base
    const paleta = generarPaletaAleatoria(
      { armonia: 'complementario', contrasteMinimo: 3 },
      azarCiclico([0.1, 0.9, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]),
    )

    expect(contrasteConBase(coloresDePaleta(paleta))).toBeGreaterThanOrEqual(3)
  })

  it('no fuerza el contraste cuando el filtro es 1:1', () => {
    const paleta = generarPaletaAleatoria(
      { armonia: 'complementario', contrasteMinimo: 1 },
      // h=180, s=0, v=0.5
      azarCiclico([0.5, 0, 0.5, 0.2, 0.3, 0.4, 0.5]),
    )

    expect(paleta.color).toBe('#808080')
  })

  it('cae a blanco y negro si ningún intento alcanza el contraste', () => {
    // 21:1 solo es posible con blanco puro y negro puro
    const paleta = generarPaletaAleatoria(
      { armonia: 'triadico', contrasteMinimo: 21 },
      azarCiclico([0.4, 0.3, 0.2, 0.1, 0.5, 0.6, 0.7, 0.8]),
    )

    expect(paleta).toEqual({
      color: '#ffffff',
      armonia: 'triadico',
      brillos: [0, 0],
      saturaciones: [0, 0],
    })
  })

  it('acota el contraste mínimo al rango válido', () => {
    const alto = generarPaletaAleatoria(
      { armonia: 'complementario', contrasteMinimo: 100 },
      azarCiclico([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]),
    )
    const bajo = generarPaletaAleatoria(
      { armonia: 'complementario', contrasteMinimo: 0 },
      azarCiclico([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
    )

    expect(alto.color).toBe('#ffffff')
    expect(contrasteConBase(coloresDePaleta(bajo))).toBeGreaterThanOrEqual(1)
  })
})

describe('regenerarPaleta', () => {
  it('conserva el paso configurado al regenerar y en el respaldo', () => {
    const nueva = regenerarPaleta(
      {
        color: '#ff0000',
        armonia: 'analogico',
        paso: 45,
        fijados: ['#ff0000'],
      },
      { armonia: 'analogico', contrasteMinimo: 21 },
      azarCiclico([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]),
    )

    expect(nueva.paso).toBe(45)
    expect(nueva.armonia).toBe('analogico')
  })

  const ACTUAL = {
    color: '#ff0000',
    armonia: 'triadico',
    fijados: ['#ff0000', null, '#123456'],
  }

  it('conserva el base y los generados fijados con su hex exacto', () => {
    const nueva = regenerarPaleta(
      ACTUAL,
      { armonia: 'analogico', contrasteMinimo: 1 },
      azarCiclico([0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]),
    )

    const colores = coloresDePaleta(nueva)
    // el base fijado se conserva aunque cambie la armonía
    expect(nueva.color).toBe('#ff0000')
    expect(nueva.armonia).toBe('analogico')
    // el índice 2 (antes Triádico 2) conserva el hex fijado
    expect(colores[2]).toBe('#123456')
    // los demás se regeneran con valores propios
    expect(nueva.brillos).toBeDefined()
    expect(nueva.saturaciones).toBeDefined()
  })

  it('solo cambia los colores libres cuando hay generados fijados', () => {
    const nueva = regenerarPaleta(
      {
        color: '#ff0000',
        armonia: 'triadico',
        fijados: [null, null, '#123456'],
      },
      { armonia: 'triadico', contrasteMinimo: 1 },
      azarCiclico([0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1]),
    )

    expect(nueva.color).not.toBe('#ff0000')
    expect(coloresDePaleta(nueva)[2]).toBe('#123456')
    expect(nueva.fijados?.[0] ?? null).toBeNull()
    expect(nueva.fijados?.[2]).toBe('#123456')
  })

  it('evita una armonía más corta que no da lugar a todos los fijados', () => {
    const fijados = ['#ff0000', '#00ff00', '#0000ff']
    const nueva = regenerarPaleta(
      {
        color: '#ff0000',
        armonia: 'analogico',
        fijados,
      },
      { armonia: 'complementario', contrasteMinimo: 1 },
      azarCiclico([0, 0.5, 0.5, 0.5, 0.5, 0.5]),
    )

    expect(nueva.armonia).toBe('split')
    expect(nueva.fijados).toEqual(fijados)
    expect(coloresDePaleta(nueva)).toEqual(fijados)
  })

  it('mantiene una armonía filtrada que sí da lugar a los fijados', () => {
    const nueva = regenerarPaleta(
      {
        color: '#ff0000',
        armonia: 'analogico',
        fijados: ['#ff0000', null, '#00ff00'],
      },
      { armonia: 'triadico', contrasteMinimo: 1 },
      azarCiclico([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
    )

    expect(nueva.armonia).toBe('triadico')
    expect(nueva.fijados).toEqual(['#ff0000', null, '#00ff00'])
    expect(coloresDePaleta(nueva)).toHaveLength(3)
    expect(coloresDePaleta(nueva)[2]).toBe('#00ff00')
  })

  it('al sortear todas solo elige armonías que conservan los fijados', () => {
    const fijados = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff']
    const nueva = regenerarPaleta(
      { color: '#ff0000', armonia: 'analogico', fijados },
      { armonia: 'todas', contrasteMinimo: 1 },
      azarCiclico([0.99, 0.5, 0.5, 0.5, 0.5, 0.5]),
    )

    expect(['analogico', 'monocromatica']).toContain(nueva.armonia)
    expect(nueva.fijados).toEqual(fijados)
    expect(coloresDePaleta(nueva)).toEqual(fijados)
  })

  it('descarta fijados vacíos y acepta paletas sin fijados', () => {
    const vacios = regenerarPaleta(
      {
        color: '#ff0000',
        armonia: 'complementario',
        fijados: [null, null],
      },
      { armonia: 'complementario', contrasteMinimo: 1 },
      azarCiclico([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
    )
    const sinFijados = regenerarPaleta(
      { color: '#00ff00', armonia: 'complementario' },
      { armonia: 'complementario', contrasteMinimo: 1 },
      azarCiclico([0.5, 0.5, 0.5, 0.5, 0.5, 0.5]),
    )

    expect(vacios.fijados).toBeUndefined()
    expect(sinFijados.fijados).toBeUndefined()
  })

  it('excluye los fijados del filtro de contraste', () => {
    const nueva = regenerarPaleta(
      {
        color: '#333333',
        armonia: 'triadico',
        fijados: ['#333333', null, '#333333'],
      },
      { armonia: 'triadico', contrasteMinimo: 7 },
      azarCiclico([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]),
    )

    const colores = coloresDePaleta(nueva)
    expect(colores[2]).toBe('#333333')
    // el base fijado oscuro empuja los libres a blanco puro si hace falta
    expect(
      Number(ratioContraste(colores[1], colores[0])),
    ).toBeGreaterThanOrEqual(7)
  })

  it('con base fijado imposible usa el extremo de mayor contraste', () => {
    // un gris oscuro no permite 21:1, así que el extremo blanco es el mejor
    const nueva = regenerarPaleta(
      {
        color: '#222222',
        armonia: 'complementario',
        fijados: ['#222222', null],
      },
      { armonia: 'complementario', contrasteMinimo: 21 },
      azarCiclico([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]),
    )

    expect(coloresDePaleta(nueva)[1]).toBe('#ffffff')
  })

  it('con base fijado claro el extremo que más contrasta es negro', () => {
    const nueva = regenerarPaleta(
      {
        color: '#fefefe',
        armonia: 'complementario',
        fijados: ['#fefefe', null],
      },
      { armonia: 'complementario', contrasteMinimo: 21 },
      azarCiclico([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]),
    )

    expect(coloresDePaleta(nueva)[1]).toBe('#000000')
  })
})
