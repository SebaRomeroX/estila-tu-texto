import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CLAVE_PALETA_ACTUAL, CLAVE_PALETAS } from './persistencia'
import {
  ARMONIAS,
  MAX_PALETAS,
  agregarPaleta,
  cargarPaletaActual,
  cargarPaletas,
  guardarPaletaActual,
  guardarPaletas,
  quitarPaleta,
} from './paletasGuardadas'

const PALETA = {
  nombre: 'Fuego',
  color: '#ff0000',
  armonia: 'triadico',
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('ARMONIAS', () => {
  it('ubica split-complementaria debajo de complementaria', () => {
    expect(ARMONIAS.indexOf('split')).toBe(
      ARMONIAS.indexOf('complementario') + 1,
    )
  })
})

describe('cargarPaletas', () => {
  it('devuelve una lista vacía si no hay nada guardado', () => {
    expect(cargarPaletas()).toEqual([])
  })

  it('devuelve una lista vacía si el JSON no es un arreglo', () => {
    localStorage.setItem(CLAVE_PALETAS, '{"nombre":"Fuego"}')

    expect(cargarPaletas()).toEqual([])
  })

  it('lee las paletas válidas y normaliza el color', () => {
    localStorage.setItem(
      CLAVE_PALETAS,
      JSON.stringify([
        { nombre: ' Fuego ', color: '#FF0000', armonia: 'triadico' },
        { nombre: 'Cielo', color: '#0af', armonia: 'analogico' },
      ]),
    )

    expect(cargarPaletas()).toEqual([
      { nombre: 'Fuego', color: '#ff0000', armonia: 'triadico' },
      { nombre: 'Cielo', color: '#00aaff', armonia: 'analogico' },
    ])
  })

  it('lee y sanea los ajustes propios de los colores generados', () => {
    localStorage.setItem(
      CLAVE_PALETAS,
      JSON.stringify([
        {
          nombre: 'Fuego',
          color: '#ff0000',
          armonia: 'triadico',
          brillos: [1.4, -0.5, 'x', Number.POSITIVE_INFINITY, 0.3],
          saturaciones: [0.2, 1, null],
        },
        {
          nombre: 'Cielo',
          color: '#00aaff',
          armonia: 'complementario',
          brillos: [null, null],
          saturaciones: [null, null],
        },
        {
          nombre: 'Sin listas',
          color: '#00ff00',
          armonia: 'complementario',
          brillos: 'no es lista',
          saturaciones: 'tampoco',
        },
      ]),
    )

    expect(cargarPaletas()).toEqual([
      {
        nombre: 'Fuego',
        color: '#ff0000',
        armonia: 'triadico',
        brillos: [1, 0, null, null],
        saturaciones: [0.2, 1, null],
      },
      { nombre: 'Cielo', color: '#00aaff', armonia: 'complementario' },
      { nombre: 'Sin listas', color: '#00ff00', armonia: 'complementario' },
    ])
  })

  it('lee y sanea las asignaciones de roles semánticos', () => {
    localStorage.setItem(
      CLAVE_PALETAS,
      JSON.stringify([
        {
          nombre: 'Roles',
          color: '#ff0000',
          armonia: 'triadico',
          roles: { fondo: 2, texto: 1, borde: 9, acento: -1, superficie: 1.5 },
        },
        {
          nombre: 'Roles inválidos',
          color: '#ff0000',
          armonia: 'triadico',
          roles: ['fondo'],
        },
        {
          nombre: 'Roles vacíos',
          color: '#ff0000',
          armonia: 'triadico',
          roles: { fondo: '0' },
        },
      ]),
    )

    expect(cargarPaletas()).toEqual([
      {
        nombre: 'Roles',
        color: '#ff0000',
        armonia: 'triadico',
        roles: { fondo: 2, texto: 1 },
      },
      { nombre: 'Roles inválidos', color: '#ff0000', armonia: 'triadico' },
      { nombre: 'Roles vacíos', color: '#ff0000', armonia: 'triadico' },
    ])
  })

  it('lee y sanea los colores fijados', () => {
    localStorage.setItem(
      CLAVE_PALETAS,
      JSON.stringify([
        {
          nombre: 'Pin',
          color: '#ff0000',
          armonia: 'triadico',
          fijados: ['#FF0000', null, '#0af', 42, 'x', '#ffffff'],
        },
        {
          nombre: 'Sin pin',
          color: '#ff0000',
          armonia: 'triadico',
          fijados: [null, 3, 'no'],
        },
        {
          nombre: 'Pin raro',
          color: '#ff0000',
          armonia: 'triadico',
          fijados: 'no es lista',
        },
      ]),
    )

    expect(cargarPaletas()).toEqual([
      {
        nombre: 'Pin',
        color: '#ff0000',
        armonia: 'triadico',
        fijados: ['#ff0000', null, '#00aaff', null, null],
      },
      { nombre: 'Sin pin', color: '#ff0000', armonia: 'triadico' },
      { nombre: 'Pin raro', color: '#ff0000', armonia: 'triadico' },
    ])
  })

  it('lee y sanea el paso de las armonías configurables', () => {
    localStorage.setItem(
      CLAVE_PALETAS,
      JSON.stringify([
        {
          nombre: 'Paso',
          color: '#ff0000',
          armonia: 'split',
          paso: 37.6,
        },
        {
          nombre: 'Paso bajo',
          color: '#ff0000',
          armonia: 'analogico',
          paso: 2,
        },
        {
          nombre: 'Paso alto',
          color: '#ff0000',
          armonia: 'analogico',
          paso: 90,
        },
        {
          nombre: 'Split bajo',
          color: '#ff0000',
          armonia: 'split',
          paso: 1,
        },
        {
          nombre: 'Split alto',
          color: '#ff0000',
          armonia: 'split',
          paso: 90,
        },
        {
          nombre: 'Paso raro',
          color: '#ff0000',
          armonia: 'analogico',
          paso: '30',
        },
        {
          nombre: 'Paso infinito',
          color: '#ff0000',
          armonia: 'analogico',
          paso: Number.POSITIVE_INFINITY,
        },
      ]),
    )

    expect(cargarPaletas()).toEqual([
      {
        nombre: 'Paso',
        color: '#ff0000',
        armonia: 'split',
        paso: 38,
      },
      {
        nombre: 'Paso bajo',
        color: '#ff0000',
        armonia: 'analogico',
        paso: 10,
      },
      {
        nombre: 'Paso alto',
        color: '#ff0000',
        armonia: 'analogico',
        paso: 60,
      },
      {
        nombre: 'Split bajo',
        color: '#ff0000',
        armonia: 'split',
        paso: 5,
      },
      {
        nombre: 'Split alto',
        color: '#ff0000',
        armonia: 'split',
        paso: 50,
      },
      { nombre: 'Paso raro', color: '#ff0000', armonia: 'analogico' },
      {
        nombre: 'Paso infinito',
        color: '#ff0000',
        armonia: 'analogico',
      },
    ])
  })

  it('descarta entradas con forma inválida', () => {
    localStorage.setItem(
      CLAVE_PALETAS,
      JSON.stringify([
        null,
        'texto',
        { nombre: '   ', color: '#fff', armonia: 'triadico' },
        { nombre: 42, color: '#fff', armonia: 'triadico' },
        { nombre: 'Sin color', color: 'azul', armonia: 'triadico' },
        { nombre: 'Color raro', color: 123, armonia: 'triadico' },
        { nombre: 'Sin armonía', color: '#fff', armonia: 'otra' },
      ]),
    )

    expect(cargarPaletas()).toEqual([])
  })

  it('limita la lista al máximo defensivo', () => {
    const muchas = Array.from({ length: MAX_PALETAS + 3 }, (_, indice) => ({
      nombre: `Paleta ${indice}`,
      color: '#ff0000',
      armonia: 'complementario',
    }))
    localStorage.setItem(CLAVE_PALETAS, JSON.stringify(muchas))

    const cargadas = cargarPaletas()

    expect(cargadas).toHaveLength(MAX_PALETAS)
    expect(cargadas[0].nombre).toBe('Paleta 3')
  })
})

describe('guardarPaletas', () => {
  it('persiste la lista como JSON', () => {
    guardarPaletas([PALETA])

    expect(JSON.parse(localStorage.getItem(CLAVE_PALETAS))).toEqual([PALETA])
  })

  it('no lanza si el storage está bloqueado', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cuota llena')
    })

    expect(() => guardarPaletas([PALETA])).not.toThrow()
  })
})

describe('agregarPaleta', () => {
  it('agrega una paleta nueva con nombre limpio y color normalizado', () => {
    expect(agregarPaleta([], '  Fuego  ', '#F00', 'triadico')).toEqual([
      { nombre: 'Fuego', color: '#ff0000', armonia: 'triadico' },
    ])
  })

  it('reemplaza la paleta con el mismo nombre sin distinguir mayúsculas', () => {
    const previas = [PALETA]
    const nuevas = agregarPaleta(previas, 'fuego', '#00ff00', 'analogico')

    expect(nuevas).toEqual([
      { nombre: 'fuego', color: '#00ff00', armonia: 'analogico' },
    ])
    expect(previas).toEqual([PALETA])
  })

  it('guarda los ajustes propios saneados y descarta listas sin valores', () => {
    expect(
      agregarPaleta(
        [],
        'Fuego',
        '#ff0000',
        'triadico',
        [0.5, null, 2, -1],
        [1.2, -0.3],
      ),
    ).toEqual([
      {
        nombre: 'Fuego',
        color: '#ff0000',
        armonia: 'triadico',
        brillos: [0.5, null, 1, 0],
        saturaciones: [1, 0],
      },
    ])

    expect(
      agregarPaleta(
        [],
        'Cielo',
        '#00aaff',
        'complementario',
        [null, null],
        [null],
      ),
    ).toEqual([
      { nombre: 'Cielo', color: '#00aaff', armonia: 'complementario' },
    ])

    expect(
      agregarPaleta([], 'Cielo', '#00aaff', 'complementario', ['x'], 'tampoco'),
    ).toEqual([
      { nombre: 'Cielo', color: '#00aaff', armonia: 'complementario' },
    ])
  })

  it('guarda los roles semánticos saneados', () => {
    expect(
      agregarPaleta([], 'Roles', '#ff0000', 'triadico', undefined, undefined, {
        fondo: 2,
        borde: 9,
      }),
    ).toEqual([
      {
        nombre: 'Roles',
        color: '#ff0000',
        armonia: 'triadico',
        roles: { fondo: 2 },
      },
    ])

    expect(
      agregarPaleta(
        [],
        'Sin roles',
        '#ff0000',
        'triadico',
        undefined,
        undefined,
        {
          fondo: 1.2,
        },
      ),
    ).toEqual([{ nombre: 'Sin roles', color: '#ff0000', armonia: 'triadico' }])
  })

  it('guarda los colores fijados saneados', () => {
    expect(
      agregarPaleta(
        [],
        'Pin',
        '#ff0000',
        'triadico',
        undefined,
        undefined,
        undefined,
        ['#FF0000', null, '#00ff00', 'no'],
      ),
    ).toEqual([
      {
        nombre: 'Pin',
        color: '#ff0000',
        armonia: 'triadico',
        fijados: ['#ff0000', null, '#00ff00', null],
      },
    ])

    expect(
      agregarPaleta(
        [],
        'Sin pin',
        '#ff0000',
        'triadico',
        undefined,
        undefined,
        undefined,
        [null, 1],
      ),
    ).toEqual([{ nombre: 'Sin pin', color: '#ff0000', armonia: 'triadico' }])

    expect(
      agregarPaleta(
        [],
        'Pin raro',
        '#ff0000',
        'triadico',
        undefined,
        undefined,
        undefined,
        'no',
      ),
    ).toEqual([{ nombre: 'Pin raro', color: '#ff0000', armonia: 'triadico' }])
  })

  it('guarda el paso saneado de las armonías configurables', () => {
    expect(
      agregarPaleta(
        [],
        'Paso',
        '#ff0000',
        'analogico',
        undefined,
        undefined,
        undefined,
        undefined,
        47.2,
      ),
    ).toEqual([
      {
        nombre: 'Paso',
        color: '#ff0000',
        armonia: 'analogico',
        paso: 47,
      },
    ])

    expect(
      agregarPaleta(
        [],
        'Paso raro',
        '#ff0000',
        'analogico',
        undefined,
        undefined,
        undefined,
        undefined,
        '30',
      ),
    ).toEqual([{ nombre: 'Paso raro', color: '#ff0000', armonia: 'analogico' }])
  })

  it('no modifica nada con nombre vacío o color inválido', () => {
    const previas = [PALETA]

    expect(agregarPaleta(previas, '   ', '#ff0000', 'triadico')).toBe(previas)
    expect(agregarPaleta(previas, 'Otra', 'azul', 'triadico')).toBe(previas)
  })

  it('mantiene el tope de paletas', () => {
    const previas = Array.from({ length: MAX_PALETAS }, (_, indice) => ({
      ...PALETA,
      nombre: `Paleta ${indice}`,
    }))

    const nuevas = agregarPaleta(previas, 'Última', '#00ff00', 'analogico')

    expect(nuevas).toHaveLength(MAX_PALETAS)
    expect(nuevas[nuevas.length - 1].nombre).toBe('Última')
  })
})

describe('quitarPaleta', () => {
  it('elimina solo la paleta con ese nombre exacto', () => {
    const paletas = [PALETA, { ...PALETA, nombre: 'fuego' }]

    expect(quitarPaleta(paletas, 'Fuego')).toEqual([
      { ...PALETA, nombre: 'fuego' },
    ])
  })
})

describe('cargarPaletaActual', () => {
  it('usa los defaults si no hay nada guardado', () => {
    expect(cargarPaletaActual()).toEqual({
      color: '#ff0000',
      armonia: 'complementario',
    })
  })

  it('usa los defaults si el JSON no es un objeto', () => {
    localStorage.setItem(CLAVE_PALETA_ACTUAL, '"texto"')
    expect(cargarPaletaActual().color).toBe('#ff0000')

    localStorage.setItem(CLAVE_PALETA_ACTUAL, 'null')
    expect(cargarPaletaActual().armonia).toBe('complementario')
  })

  it('lee color y armonía válidos', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({ color: '#0af', armonia: 'analogico' }),
    )

    expect(cargarPaletaActual()).toEqual({
      color: '#00aaff',
      armonia: 'analogico',
    })
  })

  it('lee los ajustes propios del borrador y descarta los inválidos', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#0af',
        armonia: 'analogico',
        brillos: [0.25, null, 3],
        saturaciones: [2, 'x', 0.4],
      }),
    )
    expect(cargarPaletaActual()).toEqual({
      color: '#00aaff',
      armonia: 'analogico',
      brillos: [0.25, null, 1],
      saturaciones: [1, null, 0.4],
    })

    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#0af',
        armonia: 'analogico',
        brillos: [null, null],
        saturaciones: [null, null],
      }),
    )
    expect(cargarPaletaActual()).toEqual({
      color: '#00aaff',
      armonia: 'analogico',
    })
  })

  it('lee y sanea los colores fijados del borrador', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#0af',
        armonia: 'analogico',
        fijados: ['#00AAFF', '#123456', 5, 'mal'],
      }),
    )

    expect(cargarPaletaActual()).toEqual({
      color: '#00aaff',
      armonia: 'analogico',
      fijados: ['#00aaff', '#123456', null, null],
    })
  })

  it('lee y sanea el paso del borrador', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#0af',
        armonia: 'split',
        paso: 75,
      }),
    )

    expect(cargarPaletaActual()).toEqual({
      color: '#00aaff',
      armonia: 'split',
      paso: 50,
    })

    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#0af',
        armonia: 'analogico',
        paso: 75,
      }),
    )

    expect(cargarPaletaActual()).toEqual({
      color: '#00aaff',
      armonia: 'analogico',
      paso: 60,
    })

    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#0af',
        armonia: 'split',
        paso: 'raro',
      }),
    )

    expect(cargarPaletaActual()).toEqual({
      color: '#00aaff',
      armonia: 'split',
    })
  })

  it('lee y sanea los roles del borrador', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#0af',
        armonia: 'triadico',
        roles: { fondo: 2, texto: 5, acento: '1' },
      }),
    )

    expect(cargarPaletaActual()).toEqual({
      color: '#00aaff',
      armonia: 'triadico',
      roles: { fondo: 2 },
    })
  })

  it('cae al default campo por campo si hay valores inválidos', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({ color: 'azul', armonia: 'otra' }),
    )

    expect(cargarPaletaActual()).toEqual({
      color: '#ff0000',
      armonia: 'complementario',
    })
  })

  it('usa los defaults si el storage lanza', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })

    expect(cargarPaletaActual().color).toBe('#ff0000')
  })
})

describe('guardarPaletaActual', () => {
  it('persiste el borrador actual', () => {
    guardarPaletaActual({ color: '#00ff00', armonia: 'triadico' })

    expect(JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL))).toEqual({
      color: '#00ff00',
      armonia: 'triadico',
    })
  })

  it('no lanza si el storage está bloqueado', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cuota llena')
    })

    expect(() =>
      guardarPaletaActual({ color: '#00ff00', armonia: 'triadico' }),
    ).not.toThrow()
  })
})
